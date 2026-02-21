import { useState, useEffect } from 'react'
import Layout from '../../components/Layout'
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card'
import { Badge } from '../../components/ui/badge'

export default function RulesPage() {
  const [rules, setRules] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [newRule, setNewRule] = useState({
    rule_id: '',
    framework: 'IndAS',
    rule_text: '',
    severity: 'medium'
  })

  useEffect(() => {
    fetchRules()
  }, [])

  const fetchRules = async () => {
    const res = await fetch('/api/rules')
    const data = await res.json()
    setRules(data.rules || [])
  }

  const addRule = async (e) => {
    e.preventDefault()
    await fetch('/api/rules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rule: newRule })
    })
    setNewRule({ rule_id: '', framework: 'IndAS', rule_text: '', severity: 'medium' })
    setShowForm(false)
    fetchRules()
  }

  const deleteRule = async (id) => {
    await fetch(`/api/rules?id=${id}`, { method: 'DELETE' })
    fetchRules()
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div className="border-b-4 border-black pb-6">
          <h2 className="text-5xl font-black tracking-tighter">Rule Management</h2>
          <p className="text-base font-bold uppercase tracking-wider text-gray-600 mt-2">Configure compliance rules</p>
        </div>

        <div className="flex gap-3">
          <button onClick={() => setShowForm(!showForm)} className="btn-cta">
            {showForm ? 'Cancel' : 'Add New Rule'}
          </button>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-black">New Rule</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={addRule} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">Rule ID</label>
                  <input
                    type="text"
                    value={newRule.rule_id}
                    onChange={(e) => setNewRule({...newRule, rule_id: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-black"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">Framework</label>
                  <select
                    value={newRule.framework}
                    onChange={(e) => setNewRule({...newRule, framework: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-black"
                  >
                    <option>IndAS</option>
                    <option>SEBI</option>
                    <option>RBI</option>
                    <option>BRSR</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">Rule Text</label>
                  <textarea
                    value={newRule.rule_text}
                    onChange={(e) => setNewRule({...newRule, rule_text: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-black"
                    rows="3"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">Severity</label>
                  <select
                    value={newRule.severity}
                    onChange={(e) => setNewRule({...newRule, severity: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-black"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <button type="submit" className="btn-cta w-full">Add Rule</button>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-black">Existing Rules ({rules.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {rules.length === 0 ? (
              <p className="text-gray-600">No custom rules added yet.</p>
            ) : (
              <div className="space-y-4">
                {rules.map((rule) => (
                  <div key={rule.id} className="border-4 border-black p-6 bg-white">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge className="badge-brutal">{rule.framework}</Badge>
                          <Badge className={`badge-brutal ${
                            rule.severity === 'critical' ? 'bg-red-500' :
                            rule.severity === 'high' ? 'bg-orange-500' :
                            rule.severity === 'medium' ? 'bg-yellow-500' :
                            'bg-blue-500'
                          } text-white`}>{rule.severity}</Badge>
                          <span className="text-xs font-bold text-gray-600">{rule.rule_id}</span>
                        </div>
                        <p className="text-base font-medium">{rule.rule_text}</p>
                      </div>
                      <button
                        onClick={() => deleteRule(rule.id)}
                        className="px-4 py-2 border-2 border-black hover:bg-black hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
