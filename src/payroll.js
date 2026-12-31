// Days Present is derived, not entered: whatever isn't Paid Leave or LOP
// out of the Working Days is a day physically present.
export function calcDaysPresent(attendance) {
  return Math.max(0, attendance.workingDays - attendance.paidLeave - attendance.lopDays)
}

// OT rate is one hour of the 8 Hrs Pay: Basic ÷ Working Days ÷ 8.
export function calcOtRate(earnings, attendance) {
  return attendance.workingDays > 0 ? earnings.basic / attendance.workingDays / 8 : 0
}

export function calcOtPay(earnings, attendance) {
  return Math.round(attendance.otHours * calcOtRate(earnings, attendance))
}

// LOP is deducted pro-rata from the fixed, attendance-linked earnings components.
// Basic Pay is the full month (8 Hrs Pay x Working Days), so absences come off here.
export function calcLop(earnings, attendance) {
  const payable = earnings.basic + earnings.specialAllowance
  const perDay = attendance.workingDays > 0 ? payable / attendance.workingDays : 0
  return Math.round(perDay * attendance.lopDays)
}

export function calcGross(earnings, attendance) {
  const canteenAllowance = earnings.canteenEnabled ? earnings.canteenAllowance : 0
  return earnings.basic + calcOtPay(earnings, attendance) +
    earnings.incentive + earnings.specialAllowance + canteenAllowance
}

export function calcTotalDeductions(deductions, earnings, attendance) {
  return deductions.loanRecovery + calcLop(earnings, attendance)
}

export function calcNetPay(earnings, deductions, attendance) {
  return Math.round(calcGross(earnings, attendance) - calcTotalDeductions(deductions, earnings, attendance))
}

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const CURRENT_YEAR = new Date().getFullYear()
export const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - 2 + i)

// monthIndex 0 = January; day 0 of the next month is the last day of this one (handles leap years).
export function daysInMonth(monthIndex, year) {
  return new Date(year, monthIndex + 1, 0).getDate()
}

// Weekly off is Sunday: count Sundays in the chosen month.
export function countSundays(monthIndex, year) {
  const days = daysInMonth(monthIndex, year)
  let n = 0
  for (let d = 1; d <= days; d++) if (new Date(year, monthIndex, d).getDay() === 0) n++
  return n
}
