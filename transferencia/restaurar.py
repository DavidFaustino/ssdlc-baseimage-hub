#!/usr/bin/env python3
"""Reconstrói arquivos copiados como texto. Não acessa rede nem executa o conteúdo."""
import argparse
import base64
import binascii
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import sys
import tempfile
import unicodedata

FORMAT = "base-image-hub-copy/v1"
MAX_BYTES = 100 * 1024 * 1024


def digest(data):
    return hashlib.sha256(data).hexdigest()


def manifest_id(files):
    return digest(json.dumps(files, sort_keys=True, separators=(",", ":"), ensure_ascii=True).encode("ascii"))


def safe_path(value):
    if not isinstance(value, str) or not value or "\\" in value or ":" in value or "\x00" in value:
        raise ValueError("Caminho inválido no pacote")
    path = PurePosixPath(value)
    if path.is_absolute() or any(p in ("", ".", "..") for p in value.split("/")) or any(unicodedata.normalize("NFC", part).casefold() == ".git" for part in path.parts):
        raise ValueError("Caminho não permitido: " + value)
    reserved = {"CON", "PRN", "AUX", "NUL"} | {"COM%d" % i for i in range(1, 10)} | {"LPT%d" % i for i in range(1, 10)}
    if any(part.endswith((".", " ")) or any(ord(c) < 32 for c in part) or any(c in '<>"|?*' for c in part) or unicodedata.normalize("NFKC", part.split(".")[0]).upper() in reserved for part in path.parts):
        raise ValueError("Caminho não portável: " + value)
    return path


def load(paths):
    packets = []
    for path in paths:
        try:
            value = json.loads(path.read_text(encoding="utf-8-sig"))
        except (UnicodeError, json.JSONDecodeError) as error:
            raise ValueError("Texto inválido ou incompleto em " + path.name + "; copie novamente o Raw inteiro") from error
        if not isinstance(value, dict) or value.get("format") != FORMAT:
            raise ValueError("Formato de pacote não reconhecido em " + path.name)
        packets.append(value)
    if not packets:
        raise ValueError("Nenhum pacote encontrado")
    first = packets[0]
    total = first.get("parts")
    if type(total) is not int or total < 1 or total > 1000:
        raise ValueError("Quantidade de partes inválida")
    if len(packets) != total or sorted(p.get("part", 0) for p in packets) != list(range(1, total + 1)):
        raise ValueError("Partes ausentes ou duplicadas: esperadas %d, recebidas %d" % (total, len(packets)))
    files = first.get("files")
    if not isinstance(files, list) or not files:
        raise ValueError("Manifesto vazio ou inválido")
    if manifest_id(files) != first.get("bundle_id"):
        raise ValueError("Manifesto alterado ou incompleto")
    for packet in packets:
        if packet.get("bundle_id") != first["bundle_id"] or packet.get("files") != files or packet.get("parts") != total:
            raise ValueError("Partes de versões diferentes não podem ser misturadas")
    metadata = {}
    portable_names = set()
    for item in files:
        if not isinstance(item, dict):
            raise ValueError("Entrada de manifesto inválida")
        path = str(safe_path(item.get("path")))
        portable_name = unicodedata.normalize("NFC", path).casefold()
        if portable_name in portable_names:
            raise ValueError("Caminhos colidem em sistemas sem distinção de maiúsculas: " + path)
        portable_names.add(portable_name)
        if path in metadata:
            raise ValueError("Caminho duplicado: " + path)
        size = item.get("size")
        if type(size) is not int or size < 0 or item.get("mode") not in ("100644", "100755"):
            raise ValueError("Tamanho ou modo inválido: " + path)
        if not isinstance(item.get("sha256"), str) or len(item["sha256"]) != 64:
            raise ValueError("Hash inválido: " + path)
        metadata[path] = item
    if sum(item["size"] for item in files) > MAX_BYTES:
        raise ValueError("Pacote excede o limite de 100 MiB")
    names = portable_names
    for path in names:
        if any(str(parent) in names for parent in PurePosixPath(path).parents if str(parent) != "."):
            raise ValueError("Um arquivo também está sendo usado como diretório: " + path)
    chunks = {}
    for packet in packets:
        if not isinstance(packet.get("chunks"), list):
            raise ValueError("Lista de blocos inválida")
        for chunk in packet["chunks"]:
            if not isinstance(chunk, dict) or chunk.get("path") not in metadata:
                raise ValueError("Bloco sem entrada correspondente no manifesto")
            path = chunk["path"]
            index, count = chunk.get("index"), chunk.get("count")
            if type(index) is not int or type(count) is not int or not 0 <= index < count <= 100000:
                raise ValueError("Índice de bloco inválido: " + path)
            if not isinstance(chunk.get("content"), str):
                raise ValueError("Conteúdo de bloco inválido: " + path)
            try:
                if chunk.get("encoding") == "utf-8":
                    data = chunk["content"].encode("utf-8")
                elif chunk.get("encoding") == "base64":
                    data = base64.b64decode(chunk["content"], validate=True)
                else:
                    raise ValueError("Codificação não suportada")
            except (UnicodeError, binascii.Error) as error:
                raise ValueError("Bloco corrompido: " + path) from error
            group = chunks.setdefault(path, {"count": count, "parts": {}})
            if group["count"] != count or index in group["parts"]:
                raise ValueError("Bloco duplicado ou incompatível: " + path)
            group["parts"][index] = data
    result = {}
    for path, item in metadata.items():
        group = chunks.get(path)
        if not group or sorted(group["parts"]) != list(range(group["count"])):
            raise ValueError("Conteúdo incompleto: " + path)
        data = b"".join(group["parts"][i] for i in range(group["count"]))
        if len(data) != item["size"] or digest(data) != item["sha256"]:
            raise ValueError("Conteúdo diferente do hash esperado: " + path)
        result[path] = data
    return result, metadata, first


