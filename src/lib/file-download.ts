"use client"

type CellValue = string | number | boolean | null | undefined

function escapeCsvValue(value: CellValue) {
  if (value === null || value === undefined) {
    return ""
  }

  const normalized = String(value).replace(/"/g, '""')
  return /[",\n]/.test(normalized) ? `"${normalized}"` : normalized
}

export function downloadTextFile(
  fileName: string,
  content: string,
  mimeType = "text/plain;charset=utf-8"
) {
  if (typeof window === "undefined") {
    return
  }

  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()

  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function downloadCsvFile(
  fileName: string,
  headers: string[],
  rows: CellValue[][]
) {
  const csv = [headers, ...rows]
    .map((row) => row.map((value) => escapeCsvValue(value)).join(","))
    .join("\n")

  downloadTextFile(fileName, csv, "text/csv;charset=utf-8")
}
