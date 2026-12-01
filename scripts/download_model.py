"""Download e validação dos pesos públicos, exclusivamente durante o build."""
import hashlib
import json
import pathlib
import re
import subprocess
import sys

BASE = 'https://registry.ollama.ai/v2/library/qwen2.5'
TAG = '1.5b-instruct-q3_K_M'
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '_site')
models = root / 'models'
models.mkdir(parents=True, exist_ok=True)

def fetch(url, dest=None):
    cmd = ['curl', '--fail', '--location', '--silent', '--show-error', '--retry', '4', '--connect-timeout', '30']
    if dest is not None:
        subprocess.run(cmd + ['--output', str(dest), url], check=True)
    else:
        return subprocess.check_output(cmd + [url])

manifest = json.loads(fetch(f'{BASE}/manifests/{TAG}'))

def download_layer(kind, dest):
    layer = next(x for x in manifest['layers'] if x['mediaType'] == 'application/vnd.ollama.image.' + kind)
    digest = layer['digest']
    assert re.fullmatch(r'sha256:[a-f0-9]{64}', digest), 'Digest inválido'
    size = layer['size']
    if kind == 'model' and not 100_000_000 < size < 950_000_000:
        raise RuntimeError('Modelo incompatível com o limite de tamanho do Pages')
    if not dest.exists() or dest.stat().st_size != size:
        temp = dest.with_suffix('.part')
        fetch(f'{BASE}/blobs/{digest}', temp)
        temp.replace(dest)
    h = hashlib.sha256()
    with dest.open('rb') as f:
        for block in iter(lambda: f.read(8 * 1024 * 1024), b''):
            h.update(block)
    if dest.stat().st_size != size or h.hexdigest() != digest.split(':')[1]:
        dest.unlink(missing_ok=True)
        raise RuntimeError('Falha de integridade: ' + str(dest))
    print(f'Validado: {dest.name} ({size:,} bytes)')

download_layer('model', models / 'qwen2.5-1.5b-q3km.gguf')
with (models / 'qwen2.5-1.5b-q3km.gguf').open('rb') as f:
    assert f.read(4) == b'GGUF', 'Formato não é GGUF'
download_layer('license', models / 'LICENSE-QWEN.txt')
