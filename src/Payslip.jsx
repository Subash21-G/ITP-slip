import { useMemo, useState } from 'react'
import { numberToWords } from './numberToWords.js'
import { calcOtPay, calcLop, calcGross, calcPf, calcTotalDeductions, effectiveBasic, calcDaysPresent } from './payroll.js'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - 2 + i)

const initialAttendance = { workingDays: 26, paidLeave: 0, lopDays: 0, otHours: 0, otRate: 0, eightHrPay: 0 }
const initialEarnings = { basic: 0, hra: 0, conveyance: 0, incentive: 0, specialAllowance: 0, canteenEnabled: false, canteenAllowance: 0 }
const initialDeductions = { pfPercent: 0, esi: 0, loanRecovery: 0, canteenEnabled: false, canteenDeduction: 0, uniformDeduction: 0 }

const inr = (n) =>
  '₹ ' + (Number.isFinite(n) ? n : 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Shows blank instead of a literal 0 and selects-all on focus, so typing a
// value replaces it instead of inserting next to the placeholder zero.
function NumberInput({ value, onChange, className, disabled }) {
  return (
    <input
      type="number"
      className={className}
      placeholder="0"
      value={value === 0 ? '' : value}
      disabled={disabled}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
    />
  )
}

function AmountRow({ label, note, value, onChange }) {
  return (
    <tr>
      <td>{label}{note && <span className="editable"> ({note})</span>}</td>
      <td className="amt"><NumberInput value={value} onChange={onChange} /></td>
    </tr>
  )
}

export default function Payslip({ employee, initialSlip, onSave, onBack }) {
  const [monthName, year] = (initialSlip?.month ?? '').split(' ')
  const [selMonth, setSelMonth] = useState(MONTHS.includes(monthName) ? monthName : '')
  const [selYear, setSelYear] = useState(YEARS.includes(Number(year)) ? Number(year) : '')
  const [payMode, setPayMode] = useState(initialSlip?.payMode ?? 'Bank Transfer')
  const [attendance, setAttendance] = useState({ ...initialAttendance, ...(initialSlip?.attendance ?? {}) })
  const [earnings, setEarnings] = useState({ ...initialEarnings, ...(initialSlip?.earnings ?? {}) })
  const [deductions, setDeductions] = useState({ ...initialDeductions, ...(initialSlip?.deductions ?? {}) })

  const setA = (key) => (val) => setAttendance((a) => ({ ...a, [key]: val }))
  const setEarn = (key) => (val) => setEarnings((e) => ({ ...e, [key]: val }))
  const setDed = (key) => (val) => setDeductions((d) => ({ ...d, [key]: val }))

  const otPay = calcOtPay(attendance)
  const daysPresent = calcDaysPresent(attendance)
  const basicIsAuto = attendance.eightHrPay > 0
  const basicDisplay = effectiveBasic(earnings, attendance)
  const lopDeduction = useMemo(() => calcLop(earnings, attendance), [earnings, attendance])
  const gross = useMemo(() => calcGross(earnings, attendance), [earnings, attendance])
  const pfAmount = calcPf(deductions, earnings, attendance)
  const totalDeductions = useMemo(() => calcTotalDeductions(deductions, earnings, attendance), [deductions, earnings, attendance])

  const netPay = gross - totalDeductions
  const netPayWords = `Rupees ${numberToWords(netPay)} Only`
  const month = selMonth && selYear ? `${selMonth} ${selYear}` : ''

  const handleSave = () => {
    if (!month) { alert('Please select the month and year before saving.'); return }
    onSave({ month, payMode, attendance, earnings, deductions })
  }

  return (
    <div className="sheet">
      <div className="toolbar no-print">
        <button className="btn secondary" onClick={onBack}>← Back</button>
        <button className="btn" onClick={handleSave}>Save Slip</button>
        <button className="btn" onClick={() => window.print()}>Print / Save as PDF</button>
      </div>

      <div className="header">
        <div className="logo-box">ITP</div>
        <div className="company-info">
          <h1>INDHRA TURNING POINT</h1>
          <p>Precision Turning &amp; Machining Works</p>
          <p>[Plant / Registered Address, City, State, PIN] | GSTIN: <span className="editable">[GSTIN]</span></p>
          <p>Phone: <span className="editable">[Phone]</span> | Email: <span className="editable">[Email]</span></p>
        </div>
        <div className="doc-title">
          <h2>Salary Slip</h2>
          <div className="month">
            For the month of
            <div className="month-select">
              <select value={selMonth} onChange={(e) => setSelMonth(e.target.value)}>
                <option value="" disabled>Month</option>
                {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={selYear} onChange={(e) => setSelYear(Number(e.target.value))}>
                <option value="" disabled>Year</option>
                {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="section-title">Employee Details</div>
      <table className="info">
        <tr>
          <td className="label">Employee Code</td><td className="value">{employee.empCode}</td>
          <td className="label">Employee Name</td><td className="value">{employee.name}</td>
        </tr>
        <tr>
          <td className="label">Designation</td><td className="value">{employee.designation}</td>
          <td className="label">Department</td><td className="value">{employee.department}</td>
        </tr>
        <tr>
          <td className="label">Date of Joining</td><td className="value">{employee.doj}</td>
          <td className="label">PF / UAN Number</td><td className="value">{employee.uan}</td>
        </tr>
        <tr>
          <td className="label">ESI Number</td><td className="value">{employee.esiNo}</td>
          <td className="label">PAN</td><td className="value">{employee.pan}</td>
        </tr>
        <tr>
          <td className="label">Bank Account No.</td><td className="value">{employee.bankAccount}</td>
          <td className="label">Bank Name &amp; IFSC</td><td className="value">{employee.bankIfsc}</td>
        </tr>
      </table>

      <div className="section-title">Attendance</div>
      <table className="info">
        <tr>
          <td className="label">Total Working Days</td>
          <td className="value"><NumberInput value={attendance.workingDays} onChange={setA('workingDays')} /></td>
          <td className="label">Days Present <span className="hint-auto">(auto)</span></td>
          <td className="value readonly">{daysPresent}</td>
        </tr>
        <tr>
          <td className="label">Paid Leave / Weekly Off</td>
          <td className="value"><NumberInput value={attendance.paidLeave} onChange={setA('paidLeave')} /></td>
          <td className="label">Loss of Pay (LOP) Days</td>
          <td className="value"><NumberInput value={attendance.lopDays} onChange={setA('lopDays')} /></td>
        </tr>
        <tr>
          <td className="label">Overtime (OT) Hours</td>
          <td className="value"><NumberInput value={attendance.otHours} onChange={setA('otHours')} /></td>
          <td className="label">OT Rate (₹/hr)</td>
          <td className="value"><NumberInput value={attendance.otRate} onChange={setA('otRate')} /></td>
        </tr>
        <tr>
          <td className="label">8 Hrs Pay (₹/day) <span className="hint-auto">— drives Basic Pay</span></td>
          <td className="value"><NumberInput value={attendance.eightHrPay} onChange={setA('eightHrPay')} /></td>
          <td className="label">&nbsp;</td>
          <td className="value">&nbsp;</td>
        </tr>
      </table>

      <div className="section-title">Earnings &amp; Deductions</div>
      <div className="columns">
        <div>
          <table className="pay">
            <tr><th colSpan="2">Earnings</th></tr>
            <tr>
              <td>
                Basic Pay
                {basicIsAuto && <span className="hint-auto"> (auto: 8 Hrs Pay × Days Present)</span>}
              </td>
              <td className="amt">
                {basicIsAuto
                  ? <span className="readonly">{inr(basicDisplay)}</span>
                  : <NumberInput value={earnings.basic} onChange={setEarn('basic')} />}
              </td>
            </tr>
            <AmountRow label="House Rent Allowance (HRA)" value={earnings.hra} onChange={setEarn('hra')} />
            <AmountRow label="Conveyance / Transport Allowance" value={earnings.conveyance} onChange={setEarn('conveyance')} />
            <tr><td>Overtime Pay (OT hrs × OT rate)</td><td className="amt readonly">{inr(otPay)}</td></tr>
            <AmountRow label="Production / Performance Incentive" value={earnings.incentive} onChange={setEarn('incentive')} />
            <AmountRow label="Special Allowance" value={earnings.specialAllowance} onChange={setEarn('specialAllowance')} />
            <tr>
              <td>
                <label className="row-checkbox">
                  <input type="checkbox" checked={earnings.canteenEnabled} onChange={(e) => setEarn('canteenEnabled')(e.target.checked)} />
                  Canteen Allowance
                </label>
              </td>
              <td className="amt">
                <NumberInput value={earnings.canteenAllowance} disabled={!earnings.canteenEnabled} onChange={setEarn('canteenAllowance')} />
              </td>
            </tr>
            <tr className="total"><td>Gross Earnings (A)</td><td className="amt">{inr(gross)}</td></tr>
          </table>
        </div>
        <div>
          <table className="pay">
            <tr><th colSpan="2">Deductions</th></tr>
            <tr>
              <td>
                Provident Fund (PF) —{' '}
                <NumberInput className="inline-percent" value={deductions.pfPercent} onChange={setDed('pfPercent')} />% of Basic
              </td>
              <td className="amt readonly">{inr(pfAmount)}</td>
            </tr>
            <AmountRow label="ESI" note="as per threshold" value={deductions.esi} onChange={setDed('esi')} />
            <AmountRow label="Loan / Advance Recovery" value={deductions.loanRecovery} onChange={setDed('loanRecovery')} />
            <tr>
              <td>
                <label className="row-checkbox">
                  <input type="checkbox" checked={deductions.canteenEnabled} onChange={(e) => setDed('canteenEnabled')(e.target.checked)} />
                  Canteen Deduction
                </label>
              </td>
              <td className="amt">
                <NumberInput value={deductions.canteenDeduction} disabled={!deductions.canteenEnabled} onChange={setDed('canteenDeduction')} />
              </td>
            </tr>
            <AmountRow label="Uniform Deduction" value={deductions.uniformDeduction} onChange={setDed('uniformDeduction')} />
            <tr>
              <td>Loss of Pay <span className="hint-auto">(auto, from LOP days)</span></td>
              <td className="amt readonly">{inr(lopDeduction)}</td>
            </tr>
            <tr className="total"><td>Total Deductions (B)</td><td className="amt">{inr(totalDeductions)}</td></tr>
          </table>
        </div>
      </div>

      <div className="netpay">
        <div>
          <div className="amount">Net Pay (A − B): {inr(netPay)}</div>
          <div className="pay-mode">
            Mode of Payment:{' '}
            <select value={payMode} onChange={(e) => setPayMode(e.target.value)}>
              <option>Bank Transfer</option><option>Cash</option><option>Cheque</option>
            </select>
          </div>
        </div>
        <div className="words">Amount in Words: {netPayWords}</div>
      </div>

      <div className="footer">
        <div className="sig-block"><div className="sig-line">Authorized Signatory</div></div>
        <div className="sig-block"><div className="sig-line">Employee Signature</div></div>
      </div>

      <div className="notes">
        <p>This document is confidential and intended only for the named employee.</p>
        <p>Generated on: {new Date().toLocaleDateString('en-IN')}</p>
        <p>Note: PF/ESI figures and percentages must be set per the employee's actual wage structure and applicable statutory rules.</p>
      </div>
    </div>
  )
}
