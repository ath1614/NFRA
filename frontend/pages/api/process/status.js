import fs from 'fs'
import path from 'path'

const workspaceRoot = path.resolve(process.cwd(), '..')
const jobsDir = path.join(workspaceRoot, 'data', 'output', 'jobs')

export default function handler(req, res) {
  const { jobId } = req.query || {}
  if (!jobId) {
    res.status(400).json({ error: 'jobId required' })
    return
  }

  const p = path.join(jobsDir, `${jobId}.status.json`)
  if (!fs.existsSync(p)) {
    res.status(404).json({ error: 'job not found' })
    return
  }

  try {
    const data = JSON.parse(fs.readFileSync(p, 'utf8'))
    res.status(200).json(data)
  } catch (e) {
    res.status(500).json({ error: 'failed to read status' })
  }
}
