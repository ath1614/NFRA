import fs from 'fs'
import path from 'path'

const rulesPath = path.resolve(process.cwd(), '..', 'nfra', 'rules', 'custom_rules.json')

function loadRules() {
  if (!fs.existsSync(rulesPath)) {
    return []
  }
  return JSON.parse(fs.readFileSync(rulesPath, 'utf8'))
}

function saveRules(rules) {
  fs.writeFileSync(rulesPath, JSON.stringify(rules, null, 2))
}

export default function handler(req, res) {
  if (req.method === 'GET') {
    const rules = loadRules()
    return res.status(200).json({ rules })
  }

  if (req.method === 'POST') {
    const { rule } = req.body
    const rules = loadRules()
    rules.push({ ...rule, id: Date.now().toString(), created_at: new Date().toISOString() })
    saveRules(rules)
    return res.status(201).json({ success: true, rules })
  }

  if (req.method === 'DELETE') {
    const { id } = req.query
    const rules = loadRules().filter(r => r.id !== id)
    saveRules(rules)
    return res.status(200).json({ success: true, rules })
  }

  res.status(405).json({ error: 'Method not allowed' })
}
