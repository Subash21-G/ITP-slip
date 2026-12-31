const inr = (n) => '₹ ' + (n ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

import SavedSlipActions from './SavedSlipActions.jsx'

export default function Dashboard({ employees, slips, onGoEmployees, onGenerate, onOpenSlip }) {
  const currentMonth = new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })
  const monthSlips = slips.filter((s) => s.month === currentMonth)
  const totalNetThisMonth = monthSlips.reduce((sum, s) => sum + (s.netPay ?? 0), 0)
  const totalNetAllTime = slips.reduce((sum, s) => sum + (s.netPay ?? 0), 0)

  const deptCounts = employees.reduce((acc, e) => {
    acc[e.department] = (acc[e.department] ?? 0) + 1
    return acc
  }, {})

  const recentSlips = [...slips]
    .sort((a, b) => (b.id > a.id ? 1 : -1))
    .slice(0, 6)
    .map((s) => ({ ...s, employee: employees.find((e) => e.id === s.employeeId) }))

  return (
    <div>
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Employees</div>
          <div className="stat-value">{employees.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Slips Generated</div>
          <div className="stat-value">{slips.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Net Paid — {currentMonth}</div>
          <div className="stat-value">{inr(totalNetThisMonth)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Net Paid — All Time</div>
          <div className="stat-value">{inr(totalNetAllTime)}</div>
        </div>
      </div>

      <div className="dash-row">
        <div className="panel dash-col">
          <div className="panel-head">
            <h2>Recent Slips</h2>
            <button className="link" onClick={onGoEmployees}>View all employees →</button>
          </div>
          {recentSlips.length === 0 && <p className="empty">No slips generated yet.</p>}
          {recentSlips.length > 0 && (
            <table className="list-table">
              <thead><tr><th>Employee</th><th>Month</th><th>Net Pay</th><th></th></tr></thead>
              <tbody>
                {recentSlips.map((s) => (
                  <tr key={s.id}>
                    <td>{s.employee?.name ?? '—'}</td>
                    <td>{s.month}</td>
                    <td>{inr(s.netPay)}</td>
                    <td className="row-actions">
                      <button className="link" onClick={() => onOpenSlip(s.employeeId, s.id)}>Open</button>
                      <SavedSlipActions employee={s.employee} slip={s} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="panel dash-col-side">
          <div className="panel-head"><h2>By Department</h2></div>
          {Object.keys(deptCounts).length === 0 && <p className="empty">No employees yet.</p>}
          <ul className="dept-list">
            {Object.entries(deptCounts).map(([dept, count]) => (
              <li key={dept}>
                <span className="badge">{dept}</span>
                <span className="dept-count">{count}</span>
              </li>
            ))}
          </ul>

          <div className="panel-head" style={{ marginTop: 18 }}><h2>Quick Actions</h2></div>
          <button className="btn full" onClick={onGoEmployees}>+ Add / Manage Employees</button>
          {employees.length > 0 && (
            <select className="quick-generate" onChange={(e) => e.target.value && onGenerate(e.target.value)} defaultValue="">
              <option value="" disabled>Generate slip for…</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name || e.empCode}</option>)}
            </select>
          )}
        </div>
      </div>
    </div>
  )
}
