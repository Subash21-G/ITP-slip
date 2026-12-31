import { useEffect, useRef, useState } from 'react'
import Payslip from './Payslip.jsx'
import { shareSlipPdf } from './shareSlip.js'

export default function SavedSlipActions({ employee, slip }) {
  const [mode, setMode] = useState(null)
  const hiddenRef = useRef(null)

  useEffect(() => {
    if (!mode) return
    shareSlipPdf(hiddenRef.current.querySelector('.sheet'), employee, slip.month, mode)
      .finally(() => setMode(null))
  }, [mode, employee, slip])

  return (
    <>
      {['share', 'download'].map((action) => (
        <button
          key={action}
          className="link"
          disabled={!employee || mode !== null}
          onClick={() => setMode(action)}
          title={`${action === 'share' ? 'Share' : 'Download'} ${slip.month} slip as PDF`}
        >
          {mode === action ? 'Preparing…' : action === 'share' ? 'Share' : 'Download PDF'}
        </button>
      ))}
      {mode && (
        <div ref={hiddenRef} className="offscreen" aria-hidden="true" inert="">
          <Payslip key={slip.id} employee={employee} initialSlip={slip} onSave={() => {}} onBack={() => {}} />
        </div>
      )}
    </>
  )
}
