"""
Document Segmentation Engine

Identifies and segments financial documents into logical sections:
- Balance Sheet
- Profit & Loss Statement
- Cash Flow Statement
- Notes to Accounts
- Compliance/ESG Disclosures
- Auditor Report
"""

import re
import json
from typing import Dict, List, Tuple, Any
from datetime import datetime


class DocumentSection:
    """Represents a document section with metadata"""
    
    def __init__(self, section_type: str, title: str, start_line: int, 
                 end_line: int, content: str, confidence: float = 1.0,
                 section_id: str = None, parent_section: str = None):
        self.section_type = section_type
        self.title = title
        self.start_line = start_line
        self.end_line = end_line
        self.content = content
        self.confidence = confidence
        self.tables = []
        self.key_figures = {}
        
        # NEW: Enhanced metadata
        self.section_id = section_id or f"{section_type}_{start_line}"
        self.parent_section = parent_section
        self.metadata = {
            "section_id": self.section_id,
            "section_type": section_type,
            "parent_section": parent_section,
            "tags": self._generate_tags(),
            "cross_references": [],
            "compliance_rules": [],  # Rules that apply to this section
            "extracted_at": datetime.now().isoformat()
        }
    
    def _generate_tags(self) -> List[str]:
        """Generate semantic tags for the section"""
        tags = [self.section_type]
        
        # Add financial statement tags
        if self.section_type in ["balance_sheet", "pl_statement", "cash_flow"]:
            tags.append("financial_statement")
        
        # Add compliance tags
        if self.section_type in ["compliance", "auditor_report"]:
            tags.append("compliance_disclosure")
        
        # Add content-based tags
        content_lower = self.content.lower()
        if "revenue" in content_lower or "income" in content_lower:
            tags.append("revenue_related")
        if "asset" in content_lower:
            tags.append("asset_related")
        if "liability" in content_lower or "debt" in content_lower:
            tags.append("liability_related")
        
        return list(set(tags))
    
    def add_compliance_rule(self, rule_id: str):
        """Map a compliance rule to this section"""
        if rule_id not in self.metadata["compliance_rules"]:
            self.metadata["compliance_rules"].append(rule_id)
    
    def add_cross_reference(self, ref_section_id: str, ref_type: str = "related"):
        """Add cross-reference to another section"""
        self.metadata["cross_references"].append({
            "section_id": ref_section_id,
            "type": ref_type
        })
    
    def to_dict(self):
        return {
            "section_id": self.section_id,
            "section_type": self.section_type,
            "title": self.title,
            "start_line": self.start_line,
            "end_line": self.end_line,
            "line_count": self.end_line - self.start_line + 1,
            "character_count": len(self.content),
            "confidence": self.confidence,
            "tables_found": len(self.tables),
            "key_figures": self.key_figures,
            "metadata": self.metadata
        }


