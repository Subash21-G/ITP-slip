import { useEffect, useRef, useState } from 'react'
import Payslip from './Payslip.jsx'
import { shareSlipPdf } from './shareSlip.js'
import { MONTHS, YEARS } from './payroll.js'

export default function EmployeeList({ employees, slips, onAdd, onEdit, onDelete, onGenerate }) {
  const now = new Date()
  const [selMonth, setSelMonth] = useState(MONTHS[now.getMonth()])
  const [selYear, setSelYear] = useState(now.getFullYear())
  const month = `${selMonth} ${selYear}`
  const slipFor = (emp) => slips.find((s) => s.employeeId === emp.id && s.month === month)

  // Sharing renders the saved slip off-screen, snapshots it to PDF, then removes it.
  const [sharing, setSharing] = useState(null) // { employee, slip, mode: 'share' | 'download' }
  const hiddenRef = useRef(null)
  useEffect(() => {
    if (!sharing) return
    shareSlipPdf(hiddenRef.current.querySelector('.sheet'), sharing.employee, sharing.slip.month, sharing.mode)
      .finally(() => setSharing(null))
  }, [sharing])

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Employees</h2>
        <div className="panel-tools">
          <select value={selMonth} onChange={(e) => setSelMonth(e.target.value)} aria-label="Month">
            {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={selYear} onChange={(e) => setSelYear(Number(e.target.value))} aria-label="Year">
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <button className="btn" onClick={onAdd}>+ Add Employee</button>
        </div>
      </div>
      {employees.length === 0 && <p className="empty">No employees yet. Add one to get started.</p>}
      <table className="list-table">
        <thead>
          <tr>
            <th>Code</th><th>Name</th><th>Designation</th><th>Department</th><th></th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => {
            const slip = slipFor(emp)
            return (
              <tr key={emp.id}>
                <td>{emp.empCode}</td>
                <td>{emp.name}</td>
                <td>{emp.designation}</td>
                <td><span className="badge">{emp.department}</span></td>
                <td className="row-actions">
                  <button className="link" onClick={() => onGenerate(emp.id)}>Generate Slip</button>
                  {['share', 'download'].map((mode) => (
                    <button
                      key={mode}
                      className="link"
                      disabled={!slip || sharing !== null}
                      title={slip ? `${mode === 'share' ? 'Share' : 'Download'} ${month} slip as PDF` : `No slip saved for ${month}`}
                      onClick={() => setSharing({ employee: emp, slip, mode })}
                    >
                      {sharing?.employee.id === emp.id && sharing.mode === mode ? 'Preparing…' : mode === 'share' ? 'Share' : 'Download'}
                    </button>
                  ))}
                  <button className="link" onClick={() => onEdit(emp.id)}>Edit</button>
                  <button className="link danger" onClick={() => onDelete(emp.id)}>Delete</button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {sharing && (
        <div ref={hiddenRef} className="offscreen" aria-hidden="true">
          <Payslip employee={sharing.employee} initialSlip={sharing.slip} onSave={() => {}} onBack={() => {}} />
        </div>
      )}
    </div>
  )
}
