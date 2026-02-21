import fs from 'fs'
import path from 'path'

export default function handler(req, res) {
  const root = path.resolve(process.cwd(), '..')
  const filePath = path.join(root, 'data', 'output', 'results', 'phase4_test.json')

  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'phase4_test.json not found. Run pipeline first.' })
    return
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf8')
    const data = JSON.parse(raw)

    const summary = {
      ocr_chars: data.ocr ? (data.ocr.text ? data.ocr.text.length : 0) : 0,
      segments: data.segmentation ? data.segmentation.summary.total_sections_found : 0,
      tables: data.tables ? data.tables.summary.total_tables_found : 0,
      health_score: data.analytics ? data.analytics.summary.financial_health_score : null,
      compliance_score: data.compliance ? data.compliance.summary.compliance_score : null,
      rag_indexed: data.rag ? data.rag.documents_indexed : 0
    }

    res.status(200).json(summary)
  } catch (err) {
    res.status(500).json({ error: 'Failed to read or parse phase4_test.json' })
  }
}
