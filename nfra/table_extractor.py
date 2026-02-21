"""
Table Extraction Engine

Extracts and structures tables from financial documents.
Identifies tables and converts them to structured data.
"""

import re
import json
from typing import Dict, List, Tuple, Any
from datetime import datetime


class TableCell:
    """Represents a table cell"""
    
    def __init__(self, content: str, row: int, col: int, is_header: bool = False):
        self.content = content.strip()
        self.row = row
        self.col = col
        self.is_header = is_header
    
    def to_dict(self):
        return {
            "content": self.content,
            "row": self.row,
            "column": self.col,
            "is_header": self.is_header
        }


class Table:
    """Represents an extracted table"""
    
    def __init__(self, title: str, start_line: int, end_line: int):
        self.title = title
        self.start_line = start_line
        self.end_line = end_line
        self.rows: List[List[TableCell]] = []
        self.headers: List[str] = []
        self.data: List[Dict] = []
    
    def add_row(self, row_data: List[str], is_header: bool = False):
        """Add a row to the table"""
        row_cells = [
            TableCell(content, len(self.rows), idx, is_header)
            for idx, content in enumerate(row_data)
        ]
        self.rows.append(row_cells)
        
        if is_header:
            self.headers = [cell.content for cell in row_cells]
        else:
            # Convert row to dictionary using headers
            if self.headers:
                row_dict = {
                    header: cell.content
                    for header, cell in zip(self.headers, row_cells)
                }
                self.data.append(row_dict)
    
    def to_dict(self):
        return {
            "title": self.title,
            "lines": f"{self.start_line}-{self.end_line}",
            "headers": self.headers,
            "row_count": len(self.data),
            "column_count": len(self.headers),
            "data": self.data
        }


class TableExtractor:
    """Extracts tables from financial documents"""
    
    # Table detection patterns
    TABLE_INDICATORS = [
        r"table\s*\d+",
        r"Schedule\s+[A-Z]",
        r"Statement",
        r"Summary",
        r"[\s|]*[-=]{3,}",  # Horizontal lines
    ]
    
    def __init__(self):
        self.tables: List[Table] = []
    
    def extract_tables(self, text: str) -> Dict:
        """Extract tables from document text"""
        lines = text.split('\n')
        self.tables = []
        
        # Detect table boundaries
        table_boundaries = self._detect_table_boundaries(lines)
        
        # Extract each table
        for table_num, (title, start_line, end_line) in enumerate(table_boundaries, 1):
            table_lines = lines[start_line:end_line]
            table = self._parse_table(table_num, title, start_line, table_lines)
            
            if table and len(table.data) > 0:
                self.tables.append(table)
        
        return self.generate_report()
    
    def _detect_table_boundaries(self, lines: List[str]) -> List[Tuple[str, int, int]]:
        """Detect where tables start and end"""
        boundaries = []
        table_start = None
        table_title = ""
        
        for i, line in enumerate(lines):
            line_stripped = line.strip()
            
            # Check for table start indicators
            if self._is_table_header(line_stripped):
                if table_start is None:
                    table_start = i
                    table_title = line_stripped
            
            # Check for table end (blank line or next section)
            elif line_stripped == "" and table_start is not None:
                boundaries.append((table_title, table_start, i))
                table_start = None
                table_title = ""
        
        # Handle table at end of document
        if table_start is not None:
            boundaries.append((table_title, table_start, len(lines)))
        
        return boundaries
    
    def _is_table_header(self, line: str) -> bool:
        """Check if line is likely a table header"""
        # Look for lines with multiple columns separated by spaces or pipes
        if "|" in line:
            columns = line.split("|")
            return len(columns) > 2
        
        # Look for multiple space-separated values
        parts = line.split()
        if len(parts) > 3:
            # Check if first part looks like a label
            if any(char.isalpha() for char in parts[0]):
                return True
        
        return False
    
    def _parse_table(self, table_num: int, title: str, 
                     start_line: int, table_lines: List[str]) -> Table:
        """Parse table from lines"""
        table = Table(title=f"Table {table_num}: {title}", 
                      start_line=start_line,
                      end_line=start_line + len(table_lines))
        
        if not table_lines:
            return table
        
        # Parse rows from table lines
        for i, line in enumerate(table_lines):
            line_stripped = line.strip()
            
            if not line_stripped:
                continue
            
            # Split by pipes or multiple spaces
            if "|" in line_stripped:
                row_data = [cell.strip() for cell in line_stripped.split("|")]
            else:
                # Split by multiple spaces
                row_data = line_stripped.split()
            
            # First non-empty row is usually headers
            if i == 0 or (i == 1 and table_lines[0].strip() == ""):
                table.add_row(row_data, is_header=True)
            else:
                table.add_row(row_data, is_header=False)
        
        return table
    
    def extract_financial_tables(self, text: str) -> Dict:
        """Extract only financial tables (Balance Sheet, P&L, etc.)"""
        all_tables = self.extract_tables(text)
        
        # Filter for financial tables
        financial_keywords = ["balance", "profit", "loss", "cash flow", "statement"]
        
        financial_tables = {
            "balance_sheet": [],
            "pl_statement": [],
            "cash_flow": [],
            "other": []
        }
        
        for table_dict in all_tables.get("tables", []):
            title_lower = table_dict["title"].lower()
            
            if any(kw in title_lower for kw in ["balance"]):
                financial_tables["balance_sheet"].append(table_dict)
            elif any(kw in title_lower for kw in ["profit", "loss", "income"]):
                financial_tables["pl_statement"].append(table_dict)
            elif any(kw in title_lower for kw in ["cash flow"]):
                financial_tables["cash_flow"].append(table_dict)
            else:
                financial_tables["other"].append(table_dict)
        
        return {
            "summary": {
                "total_tables": all_tables["summary"]["total_tables"],
                "balance_sheet_tables": len(financial_tables["balance_sheet"]),
                "pl_tables": len(financial_tables["pl_statement"]),
                "cash_flow_tables": len(financial_tables["cash_flow"]),
                "other_tables": len(financial_tables["other"]),
                "generated_at": datetime.now().isoformat()
            },
            "tables": financial_tables
        }
    
    def generate_report(self) -> Dict:
        """Generate table extraction report"""
        return {
            "summary": {
                "total_tables_found": len(self.tables),
                "total_rows": sum(len(t.data) for t in self.tables),
                "generated_at": datetime.now().isoformat()
            },
            "tables": [t.to_dict() for t in self.tables],
            "table_list": [
                {
                    "number": i+1,
                    "title": t.title,
                    "rows": len(t.data),
                    "columns": len(t.headers)
                }
                for i, t in enumerate(self.tables)
            ]
        }


