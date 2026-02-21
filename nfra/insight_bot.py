"""
Insight Bot: RAG-powered Q&A for Financial Documents
Phase 4 Component - Uses LLM service for answer generation
"""

import json
import os
import subprocess
import re
import sys
from datetime import datetime
from typing import Dict, List, Optional
from dataclasses import dataclass

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rag_engine import RAGEngine


@dataclass
class InsightResponse:
    """Response from insight bot"""
    query: str
    answer: str
    confidence: float
    sources: List[str]
    sections: List[str]
    timestamp: str


class InsightBot:
    """RAG-powered insight bot for financial Q&A"""
    
    def __init__(self, llm_service_url: str = "http://34.180.45.142:8000", 
                 rag_index_path: str = "nfra/rag_index.json"):
        """Initialize Insight Bot"""
        self.llm_url = llm_service_url
        self.rag_engine = RAGEngine(rag_index_path)
        self.chat_history: List[Dict] = []
    
    def _call_llm(self, prompt: str) -> str:
        """Call LLM service for answer generation"""
        payload = {
            "messages": [
                {"role": "system", "content": "You are a financial analyst assistant. Provide concise, accurate answers based on the provided context."},
                {"role": "user", "content": prompt}
            ],
            "max_tokens": 512,
            "temperature": 0.7
        }
        
        try:
            # Use curl to call LLM service
            response = subprocess.run(
                ["curl", "-s", "-X", "POST", f"{self.llm_url}/v1/chat/completions",
                 "-H", "Content-Type: application/json",
                 "-d", json.dumps(payload)],
                capture_output=True,
                text=True,
                timeout=30
            )
            
            if response.returncode == 0:
                result = json.loads(response.stdout)
                if "choices" in result and len(result["choices"]) > 0:
                    return result["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"LLM Service Error: {e}")
        
        return None
    
    def _generate_answer_fallback(self, query: str, context: str) -> str:
        """Generate answer using simple heuristics when LLM unavailable"""
        # Extract key information from context
        answer_parts = []
        
        # Health score
        if "health score" in context.lower():
            match = re.search(r"(\d+(?:\.\d+)?)\s*%", context)
            if match:
                answer_parts.append(f"The financial health score is {match.group(1)}%.")
        
        # Assets
        if "total assets" in context.lower() or "assets" in query.lower():
            match = re.search(r"Assets?\s*[\:\-]?\s*[\₹$]?\s*([\d\.]+)\s*(?:Cr|Lac|K)?", context, re.I)
            if match:
                answer_parts.append(f"Total assets: ₹{match.group(1)} Cr")
        
        # Profit/Revenue
        if "profit" in query.lower() or "revenue" in query.lower():
            matches = re.findall(r"(Revenue|Profit|Earnings)\s*[\:\-]?\s*[\₹$]?\s*([\d\.]+)", context, re.I)
            for label, value in matches[:2]:
                answer_parts.append(f"{label}: ₹{value} Cr")
        
        # Compliance
        if "compliance" in query.lower() or "compliant" in context.lower():
            match = re.search(r"(\d+(?:\.\d+)?)\s*%\s*compliant", context, re.I)
            if match:
                answer_parts.append(f"Compliance score: {match.group(1)}%")
        
        # Confidence/Opinion
        if "audit" in query.lower() or "opinion" in query.lower():
            if "unqualified" in context.lower():
                answer_parts.append("Audit opinion: Unqualified (favorable)")
        
        if not answer_parts:
            answer_parts.append("Based on the available data: " + context[:200])
        
        return " ".join(answer_parts)
    
    def answer_query(self, query: str, use_rag: bool = True, use_llm: bool = True) -> InsightResponse:
        """Answer a query using RAG and optionally LLM"""
        
        # Step 1: Retrieve relevant documents
        if use_rag:
            context = self.rag_engine.get_context(query, max_chars=2000)
            search_results = self.rag_engine.search(query, top_k=5)
            sources = list(set([r.source for r in search_results]))
            sections = list(set([r.section for r in search_results]))
            avg_confidence = sum([r.similarity_score for r in search_results]) / len(search_results) if search_results else 0
        else:
            context = ""
            sources = []
            sections = []
            avg_confidence = 0
        
        # Step 2: Generate answer
        if use_llm and context and context != "No relevant documents found.":
            # Create prompt with context
            prompt = f"""Based on the following financial document context, answer the question concisely (2-3 sentences):

CONTEXT:
{context}

QUESTION: {query}

ANSWER:"""
            
            answer = self._call_llm(prompt)
            if not answer:
                answer = self._generate_answer_fallback(query, context)
            confidence = min(0.95, max(0.5, avg_confidence))
        else:
            # Fallback to heuristic answer
            answer = self._generate_answer_fallback(query, context) if context else "The query could not be answered with available data."
            confidence = avg_confidence
        
        # Store in history
        response = InsightResponse(
            query=query,
            answer=answer,
            confidence=confidence,
            sources=sources,
            sections=sections,
            timestamp=datetime.now().isoformat()
        )
        
        self.chat_history.append({
            "query": query,
            "answer": answer,
            "confidence": confidence
        })
        
        return response
    
    def process_multiple_queries(self, queries: List[str]) -> List[InsightResponse]:
        """Process multiple queries"""
        responses = []
        for query in queries:
            response = self.answer_query(query)
            responses.append(response)
        return responses
    
    def export_chat_history(self, output_file: str = "chat_history.json"):
        """Export chat history to file"""
        history_data = {
            "timestamp": datetime.now().isoformat(),
            "total_queries": len(self.chat_history),
            "conversations": self.chat_history
        }
        
        with open(output_file, "w") as f:
            json.dump(history_data, f, indent=2)
        
        return output_file
    
    def get_summary(self) -> Dict:
        """Get bot summary"""
        if not self.chat_history:
            return {
                "status": "No queries processed yet",
                "total_queries": 0,
                "avg_confidence": 0
            }
        
        avg_confidence = sum([q["confidence"] for q in self.chat_history]) / len(self.chat_history)
        return {
            "total_queries": len(self.chat_history),
            "avg_confidence": round(avg_confidence, 4),
            "sources_found": len(set([doc.source for doc in self.rag_engine.documents.values()])),
            "documents_indexed": len(self.rag_engine.documents)
        }


if __name__ == "__main__":
    print("=" * 80)
    print("INSIGHT BOT TEST")
    print("=" * 80)
    
    bot = InsightBot()
    
    # Check if index exists
    if not os.path.exists("nfra/rag_index.json"):
        print("\nError: RAG index not found. Run: python nfra/rag_engine.py")
    else:
        print(f"\n✓ RAG Index loaded")
        print(f"  Documents indexed: {len(bot.rag_engine.documents)}")
        
        # Test queries
        test_queries = [
            "What is TechCorp's financial health score?",
            "What are the total assets?",
            "Is the company compliant with regulations?",
            "What is the net profit margin?",
            "Who is the auditor?"
        ]
        
        print(f"\n{'PROCESSING QUERIES':=^80}")
        
        for i, query in enumerate(test_queries, 1):
            print(f"\n[{i}] Query: {query}")
            response = bot.answer_query(query)
            print(f"    Answer: {response.answer[:150]}...")
            print(f"    Confidence: {response.confidence:.2%}")
            if response.sources:
                print(f"    Sources: {', '.join(response.sources)}")
        
        # Export conversation
        print(f"\n{'SUMMARY':=^80}")
        summary = bot.get_summary()
        for key, value in summary.items():
            print(f"{key}: {value}")
