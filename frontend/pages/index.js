import Layout from '../components/Layout'
import Hero from '../components/Hero'

export default function Home() {
  return (
    <Layout>
      <Hero
        title="NFRA Financial Insights"
        subtitle="Advanced AI-powered document processing for financial compliance and regulatory analytics. Transform complex reports into actionable insights."
        ctaText="Open Dashboard"
      />

      <section className="container mx-auto grid md:grid-cols-3 gap-8 mb-16">
        <div className="card">
          <div className="w-16 h-16 bg-black flex items-center justify-center mb-6 shadow-yellow">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-2xl font-black mb-4 tracking-tight">Document Processing</h3>
          <p className="text-base font-medium text-gray-700 leading-relaxed">Upload financial documents and run the NFRA pipeline to extract key metrics and compliance data automatically.</p>
        </div>
        
        <div className="card">
          <div className="w-16 h-16 bg-black flex items-center justify-center mb-6 shadow-yellow">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-black mb-4 tracking-tight">Semantic Search</h3>
          <p className="text-base font-medium text-gray-700 leading-relaxed">Ask natural language questions about indexed reports with RAG-powered Q&A for instant insights.</p>
        </div>
        
        <div className="card">
          <div className="w-16 h-16 bg-black flex items-center justify-center mb-6 shadow-yellow">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-2xl font-black mb-4 tracking-tight">Export & Reports</h3>
          <p className="text-base font-medium text-gray-700 leading-relaxed">Download comprehensive analysis and compliance reports in JSON, PDF, or Excel formats.</p>
        </div>
      </section>

      <section className="border-4 border-black p-12 shadow-yellow-lg bg-white">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black mb-4 tracking-tight">Core Pipeline Capabilities</h2>
          <p className="text-lg font-medium text-gray-700">8-Step automated processing with AI-powered analysis</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {/* OCR Engine */}
          <div className="border-4 border-black p-6 bg-white hover:shadow-yellow transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-black flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black mb-2">OCR Engine</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Surya OCR v0.17.1</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-3">Vision-based text extraction with 99%+ accuracy on scanned documents</p>
            <div className="border-t-2 border-black pt-3 space-y-1">
              <p className="text-xs font-mono">• SegFormer encoder + Transformer decoder</p>
              <p className="text-xs font-mono">• Multi-column layout support</p>
              <p className="text-xs font-mono">• 90+ languages including Hindi/English</p>
            </div>
          </div>

          {/* Document Segmentation */}
          <div className="border-4 border-black p-6 bg-white hover:shadow-yellow transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-black flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black mb-2">Document Segmenter</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">AI-Powered Analysis</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-3">Automatically identifies and classifies document sections</p>
            <div className="border-t-2 border-black pt-3 space-y-1">
              <p className="text-xs font-mono">• Executive Summary detection</p>
              <p className="text-xs font-mono">• Financial statement identification</p>
              <p className="text-xs font-mono">• Section boundary recognition</p>
            </div>
          </div>

          {/* Table Extraction */}
          <div className="border-4 border-black p-6 bg-white hover:shadow-yellow transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-black flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black mb-2">Table Extractor</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Structured Data</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-3">Extracts financial tables with row/column structure preservation</p>
            <div className="border-t-2 border-black pt-3 space-y-1">
              <p className="text-xs font-mono">• Revenue, profit, asset tables</p>
              <p className="text-xs font-mono">• Multi-year comparison support</p>
              <p className="text-xs font-mono">• Nested table handling</p>
            </div>
          </div>

          {/* Compliance Engine */}
          <div className="border-4 border-black p-6 bg-white hover:shadow-yellow transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-black flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black mb-2">Compliance Engine</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">4 Frameworks</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-3">Validates against IndAS, SEBI, RBI, and BRSR regulations</p>
            <div className="border-t-2 border-black pt-3 space-y-1">
              <p className="text-xs font-mono">• Rule-based validation engine</p>
              <p className="text-xs font-mono">• Automated compliance scoring</p>
              <p className="text-xs font-mono">• Detailed finding reports</p>
            </div>
          </div>

          {/* Analytics Engine */}
          <div className="border-4 border-black p-6 bg-white hover:shadow-yellow transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-black flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black mb-2">Analytics Engine</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Financial Ratios</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-3">Calculates 20+ financial metrics and health scores</p>
            <div className="border-t-2 border-black pt-3 space-y-1">
              <p className="text-xs font-mono">• Profitability, liquidity, solvency</p>
              <p className="text-xs font-mono">• ROA, ROE, current ratio analysis</p>
              <p className="text-xs font-mono">• Automated health scoring (0-100%)</p>
            </div>
          </div>

          {/* LLM Extraction */}
          <div className="border-4 border-black p-6 bg-white hover:shadow-yellow transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-black flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black mb-2">LLM Extraction</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Multi-Model AI</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-3">Intelligent data extraction using Qwen 2.5, Llama-3, Mistral</p>
            <div className="border-t-2 border-black pt-3 space-y-1">
              <p className="text-xs font-mono">• Context-aware field extraction</p>
              <p className="text-xs font-mono">• 4-bit quantized models (GGUF)</p>
              <p className="text-xs font-mono">• Structured JSON output</p>
            </div>
          </div>

          {/* RAG Engine */}
          <div className="border-4 border-black p-6 bg-white hover:shadow-yellow transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-black flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black mb-2">RAG Q&A Engine</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Semantic Search</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-3">Ask natural language questions about indexed documents</p>
            <div className="border-t-2 border-black pt-3 space-y-1">
              <p className="text-xs font-mono">• Vector-based document indexing</p>
              <p className="text-xs font-mono">• Context-aware answer generation</p>
              <p className="text-xs font-mono">• Source citation tracking</p>
            </div>
          </div>

          {/* Processing Speed */}
          <div className="border-4 border-black p-6 bg-white hover:shadow-yellow transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 bg-black flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black mb-2">Processing Speed</h3>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Optimized Pipeline</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-3">Fast processing with GPU acceleration and batch optimization</p>
            <div className="border-t-2 border-black pt-3 space-y-1">
              <p className="text-xs font-mono">• ~2.4s per page (OCR)</p>
              <p className="text-xs font-mono">• 60-90s total pipeline time</p>
              <p className="text-xs font-mono">• Concurrent job processing</p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
