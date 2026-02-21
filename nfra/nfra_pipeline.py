#!/usr/bin/env python3
"""
NFRA Pipeline Orchestrator

Main entry point for processing financial documents for NFRA compliance validation.
Coordinates OCR, LLM extraction, compliance checking, and financial analytics.
"""

import os
import json
import requests
import argparse
import sys
from pathlib import Path
from dotenv import load_dotenv
from compliance_engine import ComplianceEngine
from document_segmenter import DocumentSegmenter
from table_extractor import TableExtractor
from analytics_engine import FinancialAnalyzer
from rag_engine import RAGEngine
from hyperlink_extractor import HyperlinkExtractor
from rule_mapper import RuleDocumentMapper
from report_generator import ProjectReportGenerator

# Load environment variables
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(project_root, ".env"))

# NFRA VM Configuration
NFRA_OCR_IP = os.getenv("NFRA_OCR_VM_IP", "34.14.176.182")
NFRA_LLM_IP = os.getenv("NFRA_LLM_VM_IP", "34.47.203.146")

NFRA_OCR_URL = f"http://{NFRA_OCR_IP}:8000"
NFRA_LLM_URL = f"http://{NFRA_LLM_IP}:8000"

class NFRAProcessor:
    """Main NFRA document processor"""
    
    def __init__(self):
        self.ocr_service = NFRA_OCR_URL
        self.llm_service = NFRA_LLM_URL
        self.config = self._load_config()
        self.compliance_engine = ComplianceEngine(rules_dir=os.path.join(project_root, "nfra", "rules"), llm_service_url=NFRA_LLM_IP)
        self.document_segmenter = DocumentSegmenter()
        self.table_extractor = TableExtractor()
        self.analytics_analyzer = FinancialAnalyzer()
        self.rag_engine = RAGEngine()
        self.hyperlink_extractor = HyperlinkExtractor()
        self.rule_mapper = RuleDocumentMapper()
        self.report_generator = ProjectReportGenerator()
        
    def _load_config(self):
        """Load NFRA configuration"""
        config_path = os.path.join(project_root, "nfra", "config.yaml")
        if os.path.exists(config_path):
            import yaml
            with open(config_path, 'r') as f:
                return yaml.safe_load(f)
        return {}
    
    def check_services(self):
        """Verify OCR and LLM services are running"""
        print("Checking NFRA services...")
        print(f"  OCR Service: {self.ocr_service}")
        print(f"  LLM Service: {self.llm_service}")
        
        try:
            ocr_health = requests.get(f"{self.ocr_service}/api/health", timeout=5).json()
            print(f"  ✓ OCR Service: {ocr_health.get('status', 'unknown')}")
        except Exception as e:
            print(f"  ✗ OCR Service: UNAVAILABLE - {e}")
            return False
        
        try:
            llm_health = requests.get(f"{self.llm_service}/api/health", timeout=5).json()
            print(f"  ✓ LLM Service: {llm_health.get('status', 'unknown')}")
        except Exception as e:
            print(f"  ✗ LLM Service: UNAVAILABLE - {e}")
            return False
        
        print("  ✓ All services operational")
        return True
    
    def process_document(self, pdf_path, document_type="Annual Report"):
        """
        Process a financial document for NFRA compliance
        
        Args:
            pdf_path: Path to PDF/Excel/CSV file
            document_type: Type of financial document
            
        Returns:
            Dictionary with extraction results
        """
        
        if not os.path.exists(pdf_path):
            print(f"Error: File not found - {pdf_path}", flush=True)
            return None
        
        print(f"\nProcessing: {os.path.basename(pdf_path)}", flush=True)
        print(f"Type: {document_type}", flush=True)
        
        # Check file type
        file_ext = pdf_path.lower().split('.')[-1]
        
        if file_ext in ['xlsx', 'xls', 'csv']:
            # Process Excel/CSV file
            return self._process_excel_csv(pdf_path, document_type)
        else:
            # Process PDF file
            return self._process_pdf(pdf_path, document_type)
    
    def _process_excel_csv(self, file_path, document_type):
        """Process Excel or CSV file"""
        from excel_csv_parser import ExcelCSVParser
        
        print("\n[1/6] Parsing Excel/CSV file...", flush=True)
        parser = ExcelCSVParser()
        
        try:
            excel_result = parser.parse_file(file_path)
            print(f"  ✓ Parsed {excel_result['summary']['total_sheets']} sheets", flush=True)
            print(f"  ✓ Found {excel_result['summary']['total_rows']} rows", flush=True)
        except Exception as e:
            print(f"  ✗ Excel parsing failed: {e}", flush=True)
            return None
        
        # Convert to pipeline format
        ocr_result = {
            "text": str(excel_result),
            "pages": excel_result['summary']['total_sheets'],
            "processing_time_ms": 0
        }
        
        # Step 2: Financial Data Extraction (already done by parser)
        print("\n[2/6] Extracting financial data...", flush=True)
        llm_result = {
            "result": excel_result['extraction'],
            "usage": {"input_tokens": 0, "output_tokens": 0}
        }
        print(f"  ✓ Extracted structured data", flush=True)
        
        # Step 3: Financial Analytics
        print("\n[3/6] Running financial analytics...", flush=True)
        analytics_result = self._run_financial_analysis(llm_result)
        if not analytics_result:
            print("  ⚠ Analytics skipped", flush=True)
            analytics_result = {"status": "skipped"}
        else:
            print(f"  ✓ Analytics complete - Health Score: {analytics_result.get('summary', {}).get('financial_health_score', 'N/A')}%", flush=True)
        
        # Step 4: Compliance Validation
        print("\n[4/6] Running compliance validation...", flush=True)
        compliance_result = self._run_compliance_check(llm_result)
        if not compliance_result:
            print("  ⚠ Compliance check skipped", flush=True)
            compliance_result = {"status": "skipped"}
        else:
            print(f"  ✓ Compliance check complete", flush=True)
        
        # Step 5: Compile Results
        print("\n[5/6] Compiling NFRA results...", flush=True)
        final_result = {
            "document": {
                "filename": os.path.basename(file_path),
                "type": document_type,
                "format": "Excel/CSV",
                "status": "processed"
            },
            "excel_data": excel_result,
            "extraction": llm_result,
            "analytics": analytics_result,
            "compliance": compliance_result
        }
        
        print("  ✓ Results compiled", flush=True)
        
        # Step 6: RAG Indexing
        print("\n[6/6] Indexing for semantic search...", flush=True)
        rag_result = self._index_for_rag(final_result)
        if rag_result:
            print(f"  ✓ RAG indexing complete - {rag_result.get('documents_indexed', 0)} documents indexed", flush=True)
        else:
            print("  ⚠ RAG indexing skipped", flush=True)
            rag_result = {"status": "skipped"}
        
        final_result["rag"] = rag_result
        print("  ✓ Processing complete", flush=True)
        
        return final_result
    
    def _process_pdf(self, pdf_path, document_type):
        """
        Process a financial document for NFRA compliance
        
        Args:
            pdf_path: Path to PDF file
            document_type: Type of financial document
            
        Returns:
            Dictionary with extraction results
        """
        
        if not os.path.exists(pdf_path):
            print(f"Error: File not found - {pdf_path}")
            return None
        
        print(f"\nProcessing: {os.path.basename(pdf_path)}")
        print(f"Type: {document_type}")
        
    def _process_pdf(self, pdf_path, document_type):
        """Process PDF file"""
        # Step 1: OCR Extraction
        print("\n[1/8] Extracting text via OCR...", flush=True)
        ocr_result = self._call_ocr_service(pdf_path)
        if not ocr_result:
            print("  ✗ OCR extraction failed", flush=True)
            return None
        print(f"  ✓ Extracted {len(ocr_result.get('text', ''))} characters", flush=True)
        
        # Step 1.5: Extract Hyperlinks
        print("\n[2/8] Extracting hyperlinks and embedded data...", flush=True)
        hyperlink_result = self._extract_hyperlinks(pdf_path)
        if hyperlink_result:
            print(f"  ✓ Found {hyperlink_result.get('summary', {}).get('total_hyperlinks', 0)} hyperlinks", flush=True)
        else:
            print("  ⚠ Hyperlink extraction skipped", flush=True)
            hyperlink_result = {"status": "skipped"}
        
        # Step 2: Document Segmentation
        print("\n[3/8] Segmenting document into sections...", flush=True)
        segmentation_result = self._segment_document(ocr_result['text'])
        if segmentation_result:
            print(f"  ✓ Found {segmentation_result.get('summary', {}).get('total_sections_found', 0)} sections")
        else:
            print("  ⚠ Document segmentation skipped")
            segmentation_result = {"status": "skipped"}
        
        # Step 3: Table Extraction
        print("\n[4/8] Extracting tables...", flush=True)
        table_result = self._extract_tables(ocr_result['text'])
        if table_result:
            print(f"  ✓ Found {table_result.get('summary', {}).get('total_tables_found', 0)} tables")
        else:
            print("  ⚠ Table extraction skipped")
            table_result = {"status": "skipped"}
        
        # Step 4: LLM Financial Data Extraction
        print("\n[5/8] Extracting financial data...", flush=True)
        llm_result = self._call_llm_service(ocr_result['text'])
        if not llm_result:
            print("  ✗ LLM extraction failed")
            return None
        print(f"  ✓ Extracted structured data")
        
        # Step 5: Financial Analytics
        print("\n[6/8] Running financial analytics...", flush=True)
        analytics_result = self._run_financial_analysis(llm_result)
        if not analytics_result:
            print("  ⚠ Analytics skipped")
            analytics_result = {"status": "skipped"}
        else:
            print(f"  ✓ Analytics complete - Health Score: {analytics_result.get('summary', {}).get('financial_health_score', 'N/A')}%")
        
        # Step 6: Compliance Validation
        print("\n[7/9] Running compliance validation...", flush=True)
        compliance_result = self._run_compliance_check(llm_result, segmentation_result)
        if not compliance_result:
            print("  ⚠ Compliance check skipped")
            compliance_result = {"status": "skipped"}
        else:
            print(f"  ✓ Compliance check complete with explainability")
        
        # Step 7: Compile Results
        print("\n[8/9] Compiling NFRA results...", flush=True)
        final_result = {
            "document": {
                "filename": os.path.basename(pdf_path),
                "type": document_type,
                "status": "processed"
            },
            "ocr": ocr_result,
            "hyperlinks": hyperlink_result,
            "segmentation": segmentation_result,
            "tables": table_result,
            "extraction": llm_result,
            "analytics": analytics_result,
            "compliance": compliance_result
        }
        
        print("  ✓ Results compiled")
        
        # Step 8: RAG Indexing
        print("\n[9/9] Indexing for semantic search...", flush=True)
        rag_result = self._index_for_rag(final_result)
        if rag_result:
            print(f"  ✓ RAG indexing complete - {rag_result.get('documents_indexed', 0)} documents indexed")
        else:
            print("  ⚠ RAG indexing skipped")
            rag_result = {"status": "skipped"}
        
        final_result["rag"] = rag_result
        
        # Generate Project Report
        print("\n[10/10] Generating project report...", flush=True)
        try:
            report_path = pdf_path.replace('.pdf', '_project_report.pdf')
            self.report_generator.generate_report(final_result, report_path)
            final_result["project_report"] = report_path
            print(f"  ✓ Project report saved: {report_path}", flush=True)
        except Exception as e:
            print(f"  ⚠ Report generation failed: {e}", flush=True)
            final_result["project_report"] = None
        
        print("  ✓ Processing complete", flush=True)
        return final_result
    
    def _call_ocr_service(self, pdf_path):
        """Call OCR service to extract text"""
        try:
            # Import from parent directory
            sys.path.insert(0, os.path.join(project_root, 'src'))
            from run_ocr import pdf_to_base64_images
            
            # Convert PDF to images
            images_b64 = pdf_to_base64_images(pdf_path)
            total_pages = len(images_b64)
            print(f"  Total pages: {total_pages}", flush=True)
            
            # Process in batches of 3 to avoid timeout
            batch_size = 3
            all_results = []
            total_time = 0
            
            for i in range(0, total_pages, batch_size):
                batch = images_b64[i:i+batch_size]
                batch_num = (i // batch_size) + 1
                total_batches = (total_pages + batch_size - 1) // batch_size
                
                print(f"  Processing batch {batch_num}/{total_batches} ({len(batch)} pages)...", flush=True)
                
                payload = {"images": batch}
                response = requests.post(
                    f"{self.ocr_service}/api/ocr/batch",
                    json=payload,
                    timeout=300  # 5 minutes per batch
                )
                
                if response.status_code == 200:
                    result = response.json()
                    all_results.extend(result.get("results", []))
                    total_time += result.get("processing_time_ms", 0)
                    print(f"    ✓ Batch {batch_num} complete", flush=True)
                else:
                    print(f"  Error in batch {batch_num}: {response.status_code}")
                    return None
            
            # Combine all extracted text
            full_text = "\n".join([r.get("text", "") for r in all_results])
            return {
                "text": full_text,
                "pages": len(all_results),
                "processing_time_ms": total_time
            }
                
        except Exception as e:
            print(f"  Exception: {e}")
            return None
    
    def _call_llm_service(self, text):
        """Call LLM service to extract structured data"""
        try:
            prompt = """
            Extract financial information from the following document text:
            
            {text}
            
            Return JSON with:
            - company_name
            - fiscal_year
            - document_type
            - key_financial_metrics (revenue, profit, assets)
            - auditor_name
            - audit_status
            """.format(text=text[:2000])  # Limit to first 2000 chars for testing
            
            payload = {
                "text": text[:3000],
                "schema": prompt
            }
            
            response = requests.post(
                f"{self.llm_service}/api/extract",
                json=payload,
                timeout=1800  # 30 minutes for large documents
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                print(f"  Error: {response.status_code} - {response.text}")
                return None
                
        except Exception as e:
            print(f"  Exception: {e}")
            return None
    
    def _run_compliance_check(self, llm_result, segmentation_result=None):
        """Run compliance validation with rule mapping"""
        try:
            if not llm_result or "result" not in llm_result:
                print("  No extraction data found for compliance check")
                return None
            
            # Run compliance validation against all frameworks
            compliance_report = self.compliance_engine.validate_all_frameworks(llm_result)
            
            # Map rules to document sections if segmentation available
            if segmentation_result and segmentation_result.get("status") == "completed":
                print("  Mapping rules to document sections...", flush=True)
                
                # Get all rules
                all_rules = []
                for framework, rules in self.compliance_engine.rules.items():
                    all_rules.extend([r.to_dict() for r in rules])
                
                # Get sections
                sections = segmentation_result.get("section_details", [])
                
                # Perform mapping
                mapping_report = self.rule_mapper.map_rules_to_document(all_rules, sections)
                compliance_report["rule_mapping"] = mapping_report
                
                print(f"  ✓ Mapped {mapping_report['summary']['total_mappings']} rule-section relationships", flush=True)
            
            # Return summary
            return {
                "status": "completed",
                "summary": compliance_report.get("summary", {}),
                "frameworks": compliance_report.get("frameworks", {}),
                "findings": compliance_report.get("findings", []),
                "findings_count": len(compliance_report.get("findings", [])),
                "recommendations": compliance_report.get("recommendations", []),
                "rule_mapping": compliance_report.get("rule_mapping", {})
            }
            
        except Exception as e:
            print(f"  Exception in compliance check: {e}")
            return None
    
    def _segment_document(self, text):
        """Segment document into logical sections"""
        try:
            segmentation_report = self.document_segmenter.segment_document(text)
            
            # Return only summary information to avoid large output
            return {
                "status": "completed",
                "summary": segmentation_report.get("summary", {}),
                "sections_found": segmentation_report.get("section_details", [])
            }
            
        except Exception as e:
            print(f"  Exception in document segmentation: {e}")
            return None
    
    def _extract_tables(self, text):
        """Extract tables from document"""
        try:
            table_report = self.table_extractor.extract_tables(text)
            
            # Return summary and table list
            return {
                "status": "completed",
                "summary": table_report.get("summary", {}),
                "tables": table_report.get("table_list", [])
            }
            
        except Exception as e:
            print(f"  Exception in table extraction: {e}")
            return None
    
    def _run_financial_analysis(self, llm_result):
        """Run financial analysis on extracted data"""
        try:
            if not llm_result or "result" not in llm_result:
                print("  No extraction data found for analysis")
                return None
            
            # Run financial analysis
            analytics_report = self.analytics_analyzer.analyze_financial_data(llm_result)
            
            # Return summary
            return {
                "status": "completed",
                "summary": analytics_report.get("summary", {}),
                "metrics": analytics_report.get("metrics", []),
                "risks": analytics_report.get("risks", {}),
                "recommendations": analytics_report.get("recommendations", [])
            }
            
        except Exception as e:
            print(f"  Exception in financial analysis: {e}")
            return None
    
    def _index_for_rag(self, document_data):
        """Index document for RAG semantic search"""
        try:
            count = self.rag_engine.index_financial_document(document_data)
            self.rag_engine.save_index()
            
            return {
                "status": "completed",
                "documents_indexed": count,
                "index_path": "nfra/rag_index.json"
            }
            
        except Exception as e:
            print(f"  Exception in RAG indexing: {e}", flush=True)
            return None
    
    def _extract_hyperlinks(self, pdf_path):
        """Extract hyperlinks and embedded data from PDF"""
        try:
            hyperlink_report = self.hyperlink_extractor.extract_from_pdf(pdf_path)
            return {
                "status": "completed",
                "summary": hyperlink_report.get("summary", {}),
                "hyperlinks": hyperlink_report.get("hyperlinks", []),
                "cross_references": hyperlink_report.get("cross_references", []),
                "embedded_files": hyperlink_report.get("embedded_files", []),
                "text_urls": hyperlink_report.get("text_urls", [])
            }
        except Exception as e:
            print(f"  Exception in hyperlink extraction: {e}", flush=True)
            return None

def main():
    parser = argparse.ArgumentParser(description="NFRA Financial Document Processor")
    parser.add_argument("pdf_file", nargs="?", help="Path to PDF file to process")
    parser.add_argument("--check", action="store_true", help="Check service status only")
    parser.add_argument("--type", default="Annual Report", help="Document type")
    parser.add_argument("--output", help="Output JSON file")
    
    args = parser.parse_args()
    
    processor = NFRAProcessor()
    
    # Check services
    if args.check or not args.pdf_file:
        services_ok = processor.check_services()
        if not services_ok:
            sys.exit(1)
        if not args.pdf_file:
            print("\nServices are ready. You can now process documents.")
            print(f"Usage: python nfra_pipeline.py <pdf_file>")
        return
    
    # Process document
    result = processor.process_document(args.pdf_file, args.type)
    
    if result:
        # Output results
        if args.output:
            with open(args.output, 'w') as f:
                json.dump(result, f, indent=2)
            print(f"\n✓ Results saved to: {args.output}")
        else:
            print(f"\n✓ Results:")
            print(json.dumps(result, indent=2))
    else:
        print("\n✗ Processing failed")
        sys.exit(1)

if __name__ == "__main__":
    main()
