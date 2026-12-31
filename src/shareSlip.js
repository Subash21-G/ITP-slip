import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

// Turns a rendered .sheet into an A4 PDF and opens the system share menu
// (WhatsApp, email…). Falls back to downloading the PDF where sharing files isn't supported.
// mode 'download' skips the share menu and just saves the PDF.
export async function shareSlipPdf(sheetEl, employee, month, mode = 'share') {
  try {
    const canvas = await html2canvas(sheetEl, {
      scale: 2,
      backgroundColor: '#ffffff',
      ignoreElements: (el) => el.classList?.contains('no-print') || el.classList?.contains('hint-auto'),
      // Swap form fields for plain text in the copy, so the PDF reads like the printed slip.
      onclone: (doc) => doc.querySelectorAll('.sheet input, .sheet select').forEach((el) => {
        if (el.type === 'checkbox') return el.remove()
        const span = doc.createElement('span')
        span.textContent = el.tagName === 'SELECT' ? el.selectedOptions[0]?.text ?? '' : el.value || el.placeholder
        el.replaceWith(span)
      }),
    })
    // Fit the snapshot inside an A4 page with a 10 mm margin, centred.
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
    const scale = Math.min(190 / canvas.width, 277 / canvas.height)
    const w = canvas.width * scale
    const h = canvas.height * scale
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', (210 - w) / 2, 10, w, h)
    const blob = pdf.output('blob')
    const name = `Payslip-${employee.empCode || employee.name}-${month || 'draft'}.pdf`.replace(/\s+/g, '-')
    const file = new File([blob], name, { type: 'application/pdf' })
    const download = () => {
      // Use a binary download so browsers do not open their inline PDF viewer.
      // Keep the PDF MIME type above for native file sharing.
      const downloadBlob = new Blob([blob], { type: 'application/octet-stream' })
      const url = URL.createObjectURL(downloadBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      // If a browser ignores `download`, it must not replace the app page.
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
      a.hidden = true
      document.body.appendChild(a)
      try {
        a.click()
      } finally {
        a.remove()
        // Allow the browser to consume the URL before releasing it.
        setTimeout(() => URL.revokeObjectURL(url), 60000)
      }
      if (mode === 'share') alert(`Saved ${name} to your Downloads. Attach it in WhatsApp or any social app.`)
    }
    if (mode === 'download' || !navigator.canShare?.({ files: [file] })) return download()
    try {
      await navigator.share({ files: [file], title: `Salary Slip ${month}` })
    } catch (e) {
      // NotAllowedError = the browser's ~5 s click window ran out while the PDF was built.
      if (e.name === 'NotAllowedError') return download()
      throw e
    }
  } catch (e) {
    if (e.name !== 'AbortError') alert('Could not create the slip PDF: ' + e.message) // AbortError = user closed the share menu
  }
}
