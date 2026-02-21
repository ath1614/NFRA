"""
Rule-to-Document Mapper

Maps compliance rules to specific document sections and provides traceability.
"""

import json
from typing import Dict, List, Tuple
from datetime import datetime


class RuleMapping:
    """Represents a mapping between a rule and document sections"""
    
    def __init__(self, rule_id: str, rule_text: str, framework: str):
        self.rule_id = rule_id
        self.rule_text = rule_text
        self.framework = framework
        self.mapped_sections = []
        self.relevance_scores = {}
        self.evidence_locations = []
    
    def add_section_mapping(self, section_id: str, relevance_score: float, 
                           evidence: str = "", line_numbers: Tuple[int, int] = None):
        """Add a section that this rule applies to"""
        self.mapped_sections.append(section_id)
        self.relevance_scores[section_id] = relevance_score
        
        if evidence and line_numbers:
            self.evidence_locations.append({
                "section_id": section_id,
                "evidence": evidence,
                "start_line": line_numbers[0],
                "end_line": line_numbers[1],
                "relevance": relevance_score
            })
    
    def to_dict(self):
        return {
            "rule_id": self.rule_id,
            "rule_text": self.rule_text,
            "framework": self.framework,
            "mapped_sections": self.mapped_sections,
            "relevance_scores": self.relevance_scores,
            "evidence_locations": self.evidence_locations,
            "total_mappings": len(self.mapped_sections)
        }


class RuleDocumentMapper:
    """Maps compliance rules to document sections"""
    
    # Keywords that indicate rule relevance to sections
    RULE_SECTION_KEYWORDS = {
        "balance_sheet": ["balance sheet", "financial position", "assets", "liabilities", "equity"],
        "pl_statement": ["profit", "loss", "income", "revenue", "expenses", "earnings"],
        "cash_flow": ["cash flow", "operating activities", "investing", "financing"],
        "notes": ["notes", "accounting policies", "disclosures", "significant"],
        "auditor_report": ["auditor", "audit", "opinion", "independent"],
        "compliance": ["compliance", "regulatory", "governance", "esg"]
    }
    
    def __init__(self):
        self.mappings: Dict[str, RuleMapping] = {}
    
    def map_rules_to_document(self, rules: List[Dict], sections: List[Dict]) -> Dict:
        """
        Map all rules to document sections
        
        Args:
            rules: List of compliance rules
            sections: List of document sections
            
        Returns:
            Dictionary with mapping results
        """
        self.mappings = {}
        
        for rule in rules:
            rule_id = rule.get("rule_id")
            rule_text = rule.get("rule_text", "")
            framework = rule.get("framework", "")
            category = rule.get("category", "")
            
            mapping = RuleMapping(rule_id, rule_text, framework)
            
            # Find relevant sections for this rule
            for section in sections:
                relevance = self._calculate_relevance(rule, section)
                
                if relevance > 0.3:  # Threshold for relevance
                    section_id = section.get("section_id", section.get("section_type"))
                    evidence = self._extract_evidence(rule, section)
                    line_numbers = (section.get("start_line"), section.get("end_line"))
                    
                    mapping.add_section_mapping(
                        section_id=section_id,
                        relevance_score=relevance,
                        evidence=evidence,
                        line_numbers=line_numbers
                    )
            
            self.mappings[rule_id] = mapping
        
        return self.generate_mapping_report()
    
    def _calculate_relevance(self, rule: Dict, section: Dict) -> float:
        """Calculate how relevant a rule is to a section"""
        score = 0.0
        
        rule_text = rule.get("rule_text", "").lower()
        rule_category = rule.get("category", "").lower()
        section_type = section.get("section_type", "").lower()
        section_content = section.get("content", "")[:500].lower()  # First 500 chars
        
        # Direct section type match
        if section_type in rule_category or rule_category in section_type:
            score += 0.5
        
        # Keyword matching
        keywords = self.RULE_SECTION_KEYWORDS.get(section_type, [])
        for keyword in keywords:
            if keyword in rule_text or keyword in rule_category:
                score += 0.2
                break
        
        # Content relevance
        rule_words = set(rule_text.split())
        section_words = set(section_content.split())
        common_words = rule_words.intersection(section_words)
        
        if len(rule_words) > 0:
            word_overlap = len(common_words) / len(rule_words)
            score += word_overlap * 0.3
        
        return min(1.0, score)
    
    def _extract_evidence(self, rule: Dict, section: Dict) -> str:
        """Extract evidence from section that relates to rule"""
        section_content = section.get("content", "")
        rule_text = rule.get("rule_text", "").lower()
        
        # Extract key figures if available
        key_figures = section.get("key_figures", {})
        if key_figures:
            evidence_parts = [f"{k}: {v}" for k, v in key_figures.items()]
            return "; ".join(evidence_parts)
        
        # Extract first relevant sentence
        sentences = section_content.split('.')
        for sentence in sentences[:5]:  # Check first 5 sentences
            if any(word in sentence.lower() for word in rule_text.split()[:5]):
                return sentence.strip()[:200]
        
        return f"Section: {section.get('title', 'Unknown')}"
    
    def generate_mapping_report(self) -> Dict:
        """Generate comprehensive mapping report"""
        total_rules = len(self.mappings)
        mapped_rules = sum(1 for m in self.mappings.values() if len(m.mapped_sections) > 0)
        unmapped_rules = total_rules - mapped_rules
        
        # Calculate average mappings per rule
        total_mappings = sum(len(m.mapped_sections) for m in self.mappings.values())
        avg_mappings = total_mappings / total_rules if total_rules > 0 else 0
        
        report = {
            "summary": {
                "total_rules": total_rules,
                "mapped_rules": mapped_rules,
                "unmapped_rules": unmapped_rules,
                "total_mappings": total_mappings,
                "average_mappings_per_rule": round(avg_mappings, 2),
                "generated_at": datetime.now().isoformat()
            },
            "mappings": {rule_id: mapping.to_dict() for rule_id, mapping in self.mappings.items()},
            "unmapped_rules": [
                rule_id for rule_id, mapping in self.mappings.items() 
                if len(mapping.mapped_sections) == 0
            ]
        }
        
        return report
    
    def get_sections_for_rule(self, rule_id: str) -> List[str]:
        """Get all sections mapped to a specific rule"""
        mapping = self.mappings.get(rule_id)
        return mapping.mapped_sections if mapping else []
    
    def get_rules_for_section(self, section_id: str) -> List[str]:
        """Get all rules that apply to a specific section"""
        rules = []
        for rule_id, mapping in self.mappings.items():
            if section_id in mapping.mapped_sections:
                rules.append(rule_id)
        return rules


