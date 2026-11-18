#!/usr/bin/env python3
"""Gera representações textuais auditáveis dos arquivos versionados para cópia Raw."""
import base64
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("restaurar", ROOT / "transferencia/restaurar.py")
restore = importlib.util.module_from_spec(spec)
spec.loader.exec_module(restore)
CHUNK = 48 * 1024
PART_LIMIT = 512 * 1024


def dump(value):
    return json.dumps(value, ensure_ascii=True, indent=2) + "\n"


def main():
    tracked = subprocess.check_output(["git", "ls-files", "-s", "-z"], cwd=ROOT).decode().split("\0")
    files, chunks, omitted = [], [], []
    for entry in sorted(filter(None, tracked), key=lambda row: row.split("\t", 1)[1]):
        info, name = entry.split("\t", 1)
        if name.startswith("transferencia/partes/") or name in ("transferencia/pacote.json", "transferencia/manifesto.json", "docs/validation/transferencia.json"):
            continue
        if name.startswith("docs/validation/") and Path(name).suffix.lower() in (".png", ".jpg", ".jpeg", ".gif", ".webp"):
            omitted.append(name)
            continue
        target = ROOT / name
        if info.split()[0] not in ('100644', '100755') or target.is_symlink() or not target.resolve().is_relative_to(ROOT):
            raise ValueError('Somente arquivos regulares dentro do projeto podem ser exportados: ' + name)
        restore.safe_path(name)
        data = target.read_bytes()
        files.append({"path": name, "size": len(data), "sha256": hashlib.sha256(data).hexdigest(), "mode": info.split()[0]})
        try:
            text = data.decode("utf-8")
            pieces = [text[i:i + CHUNK] for i in range(0, len(text), CHUNK)] or [""]
            encoding = "utf-8"
        except UnicodeDecodeError:
            pieces = [base64.b64encode(data[i:i + CHUNK]).decode("ascii") for i in range(0, len(data), CHUNK)] or [""]
            encoding = "base64"
        for i, piece in enumerate(pieces):
            chunks.append({"path": name, "index": i, "count": len(pieces), "encoding": encoding, "content": piece})
    bundle = restore.manifest_id(files)
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT).decode().strip()
    common = {"format": restore.FORMAT, "bundle_id": bundle, "base_revision": revision, "profile": "trabalho-sem-capturas", "omitted_optional_images": omitted, "files": files}
    packet = {**common, "part": 1, "parts": 1, "chunks": chunks}
    out = ROOT / "transferencia"
    (out / "pacote.json").write_text(dump(packet), encoding="utf-8", newline="\n")
    groups, group, size = [], [], len(dump(common))
    for chunk in chunks:
        n = len(dump(chunk))
        if group and size + n > PART_LIMIT:
            groups.append(group)
            group, size = [], len(dump(common))
        group.append(chunk)
        size += n
    if group:
        groups.append(group)
    parts = out / "partes"
    parts.mkdir(exist_ok=True)
    for old in parts.glob("pacote-*.json"):
        old.unlink()
    for i, group in enumerate(groups, 1):
        (parts / ("pacote-%03d.json" % i)).write_text(dump({**common, "part": i, "parts": len(groups), "chunks": group}), encoding="utf-8", newline="\n")
    report = {"profile": common["profile"], "bundle_id": bundle, "base_revision": revision, "note": "Conteúdo dos arquivos versionados no índice, lido do diretório de trabalho na geração. Não contém histórico Git.", "files": len(files), "restored_bytes": sum(f["size"] for f in files), "single_packet_bytes": (out / "pacote.json").stat().st_size, "parts": len(groups), "part_sizes": [p.stat().st_size for p in sorted(parts.glob("pacote-*.json"))], "omitted_optional_images": omitted}
    (out / "manifesto.json").write_text(dump(report), encoding="utf-8", newline="\n")
    print(json.dumps({k: report[k] for k in ["files", "restored_bytes", "single_packet_bytes", "parts", "bundle_id"]}))


if __name__ == "__main__":
    main()
