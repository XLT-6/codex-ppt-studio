"""Exercise native PPTX, click build and synchronized Word without a network."""
import os, sys, subprocess, tempfile
from pathlib import Path
from zipfile import ZipFile
root=Path(__file__).resolve().parents[1]
scripts=root/'.agents/skills/ppt-master/scripts'
def run(tool,*args):
    subprocess.run([sys.executable,'-B',scripts/(tool+'.py'),*args],check=True,
                   cwd=project,env=dict(os.environ,PYTHONUTF8='1'))
with tempfile.TemporaryDirectory() as temp:
    project=Path(temp)/'demo_ppt169_20261219'
    for d in ['svg_output','notes','images','exports','validation']:
        (project/d).mkdir(parents=True)
    run('attribution_guard')
    (project/'svg_output/01_demo.svg').write_text("""<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" font-family="Microsoft YaHei, Arial, sans-serif" font-size="28" lang="zh-CN" data-pptx-page-role="content">
<rect x="0" y="0" width="1280" height="720" fill="#081320"/>
<g id="header" data-pptx-bounds="60 40 1160 130"><text x="80" y="120" font-size="48" fill="#FFFFFF">硅片的局部平坦度</text></g>
<g id="reveal" data-pptx-bounds="60 270 1160 130"><text x="80" y="350" font-size="36" fill="#78E3F5">平均值相同，局部偏差可能不同</text></g>
</svg>""",encoding='utf8')
    (project/'animations.json').write_text('{"version":1,"defaults":{"transition":{"effect":"none","duration":0.0}},"slides":{"01_demo":{"groups":{"reveal":{"effect":"entrance_fade","duration":0.55,"delay":0.0,"order":1,"trigger":"on-click"}}}}}',encoding='utf8')
    (project/'notes/01_demo.md').write_text('比较各测量区的偏差。',encoding='utf8')
    run('svg_quality_checker',project,'--quick-generate','--canonical-authoring','--stage','final','--json')
    run('svg_to_pptx',project,'--quick-generate','--with-notes')
    deck=next((project/'exports').glob('*.pptx'))
    with ZipFile(deck) as z:
        assert '局部偏差' in z.read('ppt/slides/slide1.xml').decode()
        assert '测量区' in z.read('ppt/notesSlides/notesSlide1.xml').decode()
    md=project/'talk.md'
    md.write_text("""## 主讲 1　示例
### 第 01 页　局部平坦度　00:00–00:15（15 秒）
| 放映操作 | 口播 |
| --- | --- |
| 初始 | 先看这两片硅片的局部平坦度。 |
| ① 显示结论 | 两片的平均值一样，但其中一片有一个区域超出了允许的偏差。 |
""",encoding='utf8')
    doc=md.with_suffix('.docx')
    run('talk_docx',md,doc)
    run('live_talk','check',deck,doc,'--before',md,'--cap','0','--limit','15')
    print('PASS: PPTX + notes + click + DOCX')


