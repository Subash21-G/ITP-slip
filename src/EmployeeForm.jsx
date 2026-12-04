import { useState } from 'react'

const blank = {
  empCode: '', name: '', designation: '', department: 'Production',
  doj: '', uan: '', esiNo: '', pan: '', bankAccount: '', bankIfsc: '',
}

export default function EmployeeForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? blank)
  const [showMore, setShowMore] = useState(Boolean(initial?.uan || initial?.esiNo || initial?.pan || initial?.bankAccount))

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.empCode || !form.name) return
    onSave(form)
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>{initial ? 'Edit Employee' : 'Add Employee'}</h2>
      </div>
      <p className="form-hint">Only the employee code and name are required to create a record — add the rest whenever it's handy.</p>

      <form className="emp-form" onSubmit={submit}>
        <label>Employee Code <span className="req">*</span>
          <input value={form.empCode} onChange={set('empCode')} placeholder="e.g. EMP-014" required />
        </label>
        <label>Employee Name <span className="req">*</span>
          <input value={form.name} onChange={set('name')} placeholder="Full name" required />
        </label>
        <label>Designation
          <input value={form.designation} onChange={set('designation')} placeholder="e.g. CNC Operator" />
        </label>
        <label>Department
          <select value={form.department} onChange={set('department')}>
            {['Production', 'Machining', 'Quality', 'Stores', 'Maintenance', 'Admin', 'Accountant', 'Design', 'Management'].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>
        <label>Date of Joining
          <input type="date" value={form.doj} onChange={set('doj')} />
        </label>

        <button
          type="button"
          className="toggle-more"
          onClick={() => setShowMore((v) => !v)}
        >
          {showMore ? '− Hide' : '+ Add'} statutory &amp; bank details (optional, needed only for payroll compliance)
        </button>

        {showMore && (
          <div className="emp-form-more">
            <label>PF / UAN Number
              <input value={form.uan} onChange={set('uan')} placeholder="12-digit UAN" />
            </label>
            <label>ESI Number
              <input value={form.esiNo} onChange={set('esiNo')} placeholder="If covered under ESI" />
            </label>
            <label>PAN
              <input value={form.pan} onChange={set('pan')} placeholder="ABCDE1234F" />
            </label>
            <label>Bank Account No.
              <input value={form.bankAccount} onChange={set('bankAccount')} placeholder="For bank transfer payslips" />
            </label>
            <label>Bank Name &amp; IFSC
              <input value={form.bankIfsc} onChange={set('bankIfsc')} placeholder="e.g. SBI, SBIN0001234" />
            </label>
          </div>
        )}

        <div className="form-actions">
          <button type="submit" className="btn">Save Employee</button>
          <button type="button" className="btn secondary" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  )
}
