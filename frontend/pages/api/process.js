import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { spawn } from 'child_process'

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '200mb'
    }
  }
}

const workspaceRoot = path.resolve(process.cwd(), '..')
const uploadsDir = path.join(workspaceRoot, 'data', 'input', 'samples')
const jobsDir = path.join(workspaceRoot, 'data', 'output', 'jobs')
const resultsDir = path.join(workspaceRoot, 'data', 'output', 'results')

fs.mkdirSync(uploadsDir, { recursive: true })
fs.mkdirSync(jobsDir, { recursive: true })
fs.mkdirSync(resultsDir, { recursive: true })

function writeStatus(jobId, obj) {
  const p = path.join(jobsDir, `${jobId}.status.json`)
  fs.writeFileSync(p, JSON.stringify(obj, null, 2))
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { filename, filedata } = req.body || {}
    if (!filename || !filedata) {
      res.status(400).json({ error: 'filename and filedata (base64) required' })
      return
    }

    // Only allow PDF, Excel, CSV
    if (!filename.toLowerCase().endsWith('.pdf') && 
        !filename.toLowerCase().endsWith('.xlsx') && 
        !filename.toLowerCase().endsWith('.xls') && 
        !filename.toLowerCase().endsWith('.csv')) {
      res.status(400).json({ error: 'Only PDF, Excel (.xlsx, .xls), and CSV files supported' })
      return
    }

    const jobId = Date.now().toString(36) + '-' + crypto.randomBytes(4).toString('hex')
    const uploadPath = path.join(uploadsDir, `${jobId}_${path.basename(filename)}`)
    const outputPath = path.join(resultsDir, `phase4_${jobId}.json`)

    // Strip data URI header if present
    const base64 = filedata.split(',').pop()
    const buffer = Buffer.from(base64, 'base64')
    fs.writeFileSync(uploadPath, buffer)

    // Initial status
    writeStatus(jobId, { jobId, status: 'queued', progress: 0, logs: [], output: null })

    // Spawn pipeline in background
    const pythonPath = path.join(workspaceRoot, '.venv', 'bin', 'python')
    const scriptPath = path.join(workspaceRoot, 'nfra', 'nfra_pipeline.py')
    const args = ['-u', scriptPath, uploadPath, '--type', 'Uploaded', '--output', outputPath]

    const child = spawn(pythonPath, args, { cwd: workspaceRoot })

    // Update status to running
    writeStatus(jobId, { jobId, status: 'running', progress: 1, logs: [`Started process: ${pythonPath} ${args.join(' ')}`], output: null })

    child.stdout.on('data', (data) => {
      const line = data.toString()
      try {
        const st = JSON.parse(fs.readFileSync(path.join(jobsDir, `${jobId}.status.json`), 'utf8'))
        st.logs.push(line)
        // Keep last 200 lines
        if (st.logs.length > 200) st.logs = st.logs.slice(-200)
        fs.writeFileSync(path.join(jobsDir, `${jobId}.status.json`), JSON.stringify(st, null, 2))
      } catch (e) {
        // ignore
      }
    })

    child.stderr.on('data', (data) => {
      const line = data.toString()
      try {
        const st = JSON.parse(fs.readFileSync(path.join(jobsDir, `${jobId}.status.json`), 'utf8'))
        st.logs.push(`ERR: ${line}`)
        if (st.logs.length > 200) st.logs = st.logs.slice(-200)
        fs.writeFileSync(path.join(jobsDir, `${jobId}.status.json`), JSON.stringify(st, null, 2))
      } catch (e) {
        // ignore
      }
    })

    child.on('exit', (code) => {
      const st = JSON.parse(fs.readFileSync(path.join(jobsDir, `${jobId}.status.json`), 'utf8'))
      st.status = code === 0 ? 'completed' : 'failed'
      st.progress = 100
      st.output = code === 0 ? path.basename(outputPath) : null
      st.exitCode = code
      fs.writeFileSync(path.join(jobsDir, `${jobId}.status.json`), JSON.stringify(st, null, 2))
    })

    res.status(200).json({ jobId })
    return
  }

  res.status(405).json({ error: 'Method not allowed' })
}
