import { useEffect, useState } from 'react'
import Sidebar from './Sidebar.jsx'
import Dashboard from './Dashboard.jsx'
import EmployeeList from './EmployeeList.jsx'
import EmployeeForm from './EmployeeForm.jsx'
import Payslip from './Payslip.jsx'
import SlipHistory from './SlipHistory.jsx'
import { loadData, saveData, uid } from './storage.js'
import { calcNetPay } from './payroll.js'

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  list: 'Employees',
  form: 'Employee Details',
  history: 'Slip History',
  slip: 'Payslip',
}

// numeric: true so code 2 comes before 10, and codes like "ITP-9" before "ITP-10".
const byCode = (a, b) => String(a.empCode ?? '').localeCompare(String(b.empCode ?? ''), undefined, { numeric: true })

export default function App() {
  const [employees, setEmployees] = useState([])
  const [slips, setSlips] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [view, setView] = useState('dashboard') // dashboard | list | form | slip | history
  const [activeEmployeeId, setActiveEmployeeId] = useState(null)
  const [activeSlipId, setActiveSlipId] = useState(null)

  useEffect(() => {
    loadData()
      .then((d) => { setEmployees([...(d.employees ?? [])].sort(byCode)); setSlips(d.slips ?? []); setLoaded(true) })
      .catch(() => alert('Could not load saved data. Start the app with "npm run dev" and reload.'))
  }, [])
  // Only save after loading, or the empty starting lists would overwrite the file.
  useEffect(() => {
    if (!loaded) return
    saveData({ employees, slips }).catch(() => alert('Could not save to disk. Your last change is NOT saved.'))
  }, [employees, slips, loaded])

  const activeEmployee = employees.find((e) => e.id === activeEmployeeId) ?? null
  const activeSlip = slips.find((s) => s.id === activeSlipId) ?? null

  const goList = () => { setView('list'); setActiveEmployeeId(null); setActiveSlipId(null) }
  const goDashboard = () => { setView('dashboard'); setActiveEmployeeId(null); setActiveSlipId(null) }

  const handleNavigate = (key) => (key === 'dashboard' ? goDashboard() : goList())

  const handleAddEmployee = () => { setActiveEmployeeId(null); setView('form') }
  const handleEditEmployee = (id) => { setActiveEmployeeId(id); setView('form') }
  const handleDeleteEmployee = (id) => {
    if (!confirm('Delete this employee and all their saved slips?')) return
    setEmployees((es) => es.filter((e) => e.id !== id))
    setSlips((ss) => ss.filter((s) => s.employeeId !== id))
  }
  const handleSaveEmployee = (form) => {
    if (activeEmployeeId) {
      setEmployees((es) => es.map((e) => (e.id === activeEmployeeId ? { ...e, ...form } : e)).sort(byCode))
    } else {
      setEmployees((es) => [...es, { id: uid(), ...form }].sort(byCode))
    }
    goList()
  }

  const handleGenerate = (employeeId) => { setActiveEmployeeId(employeeId); setActiveSlipId(null); setView('slip') }
  const handleShowHistory = (employeeId) => { setActiveEmployeeId(employeeId); setView('history') }

  const handleSaveSlip = (data) => {
    const netPay = calcNetPay(data.earnings, data.deductions, data.attendance)

    setSlips((ss) => {
      const existing = ss.find((s) => s.employeeId === activeEmployeeId && s.month === data.month)
      const record = { id: existing?.id ?? uid(), employeeId: activeEmployeeId, ...data, netPay }
      if (existing) return ss.map((s) => (s.id === existing.id ? record : s))
      return [...ss, record]
    })
    alert('Slip saved.')
  }

  const handleOpenSlip = (employeeId, slipId) => {
    setActiveEmployeeId(employeeId)
    setActiveSlipId(slipId)
    setView('slip')
  }
  const handleDeleteSlip = (slipId) => {
    if (!confirm('Delete this saved slip?')) return
    setSlips((ss) => ss.filter((s) => s.id !== slipId))
  }

  const sideActive = view === 'dashboard' ? 'dashboard' : 'list'

  if (!loaded) return <div className="main-content">Loading saved data…</div>

  return (
    <div className="layout">
      <Sidebar active={sideActive} onNavigate={handleNavigate} />
      <div className="main">
        <header className="topbar no-print">
          <h1>{PAGE_TITLES[view]}</h1>
          {view !== 'dashboard' && <button className="link breadcrumb" onClick={goDashboard}>← Dashboard</button>}
        </header>

        <div className="main-content">
          {view === 'dashboard' && (
            <Dashboard
              employees={employees}
              slips={slips}
              onGoEmployees={goList}
              onGenerate={handleGenerate}
              onOpenSlip={handleOpenSlip}
            />
          )}

          {view === 'list' && (
            <>
              <EmployeeList
                employees={employees}
                slips={slips}
                onAdd={handleAddEmployee}
                onEdit={handleEditEmployee}
                onDelete={handleDeleteEmployee}
                onGenerate={handleGenerate}
              />
              {employees.length > 0 && (
                <div className="panel">
                  <div className="panel-head"><h2>Slip History</h2></div>
                  <ul className="history-links">
                    {employees.map((e) => (
                      <li key={e.id}>
                        <button className="link" onClick={() => handleShowHistory(e.id)}>
                          {e.name || e.empCode} — {slips.filter((s) => s.employeeId === e.id).length} slip(s)
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {view === 'form' && (
            <EmployeeForm initial={activeEmployee} onSave={handleSaveEmployee} onCancel={goList} />
          )}

          {view === 'history' && activeEmployee && (
            <SlipHistory
              employee={activeEmployee}
              slips={slips.filter((s) => s.employeeId === activeEmployee.id)}
              onOpen={(slipId) => handleOpenSlip(activeEmployee.id, slipId)}
              onDelete={handleDeleteSlip}
              onBack={goList}
              onNew={() => { setActiveSlipId(null); setView('slip') }}
            />
          )}

          {view === 'slip' && activeEmployee && (
            <Payslip
              employee={activeEmployee}
              initialSlip={activeSlip}
              onSave={handleSaveSlip}
              onBack={() => setView('history')}
            />
          )}
        </div>
      </div>
    </div>
  )
}