def test_rule_mapper():
    """Test rule-to-document mapping"""
    
    # Sample rules
    rules = [
        {
            "rule_id": "INDAS_001",
            "rule_text": "Balance Sheet should be presented with comparative figures",
            "framework": "IndAS",
            "category": "Balance Sheet"
        },
        {
            "rule_id": "INDAS_002",
            "rule_text": "Statement of Profit and Loss must include all required line items",
            "framework": "IndAS",
            "category": "Profit & Loss"
        }
    ]
    
    # Sample sections
    sections = [
        {
            "section_id": "balance_sheet_1",
            "section_type": "balance_sheet",
            "title": "Balance Sheet",
            "start_line": 10,
            "end_line": 50,
            "content": "Balance Sheet as at 31st March 2026. Total Assets: 1000 Crores",
            "key_figures": {"assets": "1000", "liabilities": "600"}
        },
        {
            "section_id": "pl_statement_1",
            "section_type": "pl_statement",
            "title": "Profit and Loss Statement",
            "start_line": 51,
            "end_line": 80,
            "content": "Statement of Profit and Loss for year ended 31st March 2026. Revenue: 500 Crores",
            "key_figures": {"revenue": "500", "profit": "80"}
        }
    ]
    
    mapper = RuleDocumentMapper()
    report = mapper.map_rules_to_document(rules, sections)
    
    print("\n" + "="*60)
    print("RULE-TO-DOCUMENT MAPPING REPORT")
    print("="*60)
    print(f"\nTotal Rules: {report['summary']['total_rules']}")
    print(f"Mapped Rules: {report['summary']['mapped_rules']}")
    print(f"Total Mappings: {report['summary']['total_mappings']}")
    print(f"Average Mappings per Rule: {report['summary']['average_mappings_per_rule']}")
    
    print("\n📋 Detailed Mappings:")
    for rule_id, mapping in report['mappings'].items():
        print(f"\n  {rule_id}: {mapping['rule_text']}")
        print(f"    Mapped to {len(mapping['mapped_sections'])} sections:")
        for section_id, score in mapping['relevance_scores'].items():
            print(f"      - {section_id} (relevance: {score:.2f})")
    
    return report


if __name__ == "__main__":
    test_rule_mapper()