class DocumentSegmenter:
    """Segments financial documents into logical sections"""
    
    # Section detection patterns
    SECTION_PATTERNS = {
        "balance_sheet": [
            r"balance\s*sheet",
            r"statement\s*of\s*financial\s*position",
            r"assets\s*and\s*liabilities",
            r"balance\s*at\s*date"
        ],
        "pl_statement": [
            r"profit\s*and\s*loss",
            r"statement\s*of\s*profit\s*and\s*loss",
            r"income\s*statement",
            r"statement\s*of\s*comprehensive\s*income",
            r"revenue\s*from\s*operations"
        ],
        "cash_flow": [
            r"cash\s*flow",
            r"cash\s*flows?\s*from\s*operating",
            r"cash\s*flows?\s*from\s*investing",
            r"cash\s*flows?\s*from\s*financing"
        ],
        "notes": [
            r"notes\s*to\s*(the\s*)?accounts?",
            r"notes\s*to\s*financial\s*statements",
            r"note\s*1[:\s]",
            r"accounting\s*policies"
        ],
        "compliance": [
            r"compliance",
            r"regulatory",
            r"guidelines",
            r"esg\s*disclosure",
            r"sustainability",
            r"corporate\s*governance"
        ],
        "auditor_report": [
            r"auditor[\'s]*\s*report",
            r"independent\s*audit\s*report",
            r"report\s*of\s*the\s*auditor",
            r"audit\s*opinion",
            r"unqualified\s*opinion"
        ]
    }
    
    # Financial metrics patterns
    METRICS_PATTERNS = {
        "revenue": r"(?:total\s+)?revenue|sales|income|turnover",
        "profit": r"(?:net\s+)?profit|earnings|net\s+income|bottom\s+line",
        "assets": r"total\s+assets|total\s+(?:non[- ])?current\s+assets",
        "liabilities": r"total\s+(?:current\s+)?liabilities|total\s+debt",
        "equity": r"shareholders?[\'s]\s+equity|total\s+equity|capital\s+.*funds?"
    }
    
    def __init__(self):
        self.sections: List[DocumentSection] = []
        self.detected_sections = {}
    
    def segment_document(self, text: str) -> Dict:
        """Segment document into sections"""
        lines = text.split('\n')
        self.sections = []
        self.detected_sections = {}
        
        # Detect section boundaries
        section_boundaries = self._detect_section_boundaries(lines)
        
        # Create sections
        for section_type, boundaries in section_boundaries.items():
            for title, start_line, end_line in boundaries:
                if start_line < len(lines) and end_line < len(lines):
                    content = '\n'.join(lines[start_line:end_line])
                    confidence = self._calculate_confidence(section_type, content)
                    
                    section = DocumentSection(
                        section_type=section_type,
                        title=title,
                        start_line=start_line,
                        end_line=end_line,
                        content=content,
                        confidence=confidence
                    )
                    
                    # Extract key figures for financial sections
                    if section_type in ["balance_sheet", "pl_statement"]:
                        section.key_figures = self._extract_key_figures(content)
                    
                    self.sections.append(section)
        
        # Sort sections by line number
        self.sections.sort(key=lambda s: s.start_line)
        
        return self.generate_report()
    
    def _detect_section_boundaries(self, lines: List[str]) -> Dict[str, List[Tuple]]:
        """Detect where each section starts and ends"""
        boundaries = {}
        current_pos = 0
        
        for section_type, patterns in self.SECTION_PATTERNS.items():
            section_matches = []
            
            for i, line in enumerate(lines):
                line_lower = line.lower()
                
                for pattern in patterns:
                    if re.search(pattern, line_lower):
                        # Found section start
                        title = line.strip()
                        start_line = i
                        
                        # Find next section or end of document
                        end_line = self._find_section_end(lines, i)
                        
                        section_matches.append((title, start_line, end_line))
                        break
            
            if section_matches:
                boundaries[section_type] = section_matches
        
        return boundaries
    
    def _find_section_end(self, lines: List[str], start_idx: int) -> int:
        """Find where a section ends"""
        # Look for next major section or end of document
        for i in range(start_idx + 1, len(lines)):
            line_lower = lines[i].lower()
            
            # Check if this line starts another major section
            for patterns in self.SECTION_PATTERNS.values():
                for pattern in patterns:
                    if re.search(pattern, line_lower):
                        return i - 1
        
        return len(lines) - 1
    
    def _extract_key_figures(self, section_text: str) -> Dict[str, str]:
        """Extract key financial figures from section"""
        figures = {}
        
        for metric_name, pattern in self.METRICS_PATTERNS.items():
            # Look for lines containing metrics followed by numbers
            for line in section_text.split('\n'):
                if re.search(pattern, line.lower()):
                    # Try to extract number from line
                    numbers = re.findall(r'[\d,]+\.?\d*', line)
                    if numbers:
                        figures[metric_name] = numbers[-1]  # Take last number
        
        return figures
    
    def _calculate_confidence(self, section_type: str, content: str) -> float:
        """Calculate confidence score for section detection"""
        # Higher confidence if section has substantial content
        score = min(1.0, len(content) / 500)
        
        # Increase confidence if multiple patterns found
        patterns = self.SECTION_PATTERNS.get(section_type, [])
        matches = sum(1 for p in patterns if re.search(p, content.lower()))
        
        if matches > 1:
            score += 0.2
        
        return min(1.0, score)
    
    def generate_report(self) -> Dict:
        """Generate segmentation report"""
        report = {
            "summary": {
                "total_sections_found": len(self.sections),
                "section_types": {},
                "generated_at": datetime.now().isoformat()
            },
            "sections": [s.to_dict() for s in self.sections],
            "detected_sections": self._build_detected_sections_summary(),
            "section_details": [
                {
                    "type": s.section_type,
                    "title": s.title,
                    "lines": f"{s.start_line}-{s.end_line}",
                    "characters": len(s.content),
                    "confidence": round(s.confidence, 2),
                    "key_figures": s.key_figures
                }
                for s in self.sections
            ]
        }
        
        # Count by type
        for section in self.sections:
            section_type = section.section_type
            if section_type not in report["summary"]["section_types"]:
                report["summary"]["section_types"][section_type] = 0
            report["summary"]["section_types"][section_type] += 1
        
        return report
    
    def _build_detected_sections_summary(self) -> Dict:
        """Build summary of detected sections"""
        summary = {}
        for section in self.sections:
            section_type = section.section_type
            if section_type not in summary:
                summary[section_type] = {
                    "found": True,
                    "count": 0,
                    "confidence_avg": 0,
                    "titles": []
                }
            
            summary[section_type]["count"] += 1
            summary[section_type]["titles"].append(section.title)
        
        # Calculate average confidence
        for section_type in summary:
            matching_sections = [s for s in self.sections if s.section_type == section_type]
            avg_conf = sum(s.confidence for s in matching_sections) / len(matching_sections)
            summary[section_type]["confidence_avg"] = round(avg_conf, 2)
        
        return summary
    
    def get_section_by_type(self, section_type: str) -> List[DocumentSection]:
        """Get all sections of a specific type"""
        return [s for s in self.sections if s.section_type == section_type]
    
    def get_balance_sheet(self) -> DocumentSection:
        """Get balance sheet section"""
        results = self.get_section_by_type("balance_sheet")
        return results[0] if results else None
    
    def get_pl_statement(self) -> DocumentSection:
        """Get P&L statement section"""
        results = self.get_section_by_type("pl_statement")
        return results[0] if results else None
    
    def get_notes(self) -> DocumentSection:
        """Get notes to accounts section"""
        results = self.get_section_by_type("notes")
        return results[0] if results else None


