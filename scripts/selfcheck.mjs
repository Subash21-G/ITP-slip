import assert from 'node:assert/strict'
import { calcOtPay, calcLop, calcGross, calcPf, calcTotalDeductions, calcNetPay, effectiveBasic, calcDaysPresent } from '../src/payroll.js'

const attendance = { workingDays: 26, paidLeave: 0, lopDays: 2, otHours: 10, otRate: 50, eightHrPay: 0 }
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

// 8 Hrs Pay, when set, overrides Basic Pay with daily-rate x derived days present
const withDailyRate = { ...attendance, eightHrPay: 600 }
assert.equal(effectiveBasic(earnings, withDailyRate), 600 * calcDaysPresent(attendance), '8 Hrs Pay should drive Basic Pay off derived Days Present')
assert.equal(effectiveBasic(earnings, attendance), earnings.basic, 'Basic Pay should stay manual when 8 Hrs Pay is unset')

// LOP must not be double-deducted once 8 Hrs Pay already excludes LOP days from Basic Pay
assert.equal(calcLop(earnings, withDailyRate), 0, 'LOP deduction should be skipped once 8 Hrs Pay already excludes LOP days')

const grossWithDailyRate = calcGross(earnings, withDailyRate)
assert.equal(
  grossWithDailyRate,
  600 * calcDaysPresent(attendance) + earnings.hra + earnings.conveyance + 500 + earnings.incentive + earnings.specialAllowance + earnings.canteenAllowance,
  'Gross should reflect the auto-derived Basic Pay once 8 Hrs Pay is set'
)

console.log('payroll self-check: all assertions passed')
