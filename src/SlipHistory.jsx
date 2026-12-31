import SavedSlipActions from './SavedSlipActions.jsx'

export default function SlipHistory({ employee, slips, onOpen, onDelete, onBack, onNew }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Slip History — {employee.name}</h2>
        <div>
          <button className="btn" onClick={onNew}>+ New Slip</button>
          <button className="btn secondary" onClick={onBack}>← Back</button>
        </div>
      </div>
      {slips.length === 0 && <p className="empty">No slips generated yet for this employee.</p>}
      <table className="list-table">
        <thead><tr><th>Month</th><th>Net Pay</th><th></th></tr></thead>
        <tbody>
          {slips.map((s) => (
            <tr key={s.id}>
              <td>{s.month}</td>
              <td>₹ {(s.netPay ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              <td className="row-actions">
                <button className="link" onClick={() => onOpen(s.id)}>Open</button>
                <SavedSlipActions employee={employee} slip={s} />
                <button className="link danger" onClick={() => onDelete(s.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
