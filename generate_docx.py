import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill_hex)
    tcPr.append(shd)

def main():
    doc = Document()
    
    # Page setup - Margins (1 inch)
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        
    # Styles
    styles = doc.styles
    normal_style = styles['Normal']
    normal_font = normal_style.font
    normal_font.name = 'Calibri'
    normal_font.size = Pt(11)
    
    # Read Markdown file
    with open('INTERNSHIP_PROJECT_REPORT.md', 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    in_table = False
    table_headers = []
    table_rows = []
    
    for line in lines:
        stripped = line.strip()
        
        # Table detection
        if stripped.startswith('|') and stripped.endswith('|'):
            in_table = True
            parts = [p.strip() for p in stripped.split('|')[1:-1]]
            if not table_headers:
                table_headers = parts
            elif stripped.replace('-', '').replace('|', '').replace(' ', '') == '':
                # delimiter row, ignore
                continue
            else:
                table_rows.append(parts)
            continue
        elif in_table:
            # End of table, render it
            in_table = False
            if table_headers:
                table = doc.add_table(rows=1, cols=len(table_headers))
                table.style = 'Light Shading Accent 1'
                hdr_cells = table.rows[0].cells
                for idx, text in enumerate(table_headers):
                    hdr_cells[idx].text = text
                    set_cell_background(hdr_cells[idx], '4F81BD')
                for row_data in table_rows:
                    row_cells = table.add_row().cells
                    for idx, text in enumerate(row_data):
                        if idx < len(row_cells):
                            row_cells[idx].text = text
                p = doc.add_paragraph() # space after table
                p.paragraph_format.space_before = Pt(6)
            table_headers = []
            table_rows = []
            
        if not stripped:
            continue
            
        # Headers
        if stripped.startswith('# '):
            p = doc.add_paragraph()
            run = p.add_run(stripped[2:])
            run.bold = True
            run.font.size = Pt(20)
            run.font.color.rgb = RGBColor(31, 78, 121)
            p.paragraph_format.space_before = Pt(18)
            p.paragraph_format.space_after = Pt(6)
        elif stripped.startswith('## '):
            p = doc.add_paragraph()
            run = p.add_run(stripped[3:])
            run.bold = True
            run.font.size = Pt(15)
            run.font.color.rgb = RGBColor(47, 117, 181)
            p.paragraph_format.space_before = Pt(14)
            p.paragraph_format.space_after = Pt(4)
        elif stripped.startswith('### '):
            p = doc.add_paragraph()
            run = p.add_run(stripped[4:])
            run.bold = True
            run.font.size = Pt(12.5)
            run.font.color.rgb = RGBColor(47, 117, 181)
            p.paragraph_format.space_before = Pt(10)
            p.paragraph_format.space_after = Pt(2)
        # Lists
        elif stripped.startswith('- ') or stripped.startswith('* '):
            p = doc.add_paragraph(style='List Bullet')
            p.paragraph_format.space_after = Pt(3)
            # Basic bold parsing inside bullets
            content = stripped[2:]
            parts = content.split('**')
            for i, part in enumerate(parts):
                run = p.add_run(part)
                if i % 2 == 1:
                    run.bold = True
        # Horizontal rules
        elif stripped == '---':
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(12)
            p.paragraph_format.space_after = Pt(12)
            p_border = OxmlElement('w:pBdr')
            bottom_border = OxmlElement('w:bottom')
            bottom_border.set(qn('w:val'), 'single')
            bottom_border.set(qn('w:sz'), '6')
            bottom_border.set(qn('w:space'), '1')
            bottom_border.set(qn('w:color'), 'D3D3D3')
            p_border.append(bottom_border)
            p._p.get_or_add_pPr().append(p_border)
        # Standard Paragraphs
        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(6)
            p.paragraph_format.line_spacing = 1.15
            
            # Simple bold parsing inside paragraphs
            parts = stripped.split('**')
            for i, part in enumerate(parts):
                run = p.add_run(part)
                if i % 2 == 1:
                    run.bold = True
                    
    doc.save('INTERNSHIP_PROJECT_REPORT.docx')
    print("Successfully generated INTERNSHIP_PROJECT_REPORT.docx")

if __name__ == '__main__':
    main()
