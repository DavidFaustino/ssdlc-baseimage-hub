import base64
import contextlib
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('restaurar', ROOT / 'transferencia/restaurar.py')
r = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r)


class RestoreTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)

    def packet(self, contents=None):
        contents = contents if contents is not None else {'docs/README.md': b'conteudo\r\n', 'bin/data.blob': b'\x00\xff\r\n'}
        files, chunks = [], []
        for name, data in contents.items():
            files.append({'path': name, 'size': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'mode': '100644'})
            try:
                content, encoding = data.decode('utf-8'), 'utf-8'
            except UnicodeDecodeError:
                content, encoding = base64.b64encode(data).decode('ascii'), 'base64'
            chunks.append({'path': name, 'index': 0, 'count': 1, 'encoding': encoding, 'content': content})
        return {'format': r.FORMAT, 'bundle_id': r.manifest_id(files), 'files': files, 'part': 1, 'parts': 1, 'chunks': chunks}

    def load(self, packets):
        paths = []
        for i, packet in enumerate(packets):
            path = self.root / ('packet-%d.json' % i)
            path.write_text(json.dumps(packet, ensure_ascii=True), encoding='utf-8')
            paths.append(path)
        return r.load(paths)

    def reject(self, packet):
        with self.assertRaises(ValueError):
            self.load([packet])

    def test_utf8_crlf_binary_and_empty_preserve_bytes(self):
        source = {'docs/ação.md': 'ação\r\n'.encode(), 'raw/headers': b'HTTP/1.1 200\r\nX: y\r\n\r\n', 'raw/blob': b'\x00\xff\x80', 'empty': b''}
        files, meta, packet = self.load([self.packet(source)])
        self.assertEqual(files, source)
        dest = self.root / 'restored'
        with contextlib.redirect_stdout(io.StringIO()):
            r.restore(dest, files, meta)
        for name, data in source.items():
            self.assertEqual((dest / name).read_bytes(), data)

    def test_json_bom_and_external_line_ending_changes_allowed(self):
        packet = self.packet()
        path = self.root / 'copied.json'
        path.write_bytes(b'\xef\xbb\xbf' + json.dumps(packet, indent=2).replace('\n', '\r\n').encode())
        self.assertEqual(r.load([path])[0]['docs/README.md'], b'conteudo\r\n')

    def test_multipart_out_of_order(self):
        packet = self.packet()
        a = {**packet, 'part': 1, 'parts': 2, 'chunks': packet['chunks'][:1]}
        b = {**packet, 'part': 2, 'parts': 2, 'chunks': packet['chunks'][1:]}
        self.assertEqual(self.load([b, a])[0], self.load([packet])[0])

    def test_missing_part(self):
        packet = self.packet(); packet['parts'] = 2
        self.reject(packet)

    def test_duplicate_part(self):
        packet = self.packet(); packet['parts'] = 2
        with self.assertRaises(ValueError):
            self.load([packet, packet])

    def test_mixed_version(self):
        a = self.packet(); b = self.packet({'other': b'v2'})
        a.update(part=1, parts=2); b.update(part=2, parts=2)
        with self.assertRaises(ValueError):
            self.load([a, b])

    def test_truncated_json(self):
        path = self.root / 'cut.json'; path.write_text('{"format":')
        with self.assertRaisesRegex(ValueError, 'incompleto'):
            r.load([path])

    def test_modified_content(self):
        packet = self.packet(); packet['chunks'][0]['content'] += 'alteracao'
        self.reject(packet)

    def test_modified_manifest(self):
        packet = self.packet(); packet['files'][0]['size'] += 1
        self.reject(packet)

    def test_bad_base64(self):
        packet = self.packet(); packet['chunks'][1]['content'] = '???'
        self.reject(packet)

    def test_duplicate_chunk(self):
        packet = self.packet(); packet['chunks'].append(packet['chunks'][0])
        self.reject(packet)

    def test_missing_chunk(self):
        packet = self.packet(); packet['chunks'].pop()
        self.reject(packet)

    def test_path_traversal_absolute_windows_metadata(self):
        for path in ['../outside', '/absolute', 'a/../b', 'C:/Users/file', 'a\\b', '.git/config', 'a/.git/config', '.GIT/config', 'a/.Git/HEAD', 'a//b', './file']:
            with self.subTest(path=path):
                self.reject(self.packet({path: b'x'}))

    def test_nonportable_windows_names(self):
        for path in ['CON', 'a/NUL.txt', 'LPT1', 'COM¹.txt', 'LPT².txt', 'invalid?.txt', 'bad<name>.txt', 'bad|file', 'trailing.', 'trailing ', 'a\nb']:
            with self.subTest(path=path):
                self.reject(self.packet({path: b'x'}))

    def test_case_and_unicode_collisions(self):
        self.reject(self.packet({'Readme': b'a', 'README': b'b'}))
        self.reject(self.packet({'á': b'a', 'a\u0301': b'b'}))

    def test_file_directory_collision(self):
        self.reject(self.packet({'A': b'a', 'a/child': b'b'}))

    def test_existing_different_never_modified(self):
        dest = self.root / 'existing'; dest.mkdir(); (dest / 'a').write_bytes(b'old')
        files, meta, _ = self.load([self.packet({'a': b'new', 'b': b'new file'})])
        with self.assertRaises(ValueError):
            r.restore(dest, files, meta)
        self.assertEqual((dest / 'a').read_bytes(), b'old')
        self.assertFalse((dest / 'b').exists())

    def test_repeat_is_verify_only(self):
        dest = self.root / 'existing'; files, meta, _ = self.load([self.packet()])
        with contextlib.redirect_stdout(io.StringIO()):
            r.restore(dest, files, meta)
            before = (dest / 'docs/README.md').stat().st_mtime_ns
            r.restore(dest, files, meta, verify_only=True)
        self.assertEqual(before, (dest / 'docs/README.md').stat().st_mtime_ns)

    def test_verify_checks_executable_flag_on_posix(self):
        import os
        if os.name == 'nt':
            self.skipTest('flag POSIX indisponível')
        packet = self.packet({'script.sh': b'echo exemplo\n'})
        packet['files'][0]['mode'] = '100755'
        packet['bundle_id'] = r.manifest_id(packet['files'])
        files, meta, _ = self.load([packet]); dest = self.root / 'executable'
        with contextlib.redirect_stdout(io.StringIO()):
            r.restore(dest, files, meta)
        (dest / 'script.sh').chmod(0o644)
        with self.assertRaisesRegex(ValueError, 'executável'):
            r.restore(dest, files, meta, verify_only=True)

    def test_verify_does_not_create(self):
        dest = self.root / 'not-created'; files, meta, _ = self.load([self.packet()])
        with self.assertRaises(ValueError):
            r.restore(dest, files, meta, verify_only=True)
        self.assertFalse(dest.exists())

    def test_symlink_destination_rejected(self):
        real = self.root / 'real'; real.mkdir(); dest = self.root / 'link'
        try:
            dest.symlink_to(real, target_is_directory=True)
        except OSError:
            self.skipTest('symlink indisponível nesta plataforma')
        files, meta, _ = self.load([self.packet()])
        with self.assertRaises(ValueError):
            r.restore(dest, files, meta)


if __name__ == '__main__':
    unittest.main()
