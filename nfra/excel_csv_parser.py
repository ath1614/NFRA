"""
Excel and CSV Financial Data Parser

Extracts financial data from Excel and CSV files
"""

import pandas as pd
import json
from typing import Dict, List
from datetime import datetime


class ExcelCSVParser:
    """Parse financial data from Excel and CSV files"""
    
    def __init__(self):
        self.data = None
        self.sheets = {}
    
    def parse_file(self, file_path: str) -> Dict:
        """Parse Excel or CSV file"""
        file_ext = file_path.lower().split('.')[-1]
        
        if file_ext in ['xlsx', 'xls']:
            return self._parse_excel(file_path)
        elif file_ext == 'csv':
            return self._parse_csv(file_path)
        else:
            raise ValueError(f"Unsupported file format: {file_ext}")
    
    def _parse_excel(self, file_path: str) -> Dict:
        """Parse Excel file"""
        # Read all sheets
        excel_file = pd.ExcelFile(file_path)
        
        for sheet_name in excel_file.sheet_names:
            df = pd.read_excel(file_path, sheet_name=sheet_name)
            self.sheets[sheet_name] = df
        
        return self._extract_financial_data()
    
    def _parse_csv(self, file_path: str) -> Dict:
        """Parse CSV file"""
        df = pd.read_csv(file_path)
        self.sheets['Sheet1'] = df
        
        return self._extract_financial_data()
    
    def _extract_financial_data(self) -> Dict:
        """Extract financial metrics from parsed data"""
        result = {
            "document": {
                "type": "Excel/CSV",
                "sheets": list(self.sheets.keys()),
                "status": "processed"
            },
            "extraction": {
                "company_name": self._find_company_name(),
                "fiscal_year": self._find_fiscal_year(),
                "key_financial_metrics": self._extract_metrics(),
                "tables": self._extract_tables()
            },
            "summary": {
                "total_sheets": len(self.sheets),
                "total_rows": sum(len(df) for df in self.sheets.values()),
                "total_columns": sum(len(df.columns) for df in self.sheets.values()),
                "generated_at": datetime.now().isoformat()
            }
        }
        
        return result
    
    def _find_company_name(self) -> str:
        """Find company name in data"""
        keywords = ['company', 'name', 'entity', 'organization']
        
        for sheet_name, df in self.sheets.items():
            for col in df.columns:
                if any(kw in str(col).lower() for kw in keywords):
                    value = df[col].iloc[0] if len(df) > 0 else ""
                    if value and str(value) != 'nan':
                        return str(value)
        
        return "Unknown"
    
    def _find_fiscal_year(self) -> str:
        """Find fiscal year in data"""
        keywords = ['year', 'period', 'fy', 'fiscal']
        
        for sheet_name, df in self.sheets.items():
            for col in df.columns:
                if any(kw in str(col).lower() for kw in keywords):
                    value = df[col].iloc[0] if len(df) > 0 else ""
                    if value and str(value) != 'nan':
                        return str(value)
        
        return "Unknown"
    
    def _extract_metrics(self) -> Dict:
        """Extract key financial metrics"""
        metrics = {}
        
        # Common metric keywords
        metric_keywords = {
            'revenue': ['revenue', 'sales', 'income', 'turnover', 'total revenue', 'total income'],
            'profit': ['profit', 'net income', 'earnings', 'pbt', 'pat', 'net profit'],
            'assets': ['assets', 'total assets'],
            'liabilities': ['liabilities', 'total liabilities'],
            'equity': ['equity', 'shareholders equity', 'net worth', 'share capital']
        }
        
        for sheet_name, df in self.sheets.items():
            # Check if there's a 'Metric' or 'Particulars' column
            metric_col = None
            value_col = None
            
            for col in df.columns:
                col_lower = str(col).lower()
                if 'metric' in col_lower or 'particular' in col_lower or 'field' in col_lower:
                    metric_col = col
                elif 'amount' in col_lower or 'value' in col_lower or 'crore' in col_lower or 'march' in col_lower:
                    if value_col is None:  # Take first value column
                        value_col = col
            
            # If we found metric and value columns, extract from rows
            if metric_col and value_col:
                for idx, row in df.iterrows():
                    metric_name_raw = str(row[metric_col]).lower()
                    value_raw = row[value_col]
                    
                    # Try to match with our keywords
                    for metric_key, keywords in metric_keywords.items():
                        if any(kw in metric_name_raw for kw in keywords):
                            try:
                                # Convert to numeric
                                if pd.notna(value_raw):
                                    numeric_val = pd.to_numeric(value_raw, errors='coerce')
                                    if pd.notna(numeric_val) and numeric_val != 0:
                                        metrics[metric_key] = float(numeric_val)
                                        break
                            except:
                                pass
            
            # Also try column-based extraction
            for col in df.columns:
                col_lower = str(col).lower()
                for metric_name, keywords in metric_keywords.items():
                    if any(kw in col_lower for kw in keywords):
                        # Get numeric values from column
                        numeric_values = pd.to_numeric(df[col], errors='coerce').dropna()
                        if len(numeric_values) > 0:
                            # Take the first non-zero value
                            for val in numeric_values:
                                if val != 0:
                                    metrics[metric_name] = float(val)
                                    break
        
        return metrics
    
    def _extract_tables(self) -> List[Dict]:
        """Extract all tables from sheets"""
        import math
        tables = []
        
        for sheet_name, df in self.sheets.items():
            # Convert to dict and replace NaN with None
            data_records = df.head(10).to_dict('records')
            clean_records = []
            for record in data_records:
                clean_record = {}
                for key, value in record.items():
                    # Replace NaN/inf with None
                    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
                        clean_record[key] = None
                    else:
                        clean_record[key] = value
                clean_records.append(clean_record)
            
            table = {
                "sheet_name": sheet_name,
                "rows": len(df),
                "columns": len(df.columns),
                "headers": df.columns.tolist(),
                "data": clean_records
            }
            tables.append(table)
        
        return tables


def test_excel_parser():
    """Test Excel/CSV parser"""
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python excel_csv_parser.py <file.xlsx|file.csv>")
        return
    
    file_path = sys.argv[1]
    parser = ExcelCSVParser()
    
    try:
        result = parser.parse_file(file_path)
        
        print("\n" + "="*60)
        print("EXCEL/CSV PARSING REPORT")
        print("="*60)
        print(f"\nSheets: {result['summary']['total_sheets']}")
        print(f"Total Rows: {result['summary']['total_rows']}")
        print(f"Total Columns: {result['summary']['total_columns']}")
        
        print(f"\nCompany: {result['extraction']['company_name']}")
        print(f"Fiscal Year: {result['extraction']['fiscal_year']}")
        
        print("\nFinancial Metrics:")
        for metric, value in result['extraction']['key_financial_metrics'].items():
            print(f"  {metric}: {value}")
        
        print(f"\nTables Found: {len(result['extraction']['tables'])}")
        
    except Exception as e:
        print(f"Error: {e}")


if __name__ == "__main__":
    test_excel_parser()
