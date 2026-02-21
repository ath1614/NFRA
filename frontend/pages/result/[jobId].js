import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'

export default function ResultPage() {
  const router = useRouter()
  const { jobId } = router.query
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('report')
  const [expanded, setExpanded] = useState({
    extraction: true,
    analytics: true,
    compliance: true,
    rag: false
  })
  const [ragQuery, setRagQuery] = useState('')
  const [ragAnswer, setRagAnswer] = useState(null)
  const [ragLoading, setRagLoading] = useState(false)
  const [ragHistory, setRagHistory] = useState([])

  useEffect(() => {
    if (!jobId) return
    async function fetchResult() {
      setLoading(true)
      try {
        const r = await fetch(`/api/process/result?jobId=${jobId}`)
        if (r.status === 200) {
          const j = await r.json()
          setData(j)
        } else {
          const err = await r.json()
          console.error('Result fetch error:', err)
          setData(null)
        }
      } catch (e) {
        console.error('Result fetch exception:', e)
        setData(null)
      }
      setLoading(false)
    }
    fetchResult()
  }, [jobId])

  const toggleSection = (section) => {
    setExpanded(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const downloadJSON = () => {
    const jsonStr = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pipeline_result_${jobId}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getExtractionData = () => {
    if (!data?.extraction) return null
    try {
      const result = typeof data.extraction.result === 'string' 
        ? JSON.parse(data.extraction.result) 
        : data.extraction.result
      return result
    } catch {
      return data.extraction
    }
  }

  const getFinancialMetrics = () => {
    const extracted = getExtractionData()
    if (!extracted) return null
    return extracted.key_financial_metrics || {}
  }

  const isExcelFile = () => {
    return data?.document?.format === 'Excel/CSV'
  }

  const getCompanyInfo = () => {
    const extracted = getExtractionData()
    if (!extracted) return {}
    return {
      company_name: extracted.company_name || 'N/A',
      fiscal_year: extracted.fiscal_year || 'N/A',
      document_type: extracted.document_type || data?.document?.type || 'N/A'
    }
  }

  const handleRagQuery = async (e) => {
    e.preventDefault()
    if (!ragQuery.trim()) return
    setRagLoading(true)
    try {
      const res = await fetch('/api/rag/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: ragQuery })
      })
      const data = await res.json()
      setRagAnswer(data)
      setRagHistory(prev => [{ query: ragQuery, answer: data.answer, confidence: data.confidence }, ...prev].slice(0, 5))
    } catch (error) {
      setRagAnswer({ error: 'Failed to get answer' })
    }
    setRagLoading(false)
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b-4 border-black pb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-5xl font-black tracking-tighter">Pipeline Results</h2>
              <p className="text-sm font-bold uppercase tracking-wider text-gray-600 mt-2">Job ID: {jobId}</p>
            </div>
            <div className="flex items-center gap-3">
              <img 
                src="/yellowsense-logo.png" 
                alt="YellowSense" 
                className="w-12 h-12 border-2 border-black"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={downloadJSON} className="btn-secondary">
              Download JSON
            </button>
          </div>
        </div>

        {loading && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center font-bold uppercase tracking-wider">Loading results...</div>
            </CardContent>
          </Card>
        )}

        {!loading && !data && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="text-xl font-bold uppercase tracking-wider">Result not available</div>
                <div className="text-sm text-gray-600">Job ID: {jobId}</div>
                <div className="text-sm text-gray-600">The processing may have failed or the result file is missing.</div>
                <button onClick={() => router.push('/dashboard')} className="btn-secondary mt-4">
                  Back to Dashboard
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        {data && (
          <>
            {/* View Mode Toggle */}
            <div className="flex gap-3">
              <button
                onClick={() => setViewMode('report')}
                className={viewMode === 'report' ? 'btn-cta' : 'btn-secondary'}
              >
                Formatted Report
              </button>
              <button
                onClick={() => setViewMode('json')}
                className={viewMode === 'json' ? 'btn-cta' : 'btn-secondary'}
              >
                Raw JSON
              </button>
            </div>

            {viewMode === 'report' ? (
              <>
                {/* Key Metrics Summary */}
                <div className="grid md:grid-cols-5 gap-6">
                  <Card className="metric-card">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-600">Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-black">
                        {getFinancialMetrics()?.revenue ? `₹${getFinancialMetrics().revenue} Cr` : '—'}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="metric-card">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-600">Net Profit</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-black">
                        {getFinancialMetrics()?.profit ? `₹${getFinancialMetrics().profit} Cr` : '—'}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="metric-card">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-600">Total Assets</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-black">
                        {getFinancialMetrics()?.assets ? `₹${getFinancialMetrics().assets} Cr` : '—'}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="metric-card">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-600">Health Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-black">{data.analytics?.summary?.financial_health_score ? `${data.analytics.summary.financial_health_score}%` : '—'}</div>
                    </CardContent>
                  </Card>
                  <Card className="metric-card">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-600">Compliance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-black">{data.compliance?.summary?.compliance_score ? `${data.compliance.summary.compliance_score}%` : '—'}</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Hyperlinks & Embedded Data */}
                {data.hyperlinks && data.hyperlinks.summary && (
                  <Card className="metric-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-2xl font-black tracking-tight">Hyperlinks & Embedded Data</CardTitle>
                        <Badge className="badge-brutal status-completed">Extracted</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-4 gap-4">
                        <div className="border-2 border-black p-4 bg-white">
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Hyperlinks</p>
                          <p className="text-3xl font-black">{data.hyperlinks.summary.total_hyperlinks}</p>
                        </div>
                        <div className="border-2 border-black p-4 bg-white">
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Cross-refs</p>
                          <p className="text-3xl font-black">{data.hyperlinks.summary.total_cross_references}</p>
                        </div>
                        <div className="border-2 border-black p-4 bg-white">
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Embedded Files</p>
                          <p className="text-3xl font-black">{data.hyperlinks.summary.total_embedded_files}</p>
                        </div>
                        <div className="border-2 border-black p-4 bg-white">
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Text URLs</p>
                          <p className="text-3xl font-black">{data.hyperlinks.summary.total_text_urls}</p>
                        </div>
                      </div>
                      {data.hyperlinks.hyperlinks && data.hyperlinks.hyperlinks.length > 0 && (
                        <div>
                          <h4 className="text-sm font-bold uppercase tracking-wider mb-3">Found Hyperlinks</h4>
                          <div className="space-y-2">
                            {data.hyperlinks.hyperlinks.slice(0, 5).map((link, idx) => (
                              <div key={idx} className="border-2 border-black p-3 bg-gray-50">
                                <p className="text-xs font-bold text-gray-600">Page {link.page}</p>
                                <p className="text-sm font-mono break-all">{link.uri}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Company Information */}
                <Card className="metric-card">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-2xl font-black tracking-tight">Company Information</CardTitle>
                      <Badge className="badge-brutal status-completed">Extracted</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="border-2 border-black p-4 bg-white">
                        <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Company Name</p>
                        <p className="text-base font-bold">{getCompanyInfo().company_name}</p>
                      </div>
                      <div className="border-2 border-black p-4 bg-white">
                        <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Fiscal Year</p>
                        <p className="text-base font-bold">{getCompanyInfo().fiscal_year}</p>
                      </div>
                      <div className="border-2 border-black p-4 bg-white">
                        <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Document Type</p>
                        <p className="text-base font-bold">{getCompanyInfo().document_type}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Excel Data Tables - Only for Excel/CSV files */}
                {isExcelFile() && data.excel_data && data.excel_data.extraction && data.excel_data.extraction.tables && (
                  <Card className="metric-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-2xl font-black tracking-tight">Excel Data Sheets</CardTitle>
                        <Badge className="badge-brutal status-completed">{data.excel_data.summary.total_sheets} Sheets</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {data.excel_data.extraction.tables.map((table, idx) => (
                        <div key={idx} className="border-4 border-black p-6 bg-gray-50">
                          <h4 className="text-lg font-black mb-4">{table.sheet_name}</h4>
                          <div className="mb-3 text-sm font-bold text-gray-600">
                            {table.rows} rows × {table.columns} columns
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full border-2 border-black">
                              <thead className="bg-black text-white">
                                <tr>
                                  {table.headers.map((header, hIdx) => (
                                    <th key={hIdx} className="border border-black px-3 py-2 text-left text-xs font-bold uppercase">
                                      {header}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="bg-white">
                                {table.data.slice(0, 5).map((row, rIdx) => (
                                  <tr key={rIdx} className="border-t-2 border-black">
                                    {table.headers.map((header, cIdx) => (
                                      <td key={cIdx} className="border border-gray-300 px-3 py-2 text-sm font-mono">
                                        {row[header] !== null && row[header] !== undefined ? String(row[header]) : '—'}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            {table.data.length > 5 && (
                              <p className="text-xs font-bold text-gray-600 mt-2">Showing 5 of {table.data.length} rows</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* Analytics Report */}
                {data.analytics && (
                  <Card className="metric-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-2xl font-black tracking-tight">Financial Analytics</CardTitle>
                        <Badge className="badge-brutal status-completed">Analysis</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {data.analytics.summary && (
                        <div>
                          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Summary</h4>
                          <div className="grid md:grid-cols-2 gap-4">
                            {Object.entries(data.analytics.summary).map(([key, value]) => (
                              <div key={key} className="border-2 border-black p-4 bg-white">
                                <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">{key}</p>
                                <p className="text-lg font-black">
                                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {data.analytics.metrics && (
                        <div>
                          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Detailed Metrics</h4>
                          <div className="space-y-4">
                            {Array.isArray(data.analytics.metrics) ? (
                              data.analytics.metrics.map((metric, idx) => (
                                <div key={idx} className="border-4 border-black p-6 bg-white">
                                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                      <p className="text-xs font-bold uppercase tracking-widest text-gray-600">Metric</p>
                                      <p className="text-base font-black mt-1">{metric.name}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-bold uppercase tracking-widest text-gray-600">Value</p>
                                      <p className="text-base font-black mt-1">{metric.value} {metric.unit}</p>
                                    </div>
                                    {metric.benchmark && (
                                      <div>
                                        <p className="text-xs font-bold uppercase tracking-widest text-gray-600">Benchmark</p>
                                        <p className="text-base font-black mt-1">{metric.benchmark}</p>
                                      </div>
                                    )}
                                    <div>
                                      <p className="text-xs font-bold uppercase tracking-widest text-gray-600">Status</p>
                                      <p className="text-base font-black mt-1">
                                        {metric.is_healthy ? '✓ Healthy' : '✗ Unhealthy'}
                                      </p>
                                    </div>
                                  </div>
                                  <p className="text-sm font-medium text-gray-700 border-t-2 border-black pt-4">{metric.interpretation}</p>
                                </div>
                              ))
                            ) : (
                              <div className="border-2 border-black p-4 bg-gray-50">
                                <pre className="font-mono text-xs">{JSON.stringify(data.analytics.metrics, null, 2)}</pre>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Compliance Report */}
                {data.compliance && (
                  <Card className="metric-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-2xl font-black tracking-tight">Compliance Findings</CardTitle>
                        <Badge className="badge-brutal status-completed">Validation</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {data.compliance.summary && (
                        <div>
                          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Overall Assessment</h4>
                          <div className="grid md:grid-cols-2 gap-4">
                            {Object.entries(data.compliance.summary).map(([key, value]) => (
                              <div key={key} className="border-2 border-black p-4 bg-white">
                                <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">{key}</p>
                                <p className="text-lg font-black">
                                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Explainable Findings */}
                      {data.compliance.findings && data.compliance.findings.length > 0 && (
                        <div>
                          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Detailed Findings with Explanations</h4>
                          <div className="space-y-4">
                            {data.compliance.findings.map((finding, idx) => (
                              <div key={idx} className="border-4 border-black p-6 bg-white">
                                <div className="flex items-start justify-between mb-4">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                      <Badge className={`badge-brutal ${
                                        finding.status === 'compliant' ? 'bg-green-500' :
                                        finding.status === 'non-compliant' ? 'bg-red-500' :
                                        'bg-yellow-500'
                                      } text-white`}>
                                        {finding.status}
                                      </Badge>
                                      <span className="text-xs font-bold text-gray-600">{finding.rule_id}</span>
                                      {finding.confidence && (
                                        <span className="text-xs font-bold text-gray-600">Confidence: {(finding.confidence * 100).toFixed(0)}%</span>
                                      )}
                                    </div>
                                    <h5 className="text-base font-black mb-2">{finding.rule_text}</h5>
                                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">Framework: {finding.framework}</p>
                                  </div>
                                </div>
                                
                                {/* Explanation */}
                                {finding.explanation && (
                                  <div className="mb-4 p-4 bg-blue-50 border-2 border-blue-500">
                                    <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-2">📝 Explanation</p>
                                    <p className="text-sm font-medium text-gray-800">{finding.explanation}</p>
                                  </div>
                                )}
                                
                                {/* Evidence */}
                                <div className="mb-4 p-4 bg-gray-50 border-2 border-black">
                                  <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">🔍 Evidence</p>
                                  <p className="text-sm font-mono">{finding.evidence}</p>
                                </div>
                                
                                {/* Mapped Sections */}
                                {finding.mapped_sections && finding.mapped_sections.length > 0 && (
                                  <div className="mb-4">
                                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">📄 Mapped Sections</p>
                                    <div className="flex flex-wrap gap-2">
                                      {finding.mapped_sections.map((section, sIdx) => (
                                        <span key={sIdx} className="px-3 py-1 bg-purple-100 border-2 border-purple-500 text-xs font-bold">
                                          {section}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                
                                {/* Source References */}
                                {finding.source_references && finding.source_references.length > 0 && (
                                  <div className="mb-4">
                                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">🔗 Source References</p>
                                    <div className="space-y-2">
                                      {finding.source_references.map((ref, rIdx) => (
                                        <div key={rIdx} className="p-2 bg-gray-100 border border-gray-300 text-xs font-mono">
                                          {ref.section}: {ref.field} = {ref.value}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                
                                {/* Recommendation */}
                                {finding.recommendation && (
                                  <div className="p-4 bg-yellow-50 border-2 border-yellow-500">
                                    <p className="text-xs font-bold uppercase tracking-wider text-yellow-700 mb-2">💡 Recommendation</p>
                                    <p className="text-sm font-medium text-gray-800">{finding.recommendation}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Rule Mapping Summary */}
                      {data.compliance.rule_mapping && data.compliance.rule_mapping.summary && (
                        <div>
                          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Rule-to-Document Mapping</h4>
                          <div className="grid md:grid-cols-4 gap-4">
                            <div className="border-2 border-black p-4 bg-white">
                              <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Total Rules</p>
                              <p className="text-3xl font-black">{data.compliance.rule_mapping.summary.total_rules}</p>
                            </div>
                            <div className="border-2 border-black p-4 bg-white">
                              <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Mapped Rules</p>
                              <p className="text-3xl font-black">{data.compliance.rule_mapping.summary.mapped_rules}</p>
                            </div>
                            <div className="border-2 border-black p-4 bg-white">
                              <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Total Mappings</p>
                              <p className="text-3xl font-black">{data.compliance.rule_mapping.summary.total_mappings}</p>
                            </div>
                            <div className="border-2 border-black p-4 bg-white">
                              <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Avg per Rule</p>
                              <p className="text-3xl font-black">{data.compliance.rule_mapping.summary.average_mappings_per_rule}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* RAG Q&A */}
                {data.rag && (
                  <Card className="metric-card">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-2xl font-black tracking-tight">Ask Questions (RAG Q&A)</CardTitle>
                        <Badge className="badge-brutal status-completed">RAG</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-3 gap-4 mb-6">
                        <div className="border-2 border-black p-4 bg-white">
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Status</p>
                          <p className="text-lg font-black">{data.rag.status}</p>
                        </div>
                        <div className="border-2 border-black p-4 bg-white">
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Documents Indexed</p>
                          <p className="text-lg font-black">{data.rag.documents_indexed}</p>
                        </div>
                        <div className="border-2 border-black p-4 bg-white">
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Ready for Q&A</p>
                          <p className="text-lg font-black">✓ Yes</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="border-4 border-black p-6 bg-gray-50">
                          <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Ask a Question</h4>
                          <form onSubmit={handleRagQuery} className="space-y-4">
                            <input type="text" value={ragQuery} onChange={(e) => setRagQuery(e.target.value)} placeholder="e.g., What is the company's revenue?" className="w-full px-4 py-3 border-2 border-black font-mono text-sm focus:outline-none focus:shadow-yellow" disabled={ragLoading} />
                            <button type="submit" disabled={ragLoading || !ragQuery.trim()} className="btn-cta w-full">{ragLoading ? 'Searching...' : 'Ask Question'}</button>
                          </form>
                        </div>
                        {ragAnswer && !ragAnswer.error && (
                          <div className="border-4 border-black p-6 bg-white">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="text-sm font-bold uppercase tracking-wider">Answer</h4>
                              <Badge className="badge-brutal bg-green-500 text-white">{Math.round(ragAnswer.confidence * 100)}% Confidence</Badge>
                            </div>
                            <p className="text-base font-medium mb-4">{ragAnswer.answer}</p>
                            {ragAnswer.sources && (
                              <div className="border-t-2 border-black pt-4">
                                <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Sources</p>
                                <p className="text-sm font-mono">{ragAnswer.sources.join(', ')}</p>
                              </div>
                            )}
                          </div>
                        )}
                        {ragHistory.length > 0 && (
                          <div className="border-2 border-black p-4 bg-gray-50">
                            <h4 className="text-sm font-bold uppercase tracking-wider mb-3">Recent Questions</h4>
                            <div className="space-y-2">
                              {ragHistory.map((item, idx) => (
                                <div key={idx} className="border-2 border-black p-3 bg-white">
                                  <p className="text-xs font-bold text-gray-600">Q: {item.query}</p>
                                  <p className="text-sm mt-1">A: {item.answer}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* YellowSense Branding Footer */}
                <div className="border-4 border-black p-8 bg-white text-center">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <img 
                      src="/yellowsense-logo.png" 
                      alt="YellowSense Technologies" 
                      className="w-16 h-16 border-2 border-black"
                    />
                    <div className="text-left">
                      <div className="text-2xl font-black">YellowSense Technologies</div>
                      <div className="text-sm font-bold uppercase tracking-wider text-gray-600">AI-Powered Compliance Solutions</div>
                    </div>
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
                    Report Generated: {new Date().toLocaleString()}
                  </p>
                </div>
              </>
            ) : (
              // RAW JSON VIEW
              <Card>
                <CardContent className="pt-6">
                  <div className="log-terminal max-h-[800px] overflow-auto">
                    <pre className="font-mono text-sm">{JSON.stringify(data, null, 2)}</pre>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}
