"""Restore the public library from its checksummed release, with no private project dependency."""
from pathlib import Path, PurePosixPath
import hashlib
import json
import os
import shutil
import stat
import sys
import tempfile
import time
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'art-library'
V = json.loads((ART/'release.json').read_text(encoding='utf-8'))
ASSET = V['assets'][0]
STEM = 'YHMX-Art-Library'
BUNDLE = STEM+'.zip'
if ASSET['name'] != BUNDLE or V['repo'] != 'Yhmx6/YHMX':
    raise ValueError('Unexpected library release')
URL = f"https://github.com/{V['repo']}/releases/download/{V['tag']}/{BUNDLE}"
CACHE = ROOT/'.work'/'art-cache'


def file_hash(path):
    with path.open('rb') as data:
        return hashlib.file_digest(data, 'sha256').hexdigest()


def verify(path):
    if path.stat().st_size != ASSET['size'] or file_hash(path) != ASSET['sha256']:
        raise ValueError(f'Archive checksum mismatch. Expected {ASSET["sha256"]}')
    return path


def download():
    override = os.environ.get('YHMX_ART_BUNDLE')
    if override:
        return verify(Path(override).expanduser().resolve())
    CACHE.mkdir(parents=True, exist_ok=True)
    target = CACHE / (ASSET['sha256']+'.zip')
    if target.exists():
        return verify(target)
    # Fetch published data only. Do not request credentials or execute an installer.
    for attempt in range(3):
        partial = None
        try:
            req = urllib.request.Request(URL, headers={'User-Agent':'YHMX-Art-Library'})
            with urllib.request.urlopen(req, timeout=180) as r:
                if not r.url.startswith('https://'):
                    raise ValueError('Only HTTPS is supported')
                with tempfile.NamedTemporaryFile(dir=CACHE, delete=False) as out:
                    partial = Path(out.name)
                    while block := r.read(1024*1024):
                        out.write(block)
                        if out.tell() > ASSET['size']:
                            raise ValueError('Unexpected download size')
            verify(partial).replace(target)
            return target
        except (OSError, ValueError):
            if attempt == 2:
                raise
            time.sleep(3*(attempt+1))
        finally:
            if partial is not None:
                partial.unlink(missing_ok=True)


def included_files(z):
    prefix = STEM + '/'
    table = z.read(prefix+'art-library/data/banks.js').decode('utf8')
    files = json.loads(table.removeprefix('window.YHMXFiles=').strip().removesuffix(';'))
    # Keep compressed model banks for the viewer and original GLB downloads.
    # Other assets are served as files. The full ZIP also works with file://.
    banks = {'art-library/'+v['bank'] for k,v in files.items() if k.endswith('.glb')}
    seen = set()
    for member in z.infolist():
        if not member.filename.startswith(prefix) or member.is_dir():
            raise ValueError('Unexpected ZIP member')
        key = member.filename[len(prefix):]
        p = PurePosixPath(key)
        if not key or str(p)!=key or p.is_absolute() or '\\' in key or ':' in key or any(k.startswith('.') for k in p.parts):
            raise ValueError('Unsafe ZIP member')
        if key in seen or stat.S_ISLNK(member.external_attr >> 16):
            raise ValueError('Links and duplicates are not supported')
        seen.add(key)
        if p.parts[0] not in ('art-library','design-archive'):
            continue
        if key.startswith('art-library/data/banks/') and key not in banks:
            continue
        if key.endswith('.glb'):
            continue
        if key in ('art-library/app.js','art-library/viewer.js','art-library/print.js',
                   'art-library/index.html','art-library/library.css'):
            continue
        yield key,member


def prepare(folder):
    folder = Path(folder).absolute()
    # Never touch a previous release, source tree, or an author page.
    if folder.parent != ROOT/'.work' or not folder.name.startswith('art-stage-') or folder.is_symlink() or any(folder.iterdir()):
        raise ValueError('Choose an empty temporary site directory')
    archive = download()
    total = 0
    with zipfile.ZipFile(archive) as z:
        for key,member in included_files(z):
            total += member.file_size
            if total > 950_000_000:
                raise ValueError('Unexpected library size')
            target = folder/key
            target.parent.mkdir(parents=True, exist_ok=True)
            with z.open(member) as stream, target.open('xb') as out:
                shutil.copyfileobj(stream,out,1024*1024)
    for original,copy in [('catalog.json','catalog.json'),('archive.json','data/archive.json')]:
        a = json.loads((ART/original).read_text(encoding='utf8'))
        b = json.loads((folder/'art-library'/copy).read_text(encoding='utf8'))
        if a!=b:
            raise ValueError(f'Incorrect index for {original}')
    print(f'Public art data: {total:,} bytes from {V["tag"]}')


if __name__=='__main__':
    prepare(sys.argv[1])
