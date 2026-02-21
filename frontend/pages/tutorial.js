import Layout from '../components/Layout'

export default function Tutorial() {
  return (
    <Layout>
      <div className="space-y-12">
        {/* Header */}
        <div className="border-b-4 border-black pb-8">
          <div className="flex items-center gap-4 mb-6">
            <img 
              src="/yellowsense-logo.png" 
              alt="YellowSense" 
              className="w-16 h-16 border-2 border-black shadow-yellow"
            />
            <div>
              <h1 className="text-6xl font-black tracking-tighter">Tutorial</h1>
              <p className="text-base font-bold uppercase tracking-wider text-gray-600 mt-2">
                Complete NFRA Pipeline Guide
              </p>
            </div>
          </div>
        </div>

        {/* Overview */}
        <section className="card">
          <h2 className="text-4xl font-black mb-6 tracking-tight border-b-2 border-black pb-4">
            What This System Does
          </h2>
          <div className="space-y-4 text-base font-medium text-gray-700 leading-relaxed">
            <p>
              The <span className="yellow-highlight">NFRA Financial Compliance System</span> automatically analyzes financial documents 
              (annual reports, balance sheets) to extract data, validate compliance, and generate insights.
            </p>
            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <div className="border-2 border-black p-6 bg-gray-50">
                <h3 className="text-xl font-black mb-3">For Auditors</h3>
                <p className="text-sm">Quickly validate financial compliance without manual document review</p>
              </div>
              <div className="border-2 border-black p-6 bg-gray-50">
                <h3 className="text-xl font-black mb-3">For Regulators</h3>
                <p className="text-sm">Ensure companies follow IndAS, SEBI, RBI, and BRSR standards</p>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture */}
        <section className="card">
          <h2 className="text-4xl font-black mb-6 tracking-tight border-b-2 border-black pb-4">
            System Architecture
          </h2>
          <div className="border-4 border-black p-8 bg-white font-mono text-sm">
            <pre className="whitespace-pre">
{`┌─────────────────────────────────────────┐
│  USER (Web Browser)                     │
│  http://localhost:3000/dashboard        │
└──────────────┬──────────────────────────┘
               │ Upload PDF
               ↓
┌─────────────────────────────────────────┐
│  FRONTEND (React/Next.js)               │
│  • Upload interface                     │
│  • Progress tracking                    │
│  • Results display                      │
└──────────────┬──────────────────────────┘
               │ API Calls
               ↓
┌─────────────────────────────────────────┐
│  BACKEND (Node.js + Python)             │
│  • /api/process - Start job             │
│  • /api/process/status - Check progress │
│  • /api/process/result - Get results    │
└──────────────┬──────────────────────────┘
               │ Processes PDF
               ↓
┌─────────────────────────────────────────┐
│  EXTERNAL SERVICES (GCP VMs)            │
│  • OCR Service (Surya OCR v0.17.1)      │
│  • LLM Service (Qwen/Llama/Mistral)     │
└─────────────────────────────────────────┘`}
            </pre>
          </div>
        </section>

        {/* Pipeline Steps */}
        <section className="space-y-8">
          <h2 className="text-4xl font-black tracking-tight border-b-4 border-black pb-4">
            The 8-Step Pipeline
          </h2>

          {/* Step 1 */}
          <div className="card metric-card">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center flex-shrink-0 shadow-yellow">
                <span className="text-3xl font-black">1</span>
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-black mb-4">OCR (Text Extraction)</h3>
                <div className="space-y-4">
                  <p className="text-base font-medium text-gray-700">
                    <span className="font-black">What it does:</span> Converts PDF pages into images, sends to OCR service, 
                    extracts all text (even from scanned documents).
                  </p>
                  <div className="border-2 border-black p-4 bg-gray-50">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Technology</p>
                    <p className="font-mono text-sm font-bold">Surya OCR v0.17.1</p>
                    <p className="text-sm mt-2">SegFormer-based encoder + Transformer decoder for 99%+ accuracy</p>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="border-l-4 border-black pl-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Input</p>
                      <p className="font-mono text-sm">sample_report.pdf</p>
                    </div>
                    <div className="border-l-4 border-black pl-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Output</p>
                      <p className="font-mono text-sm">45,000 characters of text</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="card metric-card">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center flex-shrink-0 shadow-yellow">
                <span className="text-3xl font-black">2</span>
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-black mb-4">Document Segmentation</h3>
                <div className="space-y-4">
                  <p className="text-base font-medium text-gray-700">
                    <span className="font-black">What it does:</span> Identifies major sections (Executive Summary, 
                    Balance Sheet, Income Statement) and their boundaries.
                  </p>
                  <div className="border-2 border-black p-4 bg-gray-50">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Why It Matters</p>
                    <p className="text-sm">Helps focus on relevant sections for analysis and improves extraction accuracy</p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-3">
                    <div className="border-2 border-black p-3 text-center">
                      <p className="text-2xl font-black">10</p>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-1">Sections Found</p>
                    </div>
                    <div className="border-2 border-black p-3 text-center">
                      <p className="text-2xl font-black">5</p>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-1">Financial Statements</p>
                    </div>
                    <div className="border-2 border-black p-3 text-center">
                      <p className="text-2xl font-black">3</p>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-1">Narrative Sections</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="card metric-card">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center flex-shrink-0 shadow-yellow">
                <span className="text-3xl font-black">3</span>
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-black mb-4">Table Extraction</h3>
                <div className="space-y-4">
                  <p className="text-base font-medium text-gray-700">
                    <span className="font-black">What it does:</span> Finds financial tables, identifies rows/columns, 
                    extracts numerical data (Revenue, Profit, Assets).
                  </p>
                  <div className="border-2 border-black p-4 bg-gray-50">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Example Table</p>
                    <table className="w-full text-sm font-mono">
                      <thead className="border-b-2 border-black">
                        <tr>
                          <th className="text-left py-2 font-black">Segment</th>
                          <th className="text-right py-2 font-black">Revenue (Cr)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-black">
                          <td className="py-2">Advisory</td>
                          <td className="text-right">202.7</td>
                        </tr>
                        <tr>
                          <td className="py-2">Technology</td>
                          <td className="text-right">157.7</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="card metric-card">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center flex-shrink-0 shadow-yellow">
                <span className="text-3xl font-black">4</span>
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-black mb-4">LLM Extraction</h3>
                <div className="space-y-4">
                  <p className="text-base font-medium text-gray-700">
                    <span className="font-black">What it does:</span> Uses AI (Qwen 2.5 / Llama-3 / Mistral) to understand 
                    financial context and extract structured data intelligently.
                  </p>
                  <div className="border-2 border-black p-4 bg-gray-50">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">AI Models Used</p>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-black"></span>
                        <span><span className="font-black">Qwen 2.5 (14B):</span> High-precision field extraction</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-black"></span>
                        <span><span className="font-black">Llama-3-8B:</span> Complex summarization</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-black"></span>
                        <span><span className="font-black">Mistral-7B:</span> Narrative reasoning</span>
                      </li>
                    </ul>
                  </div>
                  <div className="border-l-8 border-black pl-4 bg-gray-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Extracted Data Example</p>
                    <pre className="font-mono text-xs">
{`{
  "revenue": {
    "value": 450.5,
    "currency": "INR",
    "unit": "Crore",
    "ytd_growth": "15%"
  },
  "net_profit": {
    "value": 78.45,
    "currency": "INR",
    "unit": "Crore"
  }
}`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 5 */}
          <div className="card metric-card">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center flex-shrink-0 shadow-yellow">
                <span className="text-3xl font-black">5</span>
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-black mb-4">Financial Analytics</h3>
                <div className="space-y-4">
                  <p className="text-base font-medium text-gray-700">
                    <span className="font-black">What it does:</span> Calculates financial ratios, analyzes trends, 
                    determines health score (0-100%).
                  </p>
                  <div className="border-4 border-black p-6 bg-white">
                    <p className="text-sm font-black uppercase tracking-wider mb-4">Key Metrics Calculated</p>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="border-2 border-black p-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Gross Margin</p>
                        <p className="font-mono text-sm mt-1">(Revenue - COGS) / Revenue</p>
                      </div>
                      <div className="border-2 border-black p-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Net Margin</p>
                        <p className="font-mono text-sm mt-1">Net Profit / Revenue</p>
                      </div>
                      <div className="border-2 border-black p-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-600">ROA</p>
                        <p className="font-mono text-sm mt-1">Net Profit / Total Assets</p>
                      </div>
                      <div className="border-2 border-black p-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-600">Current Ratio</p>
                        <p className="font-mono text-sm mt-1">Current Assets / Liabilities</p>
                      </div>
                    </div>
                  </div>
                  <div className="border-2 border-black p-4 bg-gray-50">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Health Score Formula</p>
                    <p className="font-mono text-sm">
                      (Profitability × 30%) + (Liquidity × 25%) + (Solvency × 25%) + (Efficiency × 20%)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 6 */}
          <div className="card metric-card">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center flex-shrink-0 shadow-yellow">
                <span className="text-3xl font-black">6</span>
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-black mb-4">Compliance Validation</h3>
                <div className="space-y-4">
                  <p className="text-base font-medium text-gray-700">
                    <span className="font-black">What it does:</span> Checks if company follows required financial regulations 
                    across 4 major frameworks.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="border-4 border-black p-4 bg-white">
                      <p className="text-lg font-black mb-2">IndAS</p>
                      <p className="text-sm">Indian Accounting Standards</p>
                      <p className="text-xs text-gray-600 mt-2">Revenue recognition, asset valuation, disclosure requirements</p>
                    </div>
                    <div className="border-4 border-black p-4 bg-white">
                      <p className="text-lg font-black mb-2">SEBI</p>
                      <p className="text-sm">Securities Exchange Board</p>
                      <p className="text-xs text-gray-600 mt-2">Listed company disclosures, corporate governance</p>
                    </div>
                    <div className="border-4 border-black p-4 bg-white">
                      <p className="text-lg font-black mb-2">RBI</p>
                      <p className="text-sm">Reserve Bank of India</p>
                      <p className="text-xs text-gray-600 mt-2">Financial institution norms, capital adequacy</p>
                    </div>
                    <div className="border-4 border-black p-4 bg-white">
                      <p className="text-lg font-black mb-2">BRSR</p>
                      <p className="text-sm">Business Responsibility</p>
                      <p className="text-xs text-gray-600 mt-2">ESG disclosures, sustainability reporting</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 7 */}
          <div className="card metric-card">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center flex-shrink-0 shadow-yellow">
                <span className="text-3xl font-black">7</span>
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-black mb-4">Result Compilation</h3>
                <div className="space-y-4">
                  <p className="text-base font-medium text-gray-700">
                    <span className="font-black">What it does:</span> Combines all results into a single JSON file with 
                    structured data ready for analysis.
                  </p>
                  <div className="border-2 border-black p-4 bg-gray-50">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Output File</p>
                    <p className="font-mono text-sm">phase4_&lt;jobId&gt;.json</p>
                    <p className="text-xs text-gray-600 mt-2">Saved to: data/output/results/</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 8 */}
          <div className="card metric-card">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-black text-white flex items-center justify-center flex-shrink-0 shadow-yellow">
                <span className="text-3xl font-black">8</span>
              </div>
              <div className="flex-1">
                <h3 className="text-3xl font-black mb-4">RAG Indexing</h3>
                <div className="space-y-4">
                  <p className="text-base font-medium text-gray-700">
                    <span className="font-black">What it does:</span> Indexes document for semantic search and Q&A capability 
                    using Retrieval Augmented Generation.
                  </p>
                  <div className="border-2 border-black p-4 bg-gray-50">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Capability</p>
                    <p className="text-sm">Ask natural language questions about the document and get AI-powered answers</p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-3">
                    <div className="border-2 border-black p-3 text-center">
                      <p className="text-2xl font-black">45</p>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-1">Documents Indexed</p>
                    </div>
                    <div className="border-2 border-black p-3 text-center">
                      <p className="text-2xl font-black">120</p>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-1">Chunks Created</p>
                    </div>
                    <div className="border-2 border-black p-3 text-center">
                      <p className="text-2xl font-black">✓</p>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-1">Ready for Q&A</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How to Use */}
        <section className="card border-4 border-black shadow-yellow-lg">
          <h2 className="text-4xl font-black mb-6 tracking-tight border-b-2 border-black pb-4">
            How to Use the System
          </h2>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center flex-shrink-0 font-black text-xl">
                1
              </div>
              <div>
                <p className="text-lg font-black mb-2">Start Frontend</p>
                <div className="border-2 border-black p-3 bg-gray-50 font-mono text-sm">
                  cd frontend && npm run dev
                </div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center flex-shrink-0 font-black text-xl">
                2
              </div>
              <div>
                <p className="text-lg font-black mb-2">Open Dashboard</p>
                <div className="border-2 border-black p-3 bg-gray-50 font-mono text-sm">
                  http://localhost:3000/dashboard
                </div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center flex-shrink-0 font-black text-xl">
                3
              </div>
              <div>
                <p className="text-lg font-black mb-2">Upload PDF</p>
                <p className="text-sm text-gray-700">Click "Choose File" and select a financial report PDF</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center flex-shrink-0 font-black text-xl">
                4
              </div>
              <div>
                <p className="text-lg font-black mb-2">View Results</p>
                <p className="text-sm text-gray-700">Wait 60-90 seconds, then click "View Detailed Results"</p>
              </div>
            </div>
          </div>
        </section>

        {/* YellowSense Footer */}
        <div className="border-4 border-black p-8 bg-white text-center shadow-yellow-lg">
          <div className="flex items-center justify-center gap-4 mb-4">
            <img 
              src="/yellowsense-logo.png" 
              alt="YellowSense Technologies" 
              className="w-16 h-16 border-2 border-black"
            />
            <div className="text-left">
              <div className="text-2xl font-black">
                <span className="yellow-highlight">Yellow</span>Sense Technologies
              </div>
              <div className="text-sm font-bold uppercase tracking-wider text-gray-600">
                AI-Powered Compliance Solutions
              </div>
            </div>
          </div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
            For more information, visit the Dashboard or API Reference
          </p>
        </div>
      </div>
    </Layout>
  )
}
