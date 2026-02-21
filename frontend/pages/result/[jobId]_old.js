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
  const [viewMode, setViewMode] = useState('report') // 'report' or 'json'
  const [expanded, setExpanded] = useState({
    extraction: true,
    analytics: true,
    compliance: true,
    rag: false
  })

  useEffect(() => {
    if (!jobId) return
    async function fetchResult() {
      setLoading(true)
      const r = await fetch(`/api/process/result?jobId=${jobId}`)
      if (r.status === 200) {
        const j = await r.json()
        setData(j)
      } else {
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

  const downloadReport = () => {
    const reportText = generateReportText()
    const blob = new Blob([reportText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pipeline_report_${jobId}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const generateReportText = () => {
    const lines = [
      '═══════════════════════════════════════════════════════════════',
      'NFRA FINANCIAL COMPLIANCE ANALYSIS REPORT',
      '═══════════════════════════════════════════════════════════════',
      '',
      `Job ID: ${jobId}`,
      `Generated: ${new Date().toLocaleString()}`,
      '',
      '───────────────────────────────────────────────────────────────',
      'EXECUTIVE SUMMARY',
      '───────────────────────────────────────────────────────────────',
      '',
      `OCR Characters Processed:    ${data?.ocr?.text?.length.toLocaleString() || 'N/A'}`,
      `Sections Identified:         ${data?.segmentation?.summary?.total_sections_found || 'N/A'}`,
      `Tables Extracted:            ${data?.tables?.summary?.total_tables_found || 'N/A'}`,
      `Financial Health Score:      ${data?.analytics?.summary?.financial_health_score || 'N/A'}%`,
      `Compliance Score:            ${data?.compliance?.summary?.compliance_score || 'N/A'}%`,
      '',
      ...formatFinancialMetrics(),
      '',
      ...formatAnalyticsSummary(),
      '',
      ...formatComplianceSummary(),
      '',
      '═══════════════════════════════════════════════════════════════',
      'End of Report',
      '═══════════════════════════════════════════════════════════════',
    ]
    return lines.join('\n')
  }

  const formatFinancialMetrics = () => {
    if (!data?.extraction) return ['No extraction data available.']
    try {
      const extracted = JSON.parse(data.extraction.result)
      const lines = [
        '───────────────────────────────────────────────────────────────',
        'KEY FINANCIAL METRICS (EXTRACTED)',
        '───────────────────────────────────────────────────────────────',
      ]
      if (typeof extracted === 'object') {
        Object.entries(extracted).forEach(([key, value]) => {
          lines.push(`${key}: ${JSON.stringify(value, null, 2)}`)
        })
      } else {
        lines.push(JSON.stringify(extracted, null, 2))
      }
      return lines
    } catch {
      return ['Error parsing extraction data']
    }
  }

  const formatAnalyticsSummary = () => {
    if (!data?.analytics) return ['No analytics data available.']
    const lines = [
      '───────────────────────────────────────────────────────────────',
      'FINANCIAL ANALYTICS',
      '───────────────────────────────────────────────────────────────',
    ]
    if (data.analytics.summary) {
      Object.entries(data.analytics.summary).forEach(([key, value]) => {
        lines.push(`  • ${key}: ${value}`)
      })
    }
    if (data.analytics.metrics) {
      lines.push('')
      lines.push('Detailed Metrics:')
      Object.entries(data.analytics.metrics).forEach(([key, value]) => {
        lines.push(`  • ${key}: ${value}`)
      })
    }
    return lines
  }

  const formatComplianceSummary = () => {
    if (!data?.compliance) return ['No compliance data available.']
    const lines = [
      '───────────────────────────────────────────────────────────────',
      'COMPLIANCE ASSESSMENT',
      '───────────────────────────────────────────────────────────────',
    ]
    if (data.compliance.summary) {
      Object.entries(data.compliance.summary).forEach(([key, value]) => {
        lines.push(`  • ${key}: ${value}`)
      })
    }
    if (data.compliance.findings) {
      lines.push('')
      lines.push('Compliance Findings:')
      data.compliance.findings.forEach((finding, idx) => {
        lines.push(`  ${idx + 1}. ${JSON.stringify(finding)}`)
      })
    }
    return lines
  }

  const getExtractionData = () => {
    if (!data?.extraction) return null
    try {
      return JSON.parse(data.extraction.result)
    } catch {
      return data.extraction
    }
  }

  const JsonSection = ({ title, badge, data, section }) => (
    <Card className="border-l-4 border-l-primary">
      <CardHeader className="cursor-pointer" onClick={() => toggleSection(section)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">{title}</CardTitle>
            <Badge variant="secondary">{badge}</Badge>
          </div>
          <span className="text-2xl text-muted-foreground">{expanded[section] ? '−' : '+'}</span>
        </div>
      </CardHeader>
      {expanded[section] && (
        <CardContent className="border-t pt-4">
          <div className="bg-slate-950 rounded-lg p-4 overflow-auto max-h-96">
            <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap break-words">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        </CardContent>
      )}
    </Card>
  )

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header with Download Buttons */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-4xl font-bold">Pipeline Results</h2>
              <p className="text-muted-foreground text-sm mt-1">Job ID: {jobId}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={downloadReport} variant="default" size="sm">
                📄 Download Report
              </Button>
              <Button onClick={downloadJSON} variant="outline" size="sm">
                {'{}'} Download JSON
              </Button>
            </div>
          </div>
        </div>

        {loading && (
          <Card>
            <CardContent className="pt-6">Loading results...</CardContent>
          </Card>
        )}

        {!loading && !data && (
          <Card>
            <CardContent className="pt-6">Result not available yet or failed. Check job status on dashboard.</CardContent>
          </Card>
        )}

        {data && (
          <>
            {/* View Mode Toggle */}
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'report' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('report')}
              >
                📊 Formatted Report
              </Button>
              <Button
                variant={viewMode === 'json' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('json')}
              >
                {'{}'} Raw JSON
              </Button>
            </div>

            {viewMode === 'report' ? (
              // FORMATTED REPORT VIEW
              <>
                {/* Key Metrics Summary */}
                <div className="grid md:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium text-muted-foreground">OCR Characters</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{data.ocr ? data.ocr.text.length.toLocaleString() : '—'}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium text-muted-foreground">Sections Found</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{data.segmentation ? data.segmentation.summary.total_sections_found : '—'}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium text-muted-foreground">Health Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{data.analytics?.summary?.financial_health_score ? `${data.analytics.summary.financial_health_score}%` : '—'}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-medium text-muted-foreground">Compliance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{data.compliance?.summary?.compliance_score ? `${data.compliance.summary.compliance_score}%` : '—'}</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Extracted Financial Data */}
                {data.extraction && (
                  <Card className="border-l-4 border-l-blue-500">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">📊 Key Financial Metrics</CardTitle>
                        <Badge variant="secondary">Extracted</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {typeof getExtractionData() === 'object' && getExtractionData() !== null ? (
                        <div className="grid md:grid-cols-2 gap-4">
                          {Object.entries(getExtractionData()).map(([key, value]) => (
                            <div key={key} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                              <p className="text-xs text-muted-foreground font-semibold uppercase">{key}</p>
                              <p className="text-base font-mono mt-1">
                                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <pre className="text-sm">{JSON.stringify(getExtractionData(), null, 2)}</pre>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Analytics Report */}
                {data.analytics && (
                  <Card className="border-l-4 border-l-green-500">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">📈 Financial Analytics</CardTitle>
                        <Badge variant="secondary">Analysis</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {data.analytics.summary && (
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Summary</h4>
                          <div className="grid md:grid-cols-2 gap-3">
                            {Object.entries(data.analytics.summary).map(([key, value]) => (
                              <div key={key} className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                                <p className="text-xs text-blue-700 font-semibold uppercase">{key}</p>
                                <p className="text-base font-semibold mt-1">
                                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {data.analytics.metrics && (
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Detailed Metrics</h4>
                          <div className="space-y-3">
                            {Array.isArray(data.analytics.metrics) ? (
                              data.analytics.metrics.map((metric, idx) => (
                                <div key={idx} className="bg-green-50 rounded-lg p-4 border border-green-200">
                                  <div className="grid md:grid-cols-2 gap-3">
                                    <div>
                                      <p className="text-xs text-green-700 font-semibold uppercase">Metric</p>
                                      <p className="text-sm font-medium mt-1">{metric.name}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-green-700 font-semibold uppercase">Value</p>
                                      <p className="text-sm font-medium mt-1">{metric.value} {metric.unit}</p>
                                    </div>
                                    {metric.benchmark && (
                                      <div>
                                        <p className="text-xs text-green-700 font-semibold uppercase">Benchmark</p>
                                        <p className="text-sm font-medium mt-1">{metric.benchmark}</p>
                                      </div>
                                    )}
                                    <div>
                                      <p className="text-xs text-green-700 font-semibold uppercase">Status</p>
                                      <p className="text-sm font-medium mt-1">
                                        <span className={metric.is_healthy ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                                          {metric.is_healthy ? '✓ Healthy' : '✗ Unhealthy'}
                                        </span>
                                      </p>
                                    </div>
                                  </div>
                                  <p className="text-xs text-gray-600 mt-3">{metric.interpretation}</p>
                                </div>
                              ))
                            ) : (
                              <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                                <pre className="text-xs">{JSON.stringify(data.analytics.metrics, null, 2)}</pre>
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
                  <Card className="border-l-4 border-l-orange-500">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">✓ Compliance Findings</CardTitle>
                        <Badge variant="secondary">Validation</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {data.compliance.summary && (
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Overall Assessment</h4>
                          <div className="grid md:grid-cols-2 gap-3">
                            {Object.entries(data.compliance.summary).map(([key, value]) => (
                              <div key={key} className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                                <p className="text-xs text-orange-700 font-semibold uppercase">{key}</p>
                                <p className="text-base font-semibold mt-1">
                                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {data.compliance.findings && data.compliance.findings.length > 0 && (
                        <div>
                          <h4 className="font-semibold text-sm mb-2">Detailed Findings</h4>
                          <div className="space-y-2">
                            {data.compliance.findings.map((finding, idx) => (
                              <div key={idx} className="bg-red-50 rounded-lg p-3 border-l-4 border-l-red-500">
                                <p className="text-sm font-mono">{JSON.stringify(finding)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* RAG Status */}
                {data.rag && (
                  <Card className="border-l-4 border-l-purple-500">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">🔍 Semantic Search Index</CardTitle>
                        <Badge variant="secondary">RAG</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                          <p className="text-xs text-purple-700 font-semibold uppercase">Status</p>
                          <p className="text-base font-semibold mt-1">{data.rag.status}</p>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                          <p className="text-xs text-purple-700 font-semibold uppercase">Documents Indexed</p>
                          <p className="text-base font-semibold mt-1">{data.rag.documents_indexed}</p>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                          <p className="text-xs text-purple-700 font-semibold uppercase">Ready for Q&A</p>
                          <p className="text-base font-semibold mt-1 text-green-600">✓ Yes</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">RAG engine is ready for semantic search and question answering operations</p>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              // RAW JSON VIEW
              <div className="space-y-4">
                {data.extraction && (
                  <JsonSection
                    title="Key Financial Metrics"
                    badge="OCR & Extraction"
                    data={getExtractionData()}
                    section="extraction"
                  />
                )}

                {data.analytics && (
                  <JsonSection
                    title="Financial Analytics"
                    badge="Analysis"
                    data={data.analytics}
                    section="analytics"
                  />
                )}

                {data.compliance && (
                  <JsonSection
                    title="Compliance Findings"
                    badge="Validation"
                    data={data.compliance}
                    section="compliance"
                  />
                )}

                {data.rag && (
                  <JsonSection
                    title="Semantic Search Index"
                    badge="RAG"
                    data={data.rag}
                    section="rag"
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}
