import assert from 'node:assert/strict'
import { calcOtPay, calcLop, calcGross, calcPf, calcTotalDeductions, calcNetPay, calcDaysPresent, countSundays, daysInMonth } from '../src/payroll.js'

const attendance = { workingDays: 26, paidLeave: 0, lopDays: 2, otHours: 10, otRate: 50 }
const earnings = {
  basic: 15000, hra: 3000, conveyance: 1000, incentive: 500, specialAllowance: 500,
  canteenEnabled: true, canteenAllowance: 200,
}
const deductions = {
  pfPercent: 12, esi: 150, loanRecovery: 300,
  canteenEnabled: true, canteenDeduction: 400, uniformDeduction: 100,
}

// Days Present = Working Days - Paid Leave - LOP Days
assert.equal(calcDaysPresent(attendance), 24, 'Days Present should be Working Days minus Paid Leave and LOP')
assert.equal(calcDaysPresent({ ...attendance, paidLeave: 1, lopDays: 30 }), 0, 'Days Present should never go negative')

// OT pay: hours x rate
assert.equal(calcOtPay(attendance), 500, 'OT pay should be hours x rate')

// LOP: pro-rated from fixed payable components over working days (manual Basic Pay only)
const payable = earnings.basic + earnings.hra + earnings.conveyance + earnings.specialAllowance // 19000
const expectedLop = (payable / attendance.workingDays) * attendance.lopDays // 19000/26*2
assert.equal(calcLop(earnings, attendance), expectedLop, 'LOP should be pro-rated from payable earnings')

// Gross includes OT + enabled canteen allowance, excludes LOP
const expectedGross = earnings.basic + earnings.hra + earnings.conveyance + 500 + earnings.incentive + earnings.specialAllowance + earnings.canteenAllowance
assert.equal(calcGross(earnings, attendance), expectedGross, 'Gross should sum earnings + OT + enabled canteen allowance')

// PF is % of basic only
assert.equal(calcPf(deductions, earnings, attendance), 1800, 'PF should be pfPercent% of basic')

// Total deductions = PF + ESI + loan + enabled canteen + uniform + LOP
const expectedDeductions = 1800 + 150 + 300 + 400 + 100 + expectedLop
assert.equal(calcTotalDeductions(deductions, earnings, attendance), expectedDeductions, 'Total deductions mismatch')

// Net pay = gross - deductions
assert.equal(calcNetPay(earnings, deductions, attendance), expectedGross - expectedDeductions, 'Net pay mismatch')

// Disabling the canteen toggles should drop them from both totals
const disabled = { ...earnings, canteenEnabled: false }
assert.equal(calcGross(disabled, attendance), expectedGross - earnings.canteenAllowance, 'Disabled canteen allowance must not count in gross')
const disabledDed = { ...deductions, canteenEnabled: false }
assert.equal(calcTotalDeductions(disabledDed, earnings, attendance), expectedDeductions - 400, 'Disabled canteen deduction must not count in total')

// Typing a daily rate stores Basic as rate x Working Days, and LOP still comes off it
const dailyRateEarnings = { ...earnings, basic: 600 * attendance.workingDays }
assert.equal(calcGross(dailyRateEarnings, attendance) - calcGross(earnings, attendance), 600 * 26 - earnings.basic, 'Basic from 8 Hrs Pay should flow into gross')
assert.ok(calcLop(dailyRateEarnings, attendance) > 0, 'LOP must still be deducted when Basic comes from 8 Hrs Pay')

// Weekly off auto-fill: Nov 2026 starts on a Sunday (5), Dec 2026 has 4, Feb 2026 has 4
assert.equal(countSundays(10, 2026), 5, 'November 2026 has 5 Sundays')
assert.equal(countSundays(11, 2026), 4, 'December 2026 has 4 Sundays')
assert.equal(countSundays(1, 2026), 4, 'February 2026 has 4 Sundays')

// Working days follow the calendar, including leap years
assert.equal(daysInMonth(1, 2026), 28, 'February 2026 has 28 days')
assert.equal(daysInMonth(1, 2028), 29, 'February 2028 is a leap month')
assert.equal(daysInMonth(10, 2026), 30, 'November has 30 days')
assert.equal(daysInMonth(11, 2026), 31, 'December has 31 days')

console.log('payroll self-check: all assertions passed')
