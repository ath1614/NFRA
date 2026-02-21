import fs from 'fs'
import path from 'path'

const workspaceRoot = path.resolve(process.cwd(), '..')
const jobsDir = path.join(workspaceRoot, 'data', 'output', 'jobs')
const resultsDir = path.join(workspaceRoot, 'data', 'output', 'results')

export default function handler(req, res) {
  const { jobId } = req.query || {}
  if (!jobId) {
    res.status(400).json({ error: 'jobId required' })
    return
  }

  const statusPath = path.join(jobsDir, `${jobId}.status.json`)
  if (!fs.existsSync(statusPath)) {
    res.status(404).json({ error: 'job not found', statusPath })
    return
  }

  try {
    const st = JSON.parse(fs.readFileSync(statusPath, 'utf8'))
    if (!st.output) {
      res.status(404).json({ error: 'result not available yet', status: st.status })
      return
    }

    const resultPath = path.join(resultsDir, st.output)
    if (!fs.existsSync(resultPath)) {
      res.status(404).json({ error: 'result file missing', resultPath, output: st.output })
      return
    }

    const data = JSON.parse(fs.readFileSync(resultPath, 'utf8'))
    res.status(200).json(data)
  } catch (e) {
    res.status(500).json({ error: 'failed to read result', message: e.message, stack: e.stack })
  }
}
