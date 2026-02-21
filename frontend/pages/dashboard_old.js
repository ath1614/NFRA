import { useEffect, useState, useRef } from 'react'
import Layout from '../components/Layout'
import { Button } from '../components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Progress } from '../components/ui/progress'
import { Badge } from '../components/ui/badge'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [file, setFile] = useState(null)
  const [jobId, setJobId] = useState(null)
  const [jobStatus, setJobStatus] = useState(null)
  const [jobLogs, setJobLogs] = useState([])
  const [uploadLoading, setUploadLoading] = useState(false)
  const [showLogs, setShowLogs] = useState(true)
  const pollRef = useRef(null)

  useEffect(() => {
    fetch('/api/summary')
      .then((r) => r.json())
      .then((data) => {
        setSummary(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!jobId) return
    pollRef.current = setInterval(async () => {
      try {
        const r = await fetch(`/api/process/status?jobId=${jobId}`)
        const data = await r.json()
        setJobStatus(data.status)
        setJobLogs(data.logs || [])
        if (data.status === 'completed' || data.status === 'failed') {
          clearInterval(pollRef.current)
          fetch('/api/summary').then((r) => r.json()).then((d) => setSummary(d))
        }
      } catch (e) {}
    }, 2000)

    return () => clearInterval(pollRef.current)
  }, [jobId])

  async function handleUpload(e) {
    e.preventDefault()
    if (!file) return

    setUploadLoading(true)
    const reader = new FileReader()
    reader.onload = async () => {
      const data = reader.result
      const payload = { filename: file.name, filedata: data }
      const r = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const j = await r.json()
      if (j.jobId) {
        setJobId(j.jobId)
        setUploadLoading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const getProgress = () => {
    if (jobStatus === 'completed') return 100
    if (jobStatus === 'failed') return 0
    if (!jobStatus) return 0
    if (!jobLogs || jobLogs.length === 0) return 10
    
    const regex = /\[(\d+)\/(\d+)\]/
    let lastMatch = null
    for (let i = jobLogs.length - 1; i >= 0; i--) {
      const m = jobLogs[i].match(regex)
      if (m) {
        lastMatch = m
        break
      }
    }
    if (lastMatch) {
      const step = parseInt(lastMatch[1], 10)
      const total = parseInt(lastMatch[2], 10)
      return Math.round((step / total) * 100)
    }
    return Math.min(90, 10 + (jobLogs.length * 5))
  }

  const statusBadgeVariant = {
    queued: 'outline',
    running: 'outline',
    completed: 'secondary',
    failed: 'destructive'
  }

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Dashboard</h2>
            <p className="text-muted-foreground mt-2">Upload and process financial documents</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 glass-effect rounded-lg">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm text-muted-foreground">System Online</span>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="metric-card group">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">OCR Characters</CardTitle>
                <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-foreground">{summary ? summary.ocr_chars.toLocaleString() : '—'}</div>
              <p className="text-xs text-muted-foreground mt-2">From last processed document</p>
            </CardContent>
          </Card>

          <Card className="metric-card group">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Health Score</CardTitle>
                <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
                  <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-green-500">{summary && summary.health_score !== null ? `${summary.health_score}%` : 'N/A'}</div>
              <p className="text-xs text-muted-foreground mt-2">Financial health rating</p>
            </CardContent>
          </Card>

          <Card className="metric-card group">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Compliance</CardTitle>
                <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                  <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-purple-500">{summary && summary.compliance_score !== null ? `${summary.compliance_score}%` : 'N/A'}</div>
              <p className="text-xs text-muted-foreground mt-2">Regulatory compliance score</p>
            </CardContent>
          </Card>
        </div>

        {/* Upload Section */}
        <Card className="border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <CardTitle>Upload & Process Document</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Upload PDF files for AI-powered analysis</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setFile(e.target.files[0])}
                    disabled={uploadLoading}
                    className="cursor-pointer"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={!file || uploadLoading}
                  size="md"
                  className="px-8"
                >
                  {uploadLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Uploading...
                    </>
                  ) : 'Upload & Run'}
                </Button>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Only PDF files are supported • Max 50MB
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Job Status */}
        {jobId && (
          <Card className="border-accent/30 animate-slide-up">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                    {jobStatus === 'completed' ? (
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : jobStatus === 'failed' ? (
                      <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-accent animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    )}
                  </div>
                  <CardTitle>Processing Job</CardTitle>
                </div>
                <Badge variant={statusBadgeVariant[jobStatus] || 'outline'} className={`status-badge status-${jobStatus || 'queued'}`}>
                  <div className="w-2 h-2 rounded-full bg-current animate-pulse mr-1"></div>
                  {jobStatus || 'queued'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="glass-effect rounded-lg p-3">
                <p className="text-sm font-medium mb-1">Job ID</p>
                <code className="text-xs bg-card/50 px-3 py-1.5 rounded border border-border/50 font-mono">{jobId}</code>
              </div>

              {jobLogs && jobLogs.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium">Pipeline Progress</p>
                    <span className="text-sm text-muted-foreground font-mono">{getProgress()}%</span>
                  </div>
                  <Progress value={getProgress()} className="h-2" />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium">Processing Logs</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowLogs(!showLogs)}
                    className="text-xs"
                  >
                    {showLogs ? '▼ Hide' : '▶ Show'}
                  </Button>
                </div>
                {showLogs && (
                  <div className="bg-card/30 backdrop-blur-sm rounded-lg p-4 h-64 overflow-auto text-xs font-mono border border-border/50">
                    {jobLogs.length === 0 && (
                      <div className="text-muted-foreground flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Waiting for pipeline to start...
                      </div>
                    )}
                    {jobLogs.map((l, i) => (
                      <pre key={i} className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground hover:text-foreground transition-colors">
                        <span className="text-primary mr-2">[{i + 1}]</span>{l}
                      </pre>
                    ))}
                  </div>
                )}
              </div>

              {jobStatus === 'completed' && (
                <Button asChild className="w-full group">
                  <a href={`/result/${jobId}`} className="flex items-center justify-center gap-2">
                    View Detailed Results
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </a>
                </Button>
              )}

              {jobStatus === 'failed' && (
                <div className="p-4 bg-destructive/10 border border-destructive/50 rounded-lg flex items-start gap-3">
                  <svg className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-sm text-destructive font-medium">Pipeline processing failed</p>
                    <p className="text-xs text-destructive/80 mt-1">Check logs above for details</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
