"""Optional per-user installation. Never merge into an existing skill."""
import argparse, hashlib, shutil
from pathlib import Path

def digest(folder):
    return {p.relative_to(folder):hashlib.sha256(p.read_bytes()).digest()
            for p in folder.rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.suffix!='.pyc'}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dest',type=Path,default=Path.home()/'.agents'/'skills')
    dest=parser.parse_args().dest.expanduser().resolve()
    src=Path(__file__).resolve().parent/'.agents'/'skills'
    pending=[]
    for name in ('ppt-master','batch-imagegen'):
        a,b=src/name,dest/name
        if not (a/'SKILL.md').is_file():raise SystemExit(f'Missing {a}')
        if b.exists():
            if a.resolve()==b.resolve() or digest(a)==digest(b):
                print('Already installed:',b)
                continue
            raise SystemExit(f'Existing skill differs. No changes made. Use the repository directly: {b}')
        if src in b.parents:raise SystemExit('Choose a destination outside the source skills.')
        pending.append((a,b))
    for a,b in pending:
        shutil.copytree(a,b,ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
        print('Installed:',b)
if __name__=='__main__':main()
