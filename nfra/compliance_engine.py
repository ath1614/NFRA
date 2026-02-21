"""
NFRA Compliance Validation Engine

Validates financial documents against:
- IndAS (Indian Accounting Standards)
- SEBI (Securities and Exchange Board of India)
- RBI (Reserve Bank of India)
- BRSR (Business Responsibility and Sustainability Reporting)
"""

import json
import os
from typing import Dict, List, Tuple, Any
from datetime import datetime
from pathlib import Path


class ComplianceRule:
    """Represents a single compliance rule"""
    
    def __init__(self, rule_id: str, framework: str, category: str, 
                 rule_text: str, severity: str, validator_func=None):
        self.rule_id = rule_id
        self.framework = framework
        self.category = category
        self.rule_text = rule_text
        self.severity = severity  # "critical", "high", "medium", "low"
        self.validator_func = validator_func
    
    def to_dict(self):
        return {
            "rule_id": self.rule_id,
            "framework": self.framework,
            "category": self.category,
            "rule_text": self.rule_text,
            "severity": self.severity
        }


class ComplianceFinding:
    """Represents a single compliance finding with explainability"""
    
    def __init__(self, rule_id: str, rule_text: str, framework: str,
                 status: str, evidence: str = "", recommendation: str = "",
                 explanation: str = "", confidence: float = 1.0,
                 mapped_sections: List[str] = None, source_references: List[Dict] = None):
        self.rule_id = rule_id
        self.rule_text = rule_text
        self.framework = framework
        self.status = status
        self.evidence = evidence
        self.recommendation = recommendation
        self.explanation = explanation  # NEW: Why this decision was made
        self.confidence = confidence  # NEW: Confidence score 0-1
        self.mapped_sections = mapped_sections or []  # NEW: Which sections this rule applies to
        self.source_references = source_references or []  # NEW: Direct links to source text
        self.created_at = datetime.now().isoformat()
    
    def to_dict(self):
        return {
            "rule_id": self.rule_id,
            "rule_text": self.rule_text,
            "framework": self.framework,
            "status": self.status,
            "confidence": round(self.confidence, 2),
            "evidence": self.evidence,
            "explanation": self.explanation,
            "mapped_sections": self.mapped_sections,
            "source_references": self.source_references,
            "recommendation": self.recommendation,
            "created_at": self.created_at
        }


