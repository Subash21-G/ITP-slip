import { useMemo, useState } from 'react'
import { numberToWords } from './numberToWords.js'
import { calcOtPay, calcLop, calcGross, calcPf, calcTotalDeductions, calcDaysPresent, countSundays, daysInMonth } from './payroll.js'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - 2 + i)

const initialAttendance = { workingDays: 30, paidLeave: 0, lopDays: 0, otHours: 0, otRate: 0 }
const initialEarnings = { basic: 0, hra: 0, conveyance: 0, incentive: 0, specialAllowance: 0, canteenEnabled: false, canteenDays: 0, canteenRate: 0, canteenAllowance: 0 }
const initialDeductions = { pfPercent: 0, esi: 0, loanRecovery: 0, canteenEnabled: false, canteenDeduction: 0, uniformDeduction: 0 }

const round2 = (n) => Math.round(n * 100) / 100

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
  // 8 Hrs Pay is no longer stored: it is Basic ÷ Working Days. Older slips stored it
  // as the source of Basic, so turn it into the monthly Basic once on load.
  const { eightHrPay: oldRate = 0, ...savedAttendance } = initialSlip?.attendance ?? {}
  const [attendance, setAttendance] = useState({ ...initialAttendance, ...savedAttendance })
  const [earnings, setEarnings] = useState(() => {
    const e = { ...initialEarnings, ...(initialSlip?.earnings ?? {}) }
    if (oldRate > 0) e.basic = round2(oldRate * (savedAttendance.workingDays ?? initialAttendance.workingDays))
    return e
  })
  const [deductions, setDeductions] = useState({ ...initialDeductions, ...(initialSlip?.deductions ?? {}) })

  const setA = (key) => (val) => setAttendance((a) => ({ ...a, [key]: val }))
  const setEarn = (key) => (val) => setEarnings((e) => ({ ...e, [key]: val }))
  const setDed = (key) => (val) => setDeductions((d) => ({ ...d, [key]: val }))
  // Canteen Allowance = days x rate; the total is stored so payroll maths and old slips stay as they were.
  const setCanteen = (days, rate) =>
    setEarnings((e) => ({ ...e, canteenDays: days, canteenRate: rate, canteenAllowance: round2(days * rate) }))

  // Picking a month fills Working Days (28-31) and Weekly Off (Sundays); both stay editable.
  const pickMonth = (m, y) => {
    setSelMonth(m)
    setSelYear(y)
    if (!m || !y) return
    const i = MONTHS.indexOf(m)
    setAttendance((a) => ({ ...a, workingDays: daysInMonth(i, y), paidLeave: countSundays(i, y) }))
  }

  const otPay = calcOtPay(attendance)
  const daysPresent = calcDaysPresent(attendance)
  // Basic Pay and 8 Hrs Pay are one number shown two ways, linked by Working Days.
  const dailyRate = attendance.workingDays > 0 ? round2(earnings.basic / attendance.workingDays) : 0
  const setDailyRate = (v) => setEarn('basic')(round2(v * attendance.workingDays))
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
        <img className="logo-box" src="/logo.png" alt="Indhra Turning Point logo" />
        <div className="company-info">
          <h1>INDHRA TURNING POINT</h1>
          <p>Shed No.01 SyNo.252/1C, Door No.5/70-7 Vasantham Nagar,<br />Opp. Saraswathi Layout, Sipcot-I Begepalli, Hosur-635126</p>
          <p>Phone: <strong>9843162573, 8754364555</strong> | Email: <strong>indhraturningpoint@gmail.com</strong></p>
          <p>GSTIN: <strong>33APXPP4336G1ZI</strong> | State: 33-Tamil Nadu</p>
        </div>
        <div className="doc-title">
          <h2>Salary Slip</h2>
          <div className="month">
            For the month of
            <div className="month-select">
              <select value={selMonth} onChange={(e) => pickMonth(e.target.value, selYear)}>
                <option value="" disabled>Month</option>
                {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <select value={selYear} onChange={(e) => pickMonth(selMonth, Number(e.target.value))}>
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
          <td className="label">8 Hrs Pay (₹/day) <span className="hint-auto">— linked to Basic Pay</span></td>
          <td className="value"><NumberInput value={dailyRate} onChange={setDailyRate} /></td>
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
                <span className="hint-auto"> (8 Hrs Pay × Working Days)</span>
              </td>
              <td className="amt"><NumberInput value={earnings.basic} onChange={setEarn('basic')} /></td>
            </tr>
            <AmountRow label="House Rent Allowance (HRA)" value={earnings.hra} onChange={setEarn('hra')} />
            <AmountRow label="Conveyance / Transport Allowance" value={earnings.conveyance} onChange={setEarn('conveyance')} />
            <tr><td>Overtime Pay (OT hrs × OT rate)</td><td className="amt readonly">{inr(otPay)}</td></tr>
            <AmountRow label="Production / Performance Incentive" value={earnings.incentive} onChange={setEarn('incentive')} />
            <AmountRow label="Special Allowance" value={earnings.specialAllowance} onChange={setEarn('specialAllowance')} />
            <tr>
              <td>
                <div className="row-checkbox">
                  <label className="row-checkbox">
                    <input type="checkbox" checked={earnings.canteenEnabled} onChange={(e) => setEarn('canteenEnabled')(e.target.checked)} />
                    Canteen Allowance
                  </label>
                  <span className="nowrap no-print">
                    <NumberInput className="inline-percent" value={earnings.canteenDays} disabled={!earnings.canteenEnabled} onChange={(v) => setCanteen(v, earnings.canteenRate)} /> days × ₹
                    <NumberInput className="inline-percent" value={earnings.canteenRate} disabled={!earnings.canteenEnabled} onChange={(v) => setCanteen(earnings.canteenDays, v)} />
                  </span>
                </div>
              </td>
              <td className="amt readonly">{inr(earnings.canteenAllowance)}</td>
            </tr>
            <tr className="total"><td>Gross Earnings (A)</td><td className="amt">{inr(gross)}</td></tr>
          </table>
        </div>
        <div>
          <table className="pay">
            <tr><th colSpan="2">Deductions</th></tr>
            <tr>
              <td className="nowrap">
                PF @{' '}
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
