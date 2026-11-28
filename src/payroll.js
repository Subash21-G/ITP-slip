// Days Present is derived, not entered: whatever isn't Paid Leave or LOP
// out of the Working Days is a day physically present.
export function calcDaysPresent(attendance) {
  return Math.max(0, attendance.workingDays - attendance.paidLeave - attendance.lopDays)
}

// If a daily (8 Hrs) rate is set, Basic Pay is derived from it x days present,
// overriding any manually typed Basic value. Days present already excludes
// LOP days here, so calcLop (below) must not deduct LOP a second time.
export function effectiveBasic(earnings, attendance) {
  return attendance.eightHrPay > 0 ? attendance.eightHrPay * calcDaysPresent(attendance) : earnings.basic
}

export function calcOtPay(attendance) {
  return attendance.otHours * attendance.otRate
}

// LOP is deducted pro-rata from the fixed, attendance-linked earnings components —
// only when Basic Pay is a flat manual amount. When Basic Pay is daily-rate driven
// (8 Hrs Pay set), LOP is already excluded via calcDaysPresent, so skip it here.
export function calcLop(earnings, attendance) {
  if (attendance.eightHrPay > 0) return 0
  const payable = earnings.basic + earnings.hra + earnings.conveyance + earnings.specialAllowance
  const perDay = attendance.workingDays > 0 ? payable / attendance.workingDays : 0
  return perDay * attendance.lopDays
}

export function calcGross(earnings, attendance) {
  const basic = effectiveBasic(earnings, attendance)
  const canteenAllowance = earnings.canteenEnabled ? earnings.canteenAllowance : 0
  return basic + earnings.hra + earnings.conveyance + calcOtPay(attendance) +
    earnings.incentive + earnings.specialAllowance + canteenAllowance
}

export function calcPf(deductions, earnings, attendance) {
  return (deductions.pfPercent / 100) * effectiveBasic(earnings, attendance)
}

export function calcTotalDeductions(deductions, earnings, attendance) {
  const canteen = deductions.canteenEnabled ? deductions.canteenDeduction : 0
  return calcPf(deductions, earnings, attendance) + deductions.esi + deductions.loanRecovery +
    canteen + deductions.uniformDeduction + calcLop(earnings, attendance)
}

export function calcNetPay(earnings, deductions, attendance) {
  return calcGross(earnings, attendance) - calcTotalDeductions(deductions, earnings, attendance)
}
