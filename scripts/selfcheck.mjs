import assert from 'node:assert/strict'
import { calcOtPay, calcOtRate, calcLop, calcGross, calcTotalDeductions, calcNetPay, calcDaysPresent, countSundays, daysInMonth } from '../src/payroll.js'

const attendance = { workingDays: 26, paidLeave: 0, lopDays: 2, otHours: 10 }
const earnings = {
  basic: 10400, incentive: 500, specialAllowance: 500, // basic = 400/day x 26 days -> OT 50/hr
  canteenEnabled: true, canteenAllowance: 200,
}
const deductions = { loanRecovery: 300 }

// Days Present = Working Days - Paid Leave - LOP Days
assert.equal(calcDaysPresent(attendance), 24, 'Days Present should be Working Days minus Paid Leave and LOP')
assert.equal(calcDaysPresent({ ...attendance, paidLeave: 1, lopDays: 30 }), 0, 'Days Present should never go negative')

// OT rate = 8 Hrs Pay / 8; OT pay = hours x that rate
assert.equal(calcOtRate(earnings, attendance), 50, 'OT rate should be one hour of the 8 Hrs Pay')
assert.equal(calcOtPay(earnings, attendance), 500, 'OT pay should be hours x OT rate')
assert.equal(calcOtRate(earnings, { ...attendance, workingDays: 0 }), 0, 'No working days means no OT rate')
// 650/day -> 81.25/hr; 3 hrs = 243.75 -> rounds to 244
assert.equal(calcOtPay({ basic: 650 * 26 }, { ...attendance, otHours: 3 }), 244, 'OT pay should round to the nearest rupee')

// LOP: pro-rated from fixed payable components over working days
const payable = earnings.basic + earnings.specialAllowance
const expectedLop = Math.round((payable / attendance.workingDays) * attendance.lopDays) // 10900/26*2 = 838.46 -> 838
assert.equal(expectedLop, 838, 'LOP should round to the nearest rupee')
assert.equal(calcLop(earnings, attendance), expectedLop, 'LOP should be pro-rated from payable earnings')

// Gross includes OT + enabled canteen allowance, excludes LOP
const expectedGross = earnings.basic + 500 + earnings.incentive + earnings.specialAllowance + earnings.canteenAllowance
assert.equal(calcGross(earnings, attendance), expectedGross, 'Gross should sum earnings + OT + enabled canteen allowance')

// Total deductions = loan + LOP
const expectedDeductions = 300 + expectedLop
assert.equal(calcTotalDeductions(deductions, earnings, attendance), expectedDeductions, 'Total deductions mismatch')

// Net pay = gross - deductions
assert.equal(calcNetPay(earnings, deductions, attendance), expectedGross - expectedDeductions, 'Net pay mismatch')

// Disabling the canteen allowance should drop it from gross
const disabled = { ...earnings, canteenEnabled: false }
assert.equal(calcGross(disabled, attendance), expectedGross - earnings.canteenAllowance, 'Disabled canteen allowance must not count in gross')

// Typing a daily rate stores Basic as rate x Working Days, and LOP still comes off it
const dailyRateEarnings = { ...earnings, basic: 600 * attendance.workingDays }
assert.equal(calcGross(dailyRateEarnings, attendance) - calcGross(earnings, attendance), (600 * 26 - earnings.basic) + 10 * (600 / 8 - 50), 'Basic and OT from 8 Hrs Pay should flow into gross')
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
