"""
Hyperlink and Embedded Data Extractor

Extracts hyperlinks, cross-references, and embedded data from PDFs
"""

import fitz  # PyMuPDF
import re
from typing import List, Dict
from datetime import datetime


class HyperlinkExtractor:
    """Extract hyperlinks and cross-references from documents"""
    
    def __init__(self):
        self.links = []
        self.cross_references = []
        self.embedded_files = []
    
    def extract_from_pdf(self, pdf_path: str) -> Dict:
        """Extract all hyperlinks and embedded data from PDF"""
        doc = fitz.open(pdf_path)
        
        # Extract hyperlinks
        for page_num, page in enumerate(doc, 1):
            # Get links from page
            links = page.get_links()
            for link in links:
                link_data = {
                    "page": page_num,
                    "type": link.get("kind", "unknown"),
                    "uri": link.get("uri", ""),
                    "from": link.get("from", {}),
                    "to": link.get("to", "")
                }
                
                if link_data["uri"]:
                    self.links.append(link_data)
                elif link_data["to"]:
                    self.cross_references.append(link_data)
        
        # Extract embedded files
        if hasattr(doc, 'embfile_count') and doc.embfile_count() > 0:
            for i in range(doc.embfile_count()):
                emb_info = doc.embfile_info(i)
                self.embedded_files.append({
                    "name": emb_info.get("name", ""),
                    "size": emb_info.get("size", 0),
                    "description": emb_info.get("desc", "")
                })
        
        # Extract URLs from text using regex
        text_urls = self._extract_urls_from_text(doc)
        
        doc.close()
        
        return self.generate_report(text_urls)
    
    def _extract_urls_from_text(self, doc) -> List[Dict]:
        """Extract URLs mentioned in text content"""
        url_pattern = r'https?://[^\s<>"{}|\\^`\[\]]+'
        urls = []
        
        for page_num, page in enumerate(doc, 1):
            text = page.get_text()
            found_urls = re.findall(url_pattern, text)
            
            for url in found_urls:
                urls.append({
                    "page": page_num,
                    "url": url,
                    "type": "text_mention"
                })
        
        return urls
    
    def generate_report(self, text_urls: List[Dict]) -> Dict:
        """Generate hyperlink extraction report"""
        return {
            "summary": {
                "total_hyperlinks": len(self.links),
                "total_cross_references": len(self.cross_references),
                "total_embedded_files": len(self.embedded_files),
                "total_text_urls": len(text_urls),
                "generated_at": datetime.now().isoformat()
            },
            "hyperlinks": self.links,
            "cross_references": self.cross_references,
            "embedded_files": self.embedded_files,
            "text_urls": text_urls
        }


def test_hyperlink_extractor():
    """Test hyperlink extraction"""
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python hyperlink_extractor.py <pdf_file>")
        return
    
    pdf_path = sys.argv[1]
    extractor = HyperlinkExtractor()
    report = extractor.extract_from_pdf(pdf_path)
    
    print("\n" + "="*60)
    print("HYPERLINK EXTRACTION REPORT")
    print("="*60)
    print(f"\nHyperlinks: {report['summary']['total_hyperlinks']}")
    print(f"Cross-references: {report['summary']['total_cross_references']}")
    print(f"Embedded files: {report['summary']['total_embedded_files']}")
    print(f"Text URLs: {report['summary']['total_text_urls']}")
    
    if report['hyperlinks']:
        print("\n📎 Hyperlinks:")
        for link in report['hyperlinks'][:5]:
            print(f"  Page {link['page']}: {link['uri']}")
    
    if report['text_urls']:
        print("\n🔗 URLs in text:")
        for url in report['text_urls'][:5]:
            print(f"  Page {url['page']}: {url['url']}")
    
    if report['embedded_files']:
        print("\n📁 Embedded files:")
        for file in report['embedded_files']:
            print(f"  {file['name']} ({file['size']} bytes)")


if __name__ == "__main__":
    test_hyperlink_extractor()