def test_extractor():
    """Test table extraction"""
    
    # Sample financial tables
    sample_text = """
    TABLE 1: BALANCE SHEET
    As at 31st March 2026
    
    Assets | Amount (Crores)
    -------|----------------
    Cash | 100
    Receivables | 250
    Inventory | 150
    Fixed Assets | 550
    Total Assets | 1050
    
    Liabilities | Amount (Crores)
    ------------|----------------
    Current Liabilities | 300
    Non-Current Liabilities | 200
    Total Liabilities | 500
    
    PROFIT AND LOSS STATEMENT
    For the year ended 31st March 2026
    
    Item | Amount (Crores)
    -----|----------------
    Revenue | 450
    Cost of Goods Sold | -270
    Gross Profit | 180
    Operating Expenses | -80
    EBIT | 100
    Finance Costs | -20
    Profit Before Tax | 80
    Tax | -18
    Net Profit | 62
    """
    
    extractor = TableExtractor()
    report = extractor.extract_tables(sample_text)
    
    print("\n" + "="*60)
    print("TABLE EXTRACTION REPORT")
    print("="*60)
    print(f"\nTables Found: {report['summary']['total_tables_found']}")
    print(f"Total Rows Extracted: {report['summary']['total_rows']}")
    
    print("\nTables:")
    for table_info in report['table_list']:
        print(f"\n  Table {table_info['number']}: {table_info['title']}")
        print(f"    Rows: {table_info['rows']}, Columns: {table_info['columns']}")
    
    print("\nDetailed Table Data:")
    for table in report['tables']:
        print(f"\n{table['title']}")
        print(f"  Headers: {table['headers']}")
        print(f"  Data Rows: {len(table['data'])}")
        for row in table['data'][:3]:  # Show first 3 rows
            print(f"    {row}")
    
    return report


if __name__ == "__main__":
    test_extractor()