class ComplianceEngine:
    """Main compliance validation engine with explainability"""
    
    def __init__(self, rules_dir: str = "nfra/rules", llm_service_url: str = None):
        self.rules_dir = rules_dir
        self.rules: Dict[str, List[ComplianceRule]] = {}
        self.findings: List[ComplianceFinding] = []
        self.llm_service_url = llm_service_url or os.getenv("NFRA_LLM_VM_IP", "34.47.203.146")
        self.llm_url = f"http://{self.llm_service_url}:8000"
        self.load_rules()
    
    def load_rules(self):
        """Load compliance rules from JSON files"""
        frameworks = ["indas", "sebi", "rbi", "brsr"]
        
        for framework in frameworks:
            rules_file = os.path.join(self.rules_dir, f"{framework}_rules.json")
            
            if os.path.exists(rules_file):
                with open(rules_file, 'r') as f:
                    rules_data = json.load(f)
                    self.rules[framework] = [
                        ComplianceRule(
                            rule_id=r["rule_id"],
                            framework=r["framework"],
                            category=r["category"],
                            rule_text=r["rule_text"],
                            severity=r.get("severity", "medium")
                        )
                        for r in rules_data.get("rules", [])
                    ]
                print(f"✓ Loaded {len(self.rules[framework])} {framework.upper()} rules")
            else:
                print(f"⚠ Warning: {rules_file} not found")
                self.rules[framework] = []
    
    def validate_indas_compliance(self, document_data: Dict) -> List[ComplianceFinding]:
        """Validate IndAS compliance with explainability"""
        findings = []
        
        # Extract result data
        if "result" in document_data:
            result = document_data["result"] if isinstance(document_data["result"], dict) else json.loads(document_data["result"])
        else:
            result = document_data
        
        # Rule: Balance Sheet must be present
        assets = result.get("key_financial_metrics", {}).get("assets")
        if assets:
            explanation = f"The document contains balance sheet data with total assets of {assets}. This indicates the presence of a balance sheet, which is a mandatory financial statement under IndAS 1. The balance sheet shows the financial position of the entity at the reporting date."
            findings.append(ComplianceFinding(
                rule_id="INDAS_001",
                rule_text="Balance Sheet should be presented with comparative figures",
                framework="IndAS",
                status="compliant",
                confidence=0.9,
                evidence=f"Total Assets: {assets}",
                explanation=explanation,
                mapped_sections=["balance_sheet", "financial_position"],
                source_references=[{"section": "Balance Sheet", "field": "Total Assets", "value": str(assets)}]
            ))
        else:
            explanation = "No balance sheet data was found in the extracted financial information. IndAS 1 requires entities to present a balance sheet (statement of financial position) showing assets, liabilities, and equity. The absence of this information indicates non-compliance."
            findings.append(ComplianceFinding(
                rule_id="INDAS_001",
                rule_text="Balance Sheet should be presented with comparative figures",
                framework="IndAS",
                status="non-compliant",
                confidence=0.95,
                evidence="No balance sheet assets found in extracted data",
                explanation=explanation,
                mapped_sections=[],
                recommendation="Include a complete balance sheet with assets, liabilities, and equity figures for both current and prior year"
            ))
        
        # Rule: P&L must be present
        revenue = result.get("key_financial_metrics", {}).get("revenue")
        profit = result.get("key_financial_metrics", {}).get("profit")
        
        if revenue and profit:
            explanation = f"The document contains profit and loss statement data with revenue of {revenue} and net profit of {profit}. This demonstrates the presence of a comprehensive P&L statement as required by IndAS 1, showing the entity's financial performance during the reporting period."
            findings.append(ComplianceFinding(
                rule_id="INDAS_002",
                rule_text="Statement of Profit and Loss must include all required line items",
                framework="IndAS",
                status="compliant",
                confidence=0.9,
                evidence=f"Revenue: {revenue}, Net Profit: {profit}",
                explanation=explanation,
                mapped_sections=["pl_statement", "income_statement"],
                source_references=[
                    {"section": "P&L Statement", "field": "Revenue", "value": str(revenue)},
                    {"section": "P&L Statement", "field": "Net Profit", "value": str(profit)}
                ]
            ))
        elif revenue:
            explanation = f"The document contains revenue data ({revenue}) but profit information is incomplete. IndAS 1 requires a complete statement of profit and loss showing revenue, expenses, and resulting profit or loss for the period."
            findings.append(ComplianceFinding(
                rule_id="INDAS_002",
                rule_text="Statement of Profit and Loss must include all required line items",
                framework="IndAS",
                status="unable_to_verify",
                confidence=0.6,
                evidence=f"Revenue found: {revenue}, but profit data incomplete",
                explanation=explanation,
                mapped_sections=["pl_statement"],
                recommendation="Provide complete P&L statement with revenue, expenses, and net profit figures"
            ))
        else:
            explanation = "No profit and loss statement data was found in the extracted information. IndAS 1 mandates the presentation of a statement of profit and loss showing revenue, expenses, and profit/loss for the reporting period. This is a critical financial statement for assessing entity performance."
            findings.append(ComplianceFinding(
                rule_id="INDAS_002",
                rule_text="Statement of Profit and Loss must include all required line items",
                framework="IndAS",
                status="non-compliant",
                confidence=0.95,
                evidence="No P&L statement data found",
                explanation=explanation,
                mapped_sections=[],
                recommendation="Include complete P&L statement with revenue, expenses, and profit figures for both current and prior year"
            ))
        
        # Rule: Accounting policies disclosure
        explanation = "IndAS 1 requires entities to disclose their significant accounting policies as the first note to financial statements. This helps users understand the basis of preparation and measurement principles applied. Without access to the notes section, we cannot verify this disclosure."
        findings.append(ComplianceFinding(
            rule_id="INDAS_003",
            rule_text="Accounting policies must be disclosed as first note",
            framework="IndAS",
            status="unable_to_verify",
            confidence=0.5,
            evidence="Notes to accounts section not analyzed",
            explanation=explanation,
            mapped_sections=["notes"],
            recommendation="Review notes section to verify accounting policy disclosures"
        ))
        
        # Rule: Auditor's report
        audit_status = result.get("audit_status")
        if audit_status:
            explanation = f"The document contains auditor information with status: {audit_status}. The presence of an auditor's report is mandatory under the Companies Act and auditing standards. An auditor's report provides independent assurance on the financial statements."
            findings.append(ComplianceFinding(
                rule_id="INDAS_004",
                rule_text="Auditor's report on financial statements must be included",
                framework="IndAS",
                status="compliant",
                confidence=0.95,
                evidence=f"Audit Status: {audit_status}",
                explanation=explanation,
                mapped_sections=["auditor_report"],
                source_references=[{"section": "Auditor Report", "field": "Audit Status", "value": str(audit_status)}]
            ))
        else:
            explanation = "No auditor's report information was found in the extracted data. The Companies Act requires all companies to have their financial statements audited by a qualified auditor. The absence of auditor information indicates non-compliance with statutory requirements."
            findings.append(ComplianceFinding(
                rule_id="INDAS_004",
                rule_text="Auditor's report on financial statements must be included",
                framework="IndAS",
                status="non-compliant",
                confidence=0.95,
                evidence="No auditor report information found",
                explanation=explanation,
                mapped_sections=[],
                recommendation="Include auditor's report with opinion, key audit matters, and auditor details"
            ))
        
        # Rule: Cash Flow Statement
        cash_flow_data = result.get("cash_flow") or result.get("key_financial_metrics", {}).get("cash_flow")
        if cash_flow_data:
            explanation = f"The document contains cash flow statement data. IndAS 7 requires presentation of cash flows from operating, investing, and financing activities. This statement is essential for understanding the entity's liquidity and cash generation capability."
            findings.append(ComplianceFinding(
                rule_id="INDAS_005",
                rule_text="Cash flow statement must be presented (operating, investing, financing activities)",
                framework="IndAS",
                status="compliant",
                confidence=0.85,
                evidence=f"Cash flow data found: {cash_flow_data}",
                explanation=explanation,
                mapped_sections=["cash_flow"],
                source_references=[{"section": "Cash Flow Statement", "field": "Cash Flow", "value": str(cash_flow_data)}]
            ))
        else:
            explanation = "No cash flow statement was found in the extracted data. IndAS 7 mandates the presentation of a cash flow statement showing cash flows from operating, investing, and financing activities. This is a critical financial statement for assessing liquidity."
            findings.append(ComplianceFinding(
                rule_id="INDAS_005",
                rule_text="Cash flow statement must be presented (operating, investing, financing activities)",
                framework="IndAS",
                status="non-compliant",
                confidence=0.9,
                evidence="No cash flow statement found",
                explanation=explanation,
                mapped_sections=[],
                recommendation="Include cash flow statement with operating, investing, and financing activities"
            ))
        
        return findings
    
    def validate_sebi_compliance(self, document_data: Dict) -> List[ComplianceFinding]:
        """Validate SEBI compliance"""
        findings = []
        
        if "result" in document_data:
            result = document_data["result"] if isinstance(document_data["result"], dict) else json.loads(document_data["result"])
        else:
            result = document_data
        
        # Rule: Company information
        if "company_name" in result:
            findings.append(ComplianceFinding(
                rule_id="SEBI_001",
                rule_text="Company name and registration details must be clearly stated",
                framework="SEBI",
                status="compliant",
                evidence=f"Company: {result.get('company_name', 'N/A')}"
            ))
        else:
            findings.append(ComplianceFinding(
                rule_id="SEBI_001",
                rule_text="Company name and registration details must be clearly stated",
                framework="SEBI",
                status="non-compliant",
                evidence="Company name not found",
                recommendation="Include company name and registration details"
            ))
        
        # Rule: Financial year disclosure
        if "fiscal_year" in result:
            findings.append(ComplianceFinding(
                rule_id="SEBI_002",
                rule_text="Reporting period (financial year) must be disclosed",
                framework="SEBI",
                status="compliant",
                evidence=f"Fiscal Year: {result.get('fiscal_year', 'N/A')}"
            ))
        else:
            findings.append(ComplianceFinding(
                rule_id="SEBI_002",
                rule_text="Reporting period (financial year) must be disclosed",
                framework="SEBI",
                status="non-compliant",
                evidence="Fiscal year information missing"
            ))
        
        # Rule: Auditor information
        if "auditor_name" in result:
            findings.append(ComplianceFinding(
                rule_id="SEBI_003",
                rule_text="Statutory auditor name and firm must be disclosed",
                framework="SEBI",
                status="compliant",
                evidence=f"Auditor: {result.get('auditor_name', 'N/A')}"
            ))
        else:
            findings.append(ComplianceFinding(
                rule_id="SEBI_003",
                rule_text="Statutory auditor name and firm must be disclosed",
                framework="SEBI",
                status="unable_to_verify",
                evidence="Auditor information incomplete"
            ))
        
        # Rule: Corporate governance disclosures
        findings.append(ComplianceFinding(
            rule_id="SEBI_004",
            rule_text="Corporate governance report must be included (SEBI Code)",
            framework="SEBI",
            status="unable_to_verify",
            evidence="Corporate governance section not analyzed",
            recommendation="Review corporate governance disclosures in document"
        ))
        
        return findings
    
    def validate_rbi_compliance(self, document_data: Dict) -> List[ComplianceFinding]:
        """Validate RBI compliance (for banks/financial institutions)"""
        findings = []
        
        if "result" in document_data:
            result = document_data["result"] if isinstance(document_data["result"], dict) else json.loads(document_data["result"])
        else:
            result = document_data
        
        # Check if document is from financial institution
        company_name = result.get("company_name", "").lower()
        is_financial_inst = any(keyword in company_name for keyword in 
                               ["bank", "finance", "financial", "insurance", "nbfc"])
        
        if not is_financial_inst:
            findings.append(ComplianceFinding(
                rule_id="RBI_INFO",
                rule_text="RBI compliance check",
                framework="RBI",
                status="unable_to_verify",
                evidence="Document appears to be from non-financial institution"
            ))
            return findings
        
        # Rule: Capital adequacy
        findings.append(ComplianceFinding(
            rule_id="RBI_001",
            rule_text="Capital adequacy ratio must be disclosed",
            framework="RBI",
            status="unable_to_verify",
            evidence="Capital adequacy details not extracted",
            recommendation="Provide capital adequacy ratio as per RBI guidelines"
        ))
        
        # Rule: Asset quality
        findings.append(ComplianceFinding(
            rule_id="RBI_002",
            rule_text="Non-Performing Assets (NPA) disclosure required",
            framework="RBI",
            status="unable_to_verify",
            evidence="NPA information not extracted"
        ))
        
        # Rule: Liquidity coverage
        findings.append(ComplianceFinding(
            rule_id="RBI_003",
            rule_text="Liquidity coverage ratio must meet RBI guidelines",
            framework="RBI",
            status="unable_to_verify",
            evidence="Liquidity metrics not extracted"
        ))
        
        return findings
    
    def validate_brsr_compliance(self, document_data: Dict) -> List[ComplianceFinding]:
        """Validate BRSR (Business Responsibility and Sustainability Reporting)"""
        findings = []
        
        if "result" in document_data:
            result = document_data["result"] if isinstance(document_data["result"], dict) else json.loads(document_data["result"])
        else:
            result = document_data
        
        # Rule: Environment management
        findings.append(ComplianceFinding(
            rule_id="BRSR_001",
            rule_text="Environmental management and sustainability practices must be disclosed",
            framework="BRSR",
            status="unable_to_verify",
            evidence="ESG/Sustainability section not analyzed",
            recommendation="Include environmental management practices and metrics"
        ))
        
        # Rule: Social responsibility
        findings.append(ComplianceFinding(
            rule_id="BRSR_002",
            rule_text="Social responsibility initiatives must be disclosed",
            framework="BRSR",
            status="unable_to_verify",
            evidence="Social responsibility section not analyzed",
            recommendation="Include CSR activities and community engagement details"
        ))
        
        # Rule: Governance practices
        findings.append(ComplianceFinding(
            rule_id="BRSR_003",
            rule_text="Board composition and governance practices must be disclosed",
            framework="BRSR",
            status="unable_to_verify",
            evidence="Governance structure not analyzed",
            recommendation="Include board composition and governance framework"
        ))
        
        # Rule: Stakeholder engagement
        findings.append(ComplianceFinding(
            rule_id="BRSR_004",
            rule_text="Stakeholder engagement and materiality assessment must be disclosed",
            framework="BRSR",
            status="unable_to_verify",
            evidence="Stakeholder engagement section not analyzed"
        ))
        
        return findings
    
    def validate_all_frameworks(self, document_data: Dict) -> Dict:
        """Run validation against all frameworks"""
        self.findings = []
        
        print("🔍 Running compliance validation...")
        
        # IndAS validation
        print("\n📋 Validating against IndAS...")
        indas_findings = self.validate_indas_compliance(document_data)
        self.findings.extend(indas_findings)
        
        # SEBI validation
        print("📋 Validating against SEBI...")
        sebi_findings = self.validate_sebi_compliance(document_data)
        self.findings.extend(sebi_findings)
        
        # RBI validation
        print("📋 Validating against RBI...")
        rbi_findings = self.validate_rbi_compliance(document_data)
        self.findings.extend(rbi_findings)
        
        # BRSR validation
        print("📋 Validating against BRSR...")
        brsr_findings = self.validate_brsr_compliance(document_data)
        self.findings.extend(brsr_findings)
        
        return self.generate_report()
    
    def generate_report(self) -> Dict:
        """Generate compliance report"""
        
        # Count findings by status
        compliant_count = sum(1 for f in self.findings if f.status == "compliant")
        non_compliant_count = sum(1 for f in self.findings if f.status == "non-compliant")
        unable_count = sum(1 for f in self.findings if f.status == "unable_to_verify")
        
        # Count by framework
        frameworks_summary = {}
        for framework in ["IndAS", "SEBI", "RBI", "BRSR"]:
            framework_findings = [f for f in self.findings if f.framework == framework]
            if framework_findings:
                frameworks_summary[framework] = {
                    "total": len(framework_findings),
                    "compliant": sum(1 for f in framework_findings if f.status == "compliant"),
                    "non_compliant": sum(1 for f in framework_findings if f.status == "non-compliant"),
                    "unable_to_verify": sum(1 for f in framework_findings if f.status == "unable_to_verify")
                }
        
        # Overall compliance score
        total_findings = len(self.findings)
        if total_findings > 0:
            compliance_score = (compliant_count / total_findings) * 100
        else:
            compliance_score = 0
        
        report = {
            "summary": {
                "total_findings": total_findings,
                "compliant": compliant_count,
                "non_compliant": non_compliant_count,
                "unable_to_verify": unable_count,
                "compliance_score": round(compliance_score, 2),
                "generated_at": datetime.now().isoformat()
            },
            "frameworks": frameworks_summary,
            "findings": [f.to_dict() for f in self.findings],
            "recommendations": self._generate_recommendations()
        }
        
        return report
    
    def _generate_recommendations(self) -> List[str]:
        """Generate recommendations based on findings"""
        recommendations = []
        
        non_compliant = [f for f in self.findings if f.status == "non-compliant"]
        unable = [f for f in self.findings if f.status == "unable_to_verify"]
        
        if non_compliant:
            recommendations.append(f"Fix {len(non_compliant)} non-compliant items")
        
        if unable:
            recommendations.append(f"Verify {len(unable)} items that could not be assessed")
        
        if not recommendations:
            recommendations.append("Document appears to be compliant with major frameworks")
        
        return recommendations
    
    def _generate_llm_explanation(self, rule: Dict, evidence: Dict, status: str) -> str:
        """Use LLM to generate detailed explanation for compliance finding"""
        try:
            import requests
            
            prompt = f"""You are a financial compliance expert. Explain why a document is {status} with the following rule:

Rule: {rule.get('rule_text', '')}
Framework: {rule.get('framework', '')}
Category: {rule.get('category', '')}

Evidence from document:
{json.dumps(evidence, indent=2)}

Provide a clear, professional explanation (2-3 sentences) of:
1. What the rule requires
2. What was found in the document
3. Why this leads to the {status} status

Explanation:"""
            
            response = requests.post(
                f"{self.llm_url}/api/generate",
                json={"prompt": prompt, "max_tokens": 200},
                timeout=30
            )
            
            if response.status_code == 200:
                return response.json().get("text", "").strip()
        except Exception as e:
            print(f"  LLM explanation generation failed: {e}")
        
        return ""