def restore(dest, files, metadata, verify_only=False):
    if dest.is_symlink():
        raise ValueError("O destino não pode ser link simbólico")
    if dest.exists() and not dest.is_dir():
        raise ValueError("O destino precisa ser uma pasta")
    if dest.exists() and any(dest.iterdir()):
        for name, data in files.items():
            target = dest.joinpath(*PurePosixPath(name).parts)
            parents = [dest.joinpath(*PurePosixPath(name).parts[:i]) for i in range(1, len(PurePosixPath(name).parts))]
            if any(parent.is_symlink() for parent in parents) or target.is_symlink():
                raise ValueError("Link simbólico no destino: " + name)
            if not target.is_file() or target.read_bytes() != data:
                raise ValueError("Destino já contém arquivos diferentes ou incompletos. Use uma pasta nova: " + name)
            if os.name != "nt" and bool(target.stat().st_mode & 0o111) != (metadata[name]["mode"] == "100755"):
                raise ValueError("Permissão executável diferente da declarada no pacote: " + name)
        print("Verificado: %d arquivos já correspondem ao pacote; nenhum arquivo foi alterado." % len(files))
        return
    if verify_only:
        raise ValueError("Não há uma cópia completa nesse destino para verificar")
    dest.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=".hub-restaurar-", dir=str(dest.parent)))
    try:
        for name, data in files.items():
            target = stage.joinpath(*PurePosixPath(name).parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            if os.name != "nt" and metadata[name]["mode"] == "100755":
                target.chmod(0o755)
        if dest.exists():
            dest.rmdir()
        stage.rename(dest)
    finally:
        if stage.exists():
            shutil.rmtree(stage)
    print("Restaurado: %d arquivos em %s" % (len(files), dest))
    print("Abra docs/index.html. O guia COMECE-NO-TRABALHO.md explica as próximas etapas.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--pacote", type=Path, help="JSON completo salvo a partir do Raw")
    source.add_argument("--partes", type=Path, help="Pasta com TODAS as partes pacote-NNN.json")
    parser.add_argument("--destino", required=True, type=Path, help="Pasta nova para os arquivos reconstruídos")
    parser.add_argument("--verificar", action="store_true", help="Só conferir uma restauração já existente")
    args = parser.parse_args()
    try:
        paths = [args.pacote] if args.pacote else sorted(args.partes.glob("pacote-*.json"))
        files, metadata, packet = load(paths)
        print("Pacote %s · %d arquivo(s) · base Git %s" % (packet["bundle_id"][:12], len(files), packet.get("base_revision", "não informada")))
        restore(args.destino.absolute(), files, metadata, args.verificar)
    except (ValueError, OSError, KeyError, TypeError) as error:
        print("Não foi possível restaurar: " + str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
