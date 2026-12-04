// Days Present is derived, not entered: whatever isn't Paid Leave or LOP
// out of the Working Days is a day physically present.
export function calcDaysPresent(attendance) {
  return Math.max(0, attendance.workingDays - attendance.paidLeave - attendance.lopDays)
}

export function calcOtPay(attendance) {
  return attendance.otHours * attendance.otRate
}

// LOP is deducted pro-rata from the fixed, attendance-linked earnings components.
// Basic Pay is the full month (8 Hrs Pay x Working Days), so absences come off here.
export function calcLop(earnings, attendance) {
  const payable = earnings.basic + earnings.hra + earnings.conveyance + earnings.specialAllowance
  const perDay = attendance.workingDays > 0 ? payable / attendance.workingDays : 0
  return perDay * attendance.lopDays
}

export function calcGross(earnings, attendance) {
  const canteenAllowance = earnings.canteenEnabled ? earnings.canteenAllowance : 0
  return earnings.basic + earnings.hra + earnings.conveyance + calcOtPay(attendance) +
    earnings.incentive + earnings.specialAllowance + canteenAllowance
}

export function calcPf(deductions, earnings, attendance) {
  return (deductions.pfPercent / 100) * earnings.basic
}

export function calcTotalDeductions(deductions, earnings, attendance) {
  const canteen = deductions.canteenEnabled ? deductions.canteenDeduction : 0
  return calcPf(deductions, earnings, attendance) + deductions.esi + deductions.loanRecovery +
    canteen + deductions.uniformDeduction + calcLop(earnings, attendance)
}

export function calcNetPay(earnings, deductions, attendance) {
  return calcGross(earnings, attendance) - calcTotalDeductions(deductions, earnings, attendance)
}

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