def test_compliance_engine():
    """Test the compliance engine with sample data"""
    
    # Sample extracted data
    sample_data = {
        "result": {
            "company_name": "TechCorp Financial Solutions Limited",
            "fiscal_year": "April 1, 2025 - March 31, 2026",
            "document_type": "ANNUAL FINANCIAL REPORT",
            "key_financial_metrics": {
                "revenue": 450.50,
                "profit": 78.45,
                "assets": 1245.80
            },
            "auditor_name": "Deloitte Haskins & Sells LLP",
            "audit_status": "Completed - Unqualified Opinion"
        }
    }
    
    # Initialize engine
    engine = ComplianceEngine()
    
    # Run validation
    compliance_report = engine.validate_all_frameworks(sample_data)
    
    # Print summary
    print("\n" + "="*60)
    print("COMPLIANCE VALIDATION SUMMARY")
    print("="*60)
    print(f"Total Findings: {compliance_report['summary']['total_findings']}")
    print(f"Compliant: {compliance_report['summary']['compliant']}")
    print(f"Non-Compliant: {compliance_report['summary']['non_compliant']}")
    print(f"Unable to Verify: {compliance_report['summary']['unable_to_verify']}")
    print(f"Compliance Score: {compliance_report['summary']['compliance_score']}%")
    
    print("\n📊 Framework Summary:")
    for framework, stats in compliance_report['frameworks'].items():
        print(f"  {framework}: {stats['compliant']}/{stats['total']} compliant")
    
    print("\n💡 Recommendations:")
    for rec in compliance_report['recommendations']:
        print(f"  - {rec}")
    
    return compliance_report


if __name__ == "__main__":
    test_compliance_engine()
