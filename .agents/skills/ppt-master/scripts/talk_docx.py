"""Convert the two-column live-talk Markdown format into a rehearsal document."""
import re,sys
from pathlib import Path
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from live_talk import sections, speech

def convert(src,out):
    doc=Document()
    sec=doc.sections[0]
    sec.page_width,sec.page_height=Cm(21),Cm(29.7)
    sec.left_margin=sec.right_margin=Cm(2)
    style=doc.styles['Normal']
    style.font.name='Arial'
    style.font.size=Pt(12)
    style.element.rPr.rFonts.set(qn('w:eastAsia'),'微软雅黑')
    style.paragraph_format.space_before=Pt(5)
    style.paragraph_format.space_after=Pt(5)
    style.paragraph_format.line_spacing=1.25
    prev=None
    for row in sections(src):
        speech(row)
        if not row['who']:raise ValueError('需要 ## 主讲 标题')
        if row['who']!=prev:
            title=doc.add_heading(row['who'],1)
            title.paragraph_format.page_break_before=prev is not None
            prev=row['who']
        doc.add_heading(row['head'][4:],2)
        table=doc.add_table(rows=0,cols=2)
        table.autofit=False
        table.columns[0].width,table.columns[1].width=Cm(4),Cm(13)
        for line in row['body']:
            if not line.startswith('|'):
                raise ValueError('每页正文只支持两列表格，请确认附注位置 '+line[:30])
            cells=line.strip('|').split('|')
            if not cells[0].strip(' :-'):continue
            tr=table.add_row()
            props=tr._tr.get_or_add_trPr()
            props.append(OxmlElement('w:cantSplit'))
            header=len(table.rows)==1
            if header:props.append(OxmlElement('w:tblHeader'))
            for i,value in enumerate(cells):
                cell=tr.cells[i]
                sh=OxmlElement('w:shd')
                sh.set(qn('w:fill'),'18364D' if header else ('E6F2F5' if not i else 'F6F8FA'))
                cell._tc.get_or_add_tcPr().append(sh)
                run=cell.paragraphs[0].add_run(re.sub(r'<br\s*/?>','\n',value.strip().replace('**',''),flags=re.I))
                run.bold=header
                run.font.color.rgb=RGBColor.from_string('FFFFFF' if header else '163249')
    with out.open('xb') as f:doc.save(f)

if __name__=='__main__':
    if len(sys.argv)!=3:sys.exit('talk_docx.py INPUT.md NEW.docx')
    convert(*map(Path,sys.argv[1:]))
