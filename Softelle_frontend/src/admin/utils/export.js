function escapeCell(value) {
  const text = String(value ?? '')
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function toCSV(rows, columns) {
  const header = columns.map((col) => escapeCell(col.label)).join(',')
  const body = rows
    .map((row) =>
      columns
        .map((col) =>
          escapeCell(typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]),
        )
        .join(','),
    )
    .join('\n')
  return `${header}\n${body}`
}

export function toExcel(rows, columns, sheetName = 'Sheet1') {
  const header = columns.map((col) => `<th>${escapeHtml(col.label)}</th>`).join('')
  const body = rows
    .map(
      (row) =>
        `<tr>${columns
          .map((col) => `<td>${escapeHtml(col.accessor ? col.accessor(row) : row[col.accessor] ?? '')}</td>`)
          .join('')}</tr>`,
    )
    .join('')
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>${sheetName}</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table>${header}${body}</table></body></html>`
  return html
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function downloadCSV(rows, columns, filename) {
  const blob = new Blob([toCSV(rows, columns)], {
    type: 'text/csv;charset=utf-8;',
  })
  downloadBlob(blob, filename)
}

export function downloadExcel(rows, columns, filename) {
  const blob = new Blob(['\ufeff', toExcel(rows, columns)], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  })
  downloadBlob(blob, filename)
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
