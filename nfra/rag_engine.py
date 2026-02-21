"""
RAG Engine: Retrieval Augmented Generation for Financial Document Q&A
Phase 4 Component - Vector embeddings, semantic search, document indexing
"""

import json
import os
import sys
import hashlib
from datetime import datetime
from typing import List, Dict, Tuple, Optional
from dataclasses import dataclass, asdict
import numpy as np


@dataclass
class Document:
    """Represents an indexed document"""
    id: str
    source: str
    text: str
    section: str
    embeddings: List[float]
    metadata: Dict


@dataclass
class SearchResult:
    """Represents a search result"""
    document_id: str
    text: str
    source: str
    section: str
    similarity_score: float
    metadata: Dict


class SimpleEmbedder:
    """Simple embedding generator using TF-IDF-like approach"""
    
    def __init__(self):
        self.vocab = {}
        self.idf = {}
        self.embedding_dim = 256
    
    def _tokenize(self, text: str) -> List[str]:
        """Simple tokenization"""
        return text.lower().split()
    
    def _build_vocab(self, texts: List[str]):
        """Build vocabulary and IDF scores"""
        vocab = {}
        doc_freq = {}
        N = len(texts)
        
        for text in texts:
            tokens = self._tokenize(text)
            seen = set()
            for token in tokens:
                if token not in vocab:
                    vocab[token] = len(vocab)
                if token not in seen:
                    doc_freq[token] = doc_freq.get(token, 0) + 1
                    seen.add(token)
        
        # Calculate IDF
        for token, count in doc_freq.items():
            self.idf[token] = np.log(N / count) if count > 0 else 0
        
        self.vocab = vocab
    
    def embed(self, text: str) -> List[float]:
        """Generate embedding for text"""
        if not self.vocab:
            # Fallback: create random consistent embedding
            embedding = np.zeros(self.embedding_dim)
        else:
            tokens = self._tokenize(text)
            embedding = np.zeros(len(self.vocab))
            
            for token in tokens:
                if token in self.vocab:
                    token_id = self.vocab[token]
                    embedding[token_id] += self.idf.get(token, 0.1)
            
            # Pad or trim to embedding_dim
            if len(embedding) < self.embedding_dim:
                embedding = np.pad(embedding, (0, self.embedding_dim - len(embedding)))
            else:
                embedding = embedding[:self.embedding_dim]
        
        # Normalize
        norm = np.linalg.norm(embedding)
        if norm > 0:
            embedding = embedding / norm
        
        return embedding.tolist()


