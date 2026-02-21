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

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between border-b-4 border-black pb-6">
          <div>
            <h2 className="text-5xl font-black tracking-tighter">Dashboard</h2>
            <p className="text-base font-bold uppercase tracking-wider text-gray-600 mt-2">Upload and process financial documents</p>
          </div>
          <div className="flex items-center gap-3 px-6 py-3 border-2 border-black bg-white">
            <div className="w-3 h-3 bg-black"></div>
            <span className="text-sm font-bold uppercase tracking-wider">System Online</span>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="metric-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-600">OCR Characters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-black">{summary ? summary.ocr_chars.toLocaleString() : '—'}</div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-3">Last processed document</p>
            </CardContent>
          </Card>

          <Card className="metric-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-600">Health Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-black">{summary && summary.health_score !== null ? `${summary.health_score}%` : 'N/A'}</div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-3">Financial health rating</p>
            </CardContent>
          </Card>

          <Card className="metric-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-gray-600">Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-black">{summary && summary.compliance_score !== null ? `${summary.compliance_score}%` : 'N/A'}</div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mt-3">Regulatory compliance</p>
            </CardContent>
          </Card>
        </div>

        {/* Upload Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-black flex items-center justify-center">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <CardTitle className="text-2xl font-black tracking-tight">Upload & Process</CardTitle>
                <p className="text-sm font-bold uppercase tracking-wider text-gray-600 mt-1">Upload PDF files for analysis</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    type="file"
                    accept="application/pdf,.xlsx,.xls,.csv"
                    onChange={(e) => setFile(e.target.files[0])}
                    disabled={uploadLoading}
                    className="input-brutal w-full"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={!file || uploadLoading}
                  className="btn-cta"
                >
                  {uploadLoading ? 'Uploading...' : 'Upload & Run'}
                </Button>
              </div>
              <div className="text-sm font-bold uppercase tracking-wider text-gray-600">
                PDF, Excel (.xlsx, .xls), CSV files • Max 50MB
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Job Status */}
        {jobId && (
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl font-black tracking-tight">Processing Job</CardTitle>
                <Badge className={`badge-brutal ${jobStatus === 'completed' ? 'status-completed' : jobStatus === 'failed' ? 'status-failed' : 'status-running'}`}>
                  {jobStatus || 'queued'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-black p-4 bg-gray-50">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">Job ID</p>
                <code className="text-sm font-mono font-bold">{jobId}</code>
              </div>

              {jobLogs && jobLogs.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-bold uppercase tracking-wider">Pipeline Progress</p>
                    <span className="text-xl font-black">{getProgress()}%</span>
                  </div>
                  
                  {/* Visual Progress Bar */}
                  <div className="border-4 border-black bg-white h-8 mb-6 relative overflow-hidden">
                    <div 
                      className="bg-black h-full transition-all duration-500 ease-out relative"
                      style={{ width: `${getProgress()}%` }}
                    >
                      {/* Animated stripes */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/20 to-transparent animate-shimmer"></div>
                    </div>
                    {/* Yellow accent on progress */}
                    {getProgress() > 0 && (
                      <div 
                        className="absolute top-0 h-full w-1 bg-yellow-400 transition-all duration-500"
                        style={{ left: `${getProgress()}%` }}
                      ></div>
                    )}
                  </div>

                  {/* Step Indicators */}
                  <div className="grid grid-cols-9 gap-2 mb-6">
                    {[
                      { step: 1, name: 'OCR', range: [0, 11] },
                      { step: 2, name: 'Links', range: [12, 22] },
                      { step: 3, name: 'Segment', range: [23, 33] },
                      { step: 4, name: 'Tables', range: [34, 44] },
                      { step: 5, name: 'Extract', range: [45, 55] },
                      { step: 6, name: 'Analytics', range: [56, 66] },
                      { step: 7, name: 'Compliance', range: [67, 77] },
                      { step: 8, name: 'Compile', range: [78, 88] },
                      { step: 9, name: 'RAG', range: [89, 100] }
                    ].map(({ step, name, range }) => {
                      const progress = getProgress()
                      const isActive = progress >= range[0] && progress <= range[1]
                      const isComplete = progress > range[1]
                      
                      return (
                        <div key={step} className="text-center">
                          <div 
                            className={`w-full h-12 border-2 flex items-center justify-center mb-2 transition-all duration-300 ${
                              isComplete 
                                ? 'bg-black text-white border-black shadow-yellow' 
                                : isActive 
                                ? 'bg-yellow-400 text-black border-black animate-pulse' 
                                : 'bg-white text-gray-400 border-gray-300'
                            }`}
                          >
                            <span className="text-xl font-black">{step}</span>
                          </div>
                          <p className={`text-xs font-bold uppercase tracking-wider ${
                            isComplete || isActive ? 'text-black' : 'text-gray-400'
                          }`}>
                            {name}
                          </p>
                        </div>
                      )
                    })}
                  </div>

                  {/* Current Step Display */}
                  <div className="border-2 border-black p-4 bg-gray-50 mb-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Current Step</p>
                    <p className="font-mono text-sm font-bold">
                      {jobLogs.length > 0 ? jobLogs[jobLogs.length - 1] : 'Initializing...'}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-bold uppercase tracking-wider">Processing Logs</p>
                  <button
                    onClick={() => setShowLogs(!showLogs)}
                    className="text-xs font-bold uppercase tracking-wider px-4 py-2 border-2 border-black hover:bg-black hover:text-white transition-all"
                  >
                    {showLogs ? 'Hide' : 'Show'}
                  </button>
                </div>
                {showLogs && (
                  <div className="log-terminal h-64 overflow-auto">
                    {jobLogs.length === 0 && (
                      <div className="font-mono text-sm">Waiting for pipeline to start...</div>
                    )}
                    {jobLogs.map((l, i) => (
                      <pre key={i} className="font-mono text-sm leading-relaxed">
                        <span className="text-gray-500">[{i + 1}]</span> {l}
                      </pre>
                    ))}
                  </div>
                )}
              </div>

              {jobStatus === 'completed' && (
                <a href={`/result/${jobId}`} target="_blank" rel="noopener noreferrer" className="btn-cta w-full block text-center">
                  View Detailed Results
                </a>
              )}

              {jobStatus === 'failed' && (
                <div className="border-4 border-black p-6 bg-white">
                  <p className="text-base font-black uppercase tracking-wider">Pipeline processing failed</p>
                  <p className="text-sm font-bold text-gray-600 mt-2">Check logs above for details</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
