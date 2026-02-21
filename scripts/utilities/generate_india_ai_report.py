import markdown
import weasyprint
import os
from datetime import datetime

def generate_beautiful_report(markdown_path, output_pdf_path):
    # Read the markdown content
    with open(markdown_path, 'r') as f:
        md_content = f.read()
    
    # Convert markdown to HTML
    html_content = markdown.markdown(md_content, extensions=['tables', 'fenced_code'])
    
    # Define CSS for a "beautiful" look
    css = """
    @page {
        size: A4;
        margin: 2cm;
        @top-right {
            content: "IndiaAI Challenge Report";
            font-size: 9pt;
            color: #666;
        }
        @bottom-center {
            content: "Page " counter(page) " of " counter(pages);
            font-size: 9pt;
            color: #666;
        }
    }
    body {
        font-family: 'Helvetica', 'Arial', sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 800px;
        margin: 0 auto;
    }
    h1 {
        color: #1a4e8a;
        text-align: center;
        border-bottom: 2px solid #1a4e8a;
        padding-bottom: 10px;
        margin-top: 0;
    }
    h2 {
        color: #2c3e50;
        border-left: 5px solid #1a4e8a;
        padding-left: 10px;
        margin-top: 30px;
    }
    h3 {
        color: #e67e22;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
    }
    th, td {
        border: 1px solid #ddd;
        padding: 12px;
        text-align: left;
    }
    th {
        background-color: #f2f2f2;
        color: #1a4e8a;
    }
    tr:nth-child(even) {
        background-color: #f9f9f9;
    }
    .footer {
        text-align: right;
        font-style: italic;
        font-size: 0.9em;
        margin-top: 50px;
        color: #777;
    }
    hr {
        border: 0;
        border-top: 1px solid #eee;
        margin: 20px 0;
    }
    """
    
    # Wrap HTML with basic structure and CSS
    full_html = f"""
    <html>
    <head>
        <style>{css}</style>
    </head>
    <body>
        {html_content}
    </body>
    </html>
    """
    
    # Generate PDF
    weasyprint.HTML(string=full_html).write_pdf(output_pdf_path)
    print(f"Report successfully generated at: {output_pdf_path}")

if __name__ == "__main__":
    markdown_file = "/Users/atharvsoni/IDP2/india_ai_report_draft.md"
    output_pdf = "/Users/atharvsoni/IDP2/IndiaAI_Challenge_Report.pdf"
    generate_beautiful_report(markdown_file, output_pdf)