class RAGEngine:
    """Retrieval Augmented Generation Engine"""
    
    def __init__(self, index_path: str = "nfra/rag_index.json"):
        """Initialize RAG Engine"""
        self.index_path = index_path
        self.documents: Dict[str, Document] = {}
        self.embedder = SimpleEmbedder()
        self.load_index()
    
    def _generate_doc_id(self, source: str, section: str) -> str:
        """Generate unique document ID"""
        content = f"{source}:{section}"
        return hashlib.md5(content.encode()).hexdigest()[:12]
    
    def add_document(self, source: str, text: str, section: str = "general", 
                     metadata: Dict = None) -> str:
        """Add document to index"""
        if not text or len(text.strip()) < 10:
            return None
        
        doc_id = self._generate_doc_id(source, section)
        embedding = self.embedder.embed(text)
        
        doc = Document(
            id=doc_id,
            source=source,
            text=text[:1000],  # Store first 1000 chars
            section=section,
            embeddings=embedding,
            metadata=metadata or {}
        )
        
        self.documents[doc_id] = doc
        return doc_id
    
    def index_financial_document(self, document_data: Dict) -> int:
        """Index entire financial document from extraction result"""
        source = document_data.get("filename", "unknown")
        count = 0
        
        # Index key metrics
        metrics = document_data.get("extraction", {}).get("result", "{}")
        if metrics:
            try:
                metrics_json = json.loads(metrics) if isinstance(metrics, str) else metrics
                metrics_text = json.dumps(metrics_json, indent=2)
                if self.add_document(source, metrics_text, "financial_metrics", 
                                    {"type": "key_metrics"}):
                    count += 1
            except:
                pass
        
        # Index OCR text
        ocr_text = document_data.get("ocr", {}).get("text", "")
        if ocr_text:
            # Split OCR into chunks
            chunks = [ocr_text[i:i+500] for i in range(0, len(ocr_text), 500)]
            for i, chunk in enumerate(chunks):
                if self.add_document(source, chunk, f"ocr_chunk_{i}", 
                                    {"type": "ocr", "chunk": i}):
                    count += 1
        
        # Index segments
        segments = document_data.get("segmentation", {}).get("sections_found", [])
        for seg in segments:
            seg_text = f"Section: {seg.get('type')} - {seg.get('title')}"
            if self.add_document(source, seg_text, seg.get("type"), 
                                {"type": "section", "confidence": seg.get("confidence")}):
                count += 1
        
        # Index analytics
        analytics = document_data.get("analytics", {})
        if analytics:
            metrics_text = f"Analytics Health Score: {analytics.get('summary', {}).get('financial_health_score')}%"
            if self.add_document(source, metrics_text, "analytics", 
                                {"type": "analytics"}):
                count += 1
        
        # Index compliance
        compliance = document_data.get("compliance", {})
        if compliance:
            comp_text = f"Compliance: {compliance.get('summary', {}).get('compliance_score')}% compliant"
            if self.add_document(source, comp_text, "compliance", 
                                {"type": "compliance"}):
                count += 1
        
        return count
    
    def search(self, query: str, top_k: int = 5) -> List[SearchResult]:
        """Search for relevant documents"""
        if not self.documents:
            return []
        
        # Embed query
        query_embedding = np.array(self.embedder.embed(query))
        
        # Calculate similarity with all documents
        results = []
        for doc_id, doc in self.documents.items():
            doc_embedding = np.array(doc.embeddings)
            
            # Cosine similarity
            similarity = np.dot(query_embedding, doc_embedding)
            
            # Keyword matching bonus
            query_tokens = set(query.lower().split())
            doc_tokens = set(doc.text.lower().split())
            keyword_score = len(query_tokens & doc_tokens) / len(query_tokens) if query_tokens else 0
            
            final_score = 0.7 * similarity + 0.3 * keyword_score
            
            if final_score > 0:
                results.append(SearchResult(
                    document_id=doc_id,
                    text=doc.text,
                    source=doc.source,
                    section=doc.section,
                    similarity_score=float(final_score),
                    metadata=doc.metadata
                ))
        
        # Sort by score and return top_k
        results.sort(key=lambda x: x.similarity_score, reverse=True)
        return results[:top_k]
    
    def save_index(self):
        """Save index to disk"""
        index_data = {
            "timestamp": datetime.now().isoformat(),
            "document_count": len(self.documents),
            "documents": []
        }
        
        for doc_id, doc in self.documents.items():
            index_data["documents"].append({
                "id": doc.id,
                "source": doc.source,
                "text": doc.text,
                "section": doc.section,
                "metadata": doc.metadata
            })
        
        os.makedirs(os.path.dirname(self.index_path), exist_ok=True)
        with open(self.index_path, "w") as f:
            json.dump(index_data, f, indent=2)
    
    def load_index(self):
        """Load index from disk"""
        if not os.path.exists(self.index_path):
            return
        
        try:
            with open(self.index_path, "r") as f:
                index_data = json.load(f)
            
            # Re-build embeddings
            texts = [doc["text"] for doc in index_data.get("documents", [])]
            if texts:
                self.embedder._build_vocab(texts)
            
            for doc_data in index_data.get("documents", []):
                embedding = self.embedder.embed(doc_data["text"])
                doc = Document(
                    id=doc_data["id"],
                    source=doc_data["source"],
                    text=doc_data["text"],
                    section=doc_data["section"],
                    embeddings=embedding,
                    metadata=doc_data["metadata"]
                )
                self.documents[doc_data["id"]] = doc
        except Exception as e:
            print(f"Error loading index: {e}")
    
    def get_context(self, query: str, max_chars: int = 2000) -> str:
        """Get context for RAG based on query"""
        results = self.search(query, top_k=5)
        
        context = "RELEVANT DOCUMENTS:\n"
        total_chars = 0
        
        for i, result in enumerate(results, 1):
            section_info = f"\n[{i}] Source: {result.source} | Section: {result.section} | Confidence: {result.similarity_score:.2%}\n"
            text_info = f"{result.text[:300]}...\n"
            
            combined = section_info + text_info
            if total_chars + len(combined) <= max_chars:
                context += combined
                total_chars += len(combined)
            else:
                break
        
        return context if context != "RELEVANT DOCUMENTS:\n" else "No relevant documents found."


if __name__ == "__main__":
    # Test RAG Engine
    print("=" * 80)
    print("RAG ENGINE TEST")
    print("=" * 80)
    
    rag = RAGEngine()
    
    # Load test data
    if os.path.exists("phase3_test.json"):
        with open("phase3_test.json", "r") as f:
            test_data = json.load(f)
        
        count = rag.index_financial_document(test_data)
        rag.save_index()
        print(f"\n✓ Indexed financial document")
        print(f"  Documents added: {count}")
        print(f"  Total in index: {len(rag.documents)}")
        
        # Test queries
        test_queries = [
            "What is the company's financial health?",
            "What are the total assets?",
            "What compliance issues exist?",
            "How is the profit margin?",
            "What is the audit opinion?"
        ]
        
        print(f"\n{'TEST QUERIES':=^80}")
        for query in test_queries:
            print(f"\nQuery: {query}")
            context = rag.get_context(query, max_chars=500)
            print(context[:400] + "..." if len(context) > 400 else context)
    else:
        print("Error: phase3_test.json not found")
