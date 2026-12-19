"""Read-only batch overview. Redirect stdout to a local HTML file for visual inspection."""
import argparse
from html import escape
from pathlib import Path
from PIL import Image
from batch import load_plan, status

def signature(im):
    grey = im.convert("L").resize((9, 8))
    return sum((grey.getpixel((x,y)) < grey.getpixel((x+1,y))) << (8*y+x)
               for y in range(8) for x in range(8))

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory',type=Path)
    root=parser.parse_args().directory.resolve()
    _, plan, limit=load_plan(root)
    print("""<!doctype html><meta charset="utf-8"><title>素材总览</title>
    <style>body{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:15px;font:16px sans-serif}
    section{padding:10px;background:#eee}img{width:100%;height:230px;object-fit:contain;background:linear-gradient(90deg,#333 50%,white 50%)}</style>""")
    seen={}
    for r,slot in zip(status(root,plan,limit)['slots'],plan['slots']):
        print("<section>",r["slot"],escape(r["slug"]),escape(r["state"]))
        if r["state"]=="accepted":
            p=(root/r["file"]).resolve()
            if p.parent != root:
                raise ValueError("Expected a local batch file")
            with Image.open(p) as im:
                h=signature(im)
            near=[i for i,v in seen.items() if bin(h^v).count('1') <= 5]
            seen[r['slot']]=h
            print('<img loading="lazy" src="'+escape(p.as_uri())+'">')
            if near:
                print("<b>构图可能相近，复核编号</b>",near)
        print("<p>",escape(str(slot.get('visual_checks',[]))),"</p></section>")
if __name__=='__main__':
    main()