def test_segmenter():
    """Test document segmentation"""
    
    # Sample financial document text
    sample_text = """
    ===================================
    TECHDORP FINANCIAL SOLUTIONS
    ANNUAL FINANCIAL REPORT
    2025-2026
    ===================================
    
    BALANCE SHEET
    As at 31st March 2026
    
    ASSETS
    Non-Current Assets:
    Property, Plant & Equipment: 500 Crores
    Intangible Assets: 50 Crores
    Total Non-Current Assets: 550 Crores
    
    Current Assets:
    Cash and Cash Equivalents: 100 Crores
    Trade Receivables: 250 Crores
    Inventory: 150 Crores
    Total Current Assets: 500 Crores
    
    TOTAL ASSETS: 1050 Crores
    
    LIABILITIES
    Current Liabilities: 300 Crores
    Non-Current Liabilities: 200 Crores
    
    EQUITY
    Share Capital: 400 Crores
    Retained Earnings: 150 Crores
    
    TOTAL EQUITY: 550 Crores
    
    PROFIT AND LOSS STATEMENT
    For the year ended 31st March 2026
    
    Revenue from Operations: 450 Crores
    Cost of Goods Sold: 270 Crores
    Gross Profit: 180 Crores
    
    Operating Expenses: 80 Crores
    EBIT: 100 Crores
    
    Interest Expense: 20 Crores
    Net Profit Before Tax: 80 Crores
    
    Tax Provision: 18 Crores
    Net Profit After Tax: 62 Crores
    
    CASH FLOW STATEMENT
    
    Cash Flows from Operating Activities: 120 Crores
    Cash Flows from Investing Activities: -50 Crores
    Cash Flows from Financing Activities: -70 Crores
    
    Net Change in Cash: 0 Crores
    
    NOTES TO ACCOUNTS
    
    Note 1: Accounting Policies
    The financial statements have been prepared in accordance with IndAS.
    
    Note 2: Related Party Transactions
    No related party transactions in the current period.
    
    AUDITOR'S REPORT
    
    We have audited the financial statements of TechCorp Financial Solutions Limited.
    The financial statements are in accordance with accounting standards.
    Opinion: Unqualified
    """
    
    segmenter = DocumentSegmenter()
    report = segmenter.segment_document(sample_text)
    
    print("\n" + "="*60)
    print("DOCUMENT SEGMENTATION REPORT")
    print("="*60)
    print(f"\nSections Found: {report['summary']['total_sections_found']}")
    print("\nBy Type:")
    for section_type, count in report['summary']['section_types'].items():
        print(f"  {section_type}: {count}")
    
    print("\nDetailed Sections:")
    for detail in report['section_details']:
        confidence_indicator = "✓" if detail['confidence'] > 0.7 else "△" if detail['confidence'] > 0.5 else "✗"
        print(f"\n{confidence_indicator} {detail['type'].upper()}")
        print(f"   Title: {detail['title']}")
        print(f"   Lines: {detail['lines']}")
        print(f"   Characters: {detail['characters']}")
        print(f"   Confidence: {detail['confidence']}")
        if detail['key_figures']:
            print(f"   Key Figures: {detail['key_figures']}")
    
    return report


if __name__ == "__main__":
    test_segmenter()
