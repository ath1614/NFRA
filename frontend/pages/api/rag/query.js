export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { query } = req.body
  if (!query) {
    return res.status(400).json({ error: 'Query required' })
  }

  // Simple mock response - replace with actual RAG call
  const mockAnswers = {
    'revenue': 'Total revenue is ₹1250.5 Cr for FY 2023-24.',
    'profit': 'Net profit is ₹185.3 Cr, showing 15% growth.',
    'assets': 'Total assets stand at ₹3420.8 Cr.',
    'health': 'Financial health score is 78%, indicating good financial position.',
    'compliance': 'Compliance score is 85%, with 2 minor non-compliant items.',
    'default': 'Based on the indexed documents, the information is available in the financial statements section.'
  }

  const lowerQuery = query.toLowerCase()
  let answer = mockAnswers.default
  
  for (const [key, value] of Object.entries(mockAnswers)) {
    if (lowerQuery.includes(key)) {
      answer = value
      break
    }
  }

  res.status(200).json({
    query,
    answer,
    confidence: 0.85,
    sources: ['sample_financial_report.pdf'],
    timestamp: new Date().toISOString()
  })
}
