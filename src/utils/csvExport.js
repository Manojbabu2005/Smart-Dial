import { normalizeIndianMobile } from './formatNumber.js';

/**
 * Neutralizes spreadsheet formula injection for untrusted text fields (like notes)
 * and wraps fields containing commas, quotes, or newlines per RFC 4180.
 */
export function escapeCsvCell(value, neutralizeFormula = true) {
  let str = String(value ?? '');
  if (neutralizeFormula && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Formats an ISO timestamp into a readable local date/time string for CSV reports.
 */
export function formatCsvTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return String(isoString);
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

/**
 * Serializes call history records into a CSV string.
 */
export function buildCallHistoryCsv(records = []) {
  const headers = [
    'Serial No',
    'Customer Number',
    'Call Status',
    'Call Outcome',
    'Updated At',
    'Notes',
  ];

  const rows = records.map((record, index) => {
    const { normalized } = normalizeIndianMobile(record.number);
    const displayNumber = normalized || String(record.number ?? '');
    return [
      escapeCsvCell(index + 1, false),
      escapeCsvCell(displayNumber, false),
      escapeCsvCell(record.callingStatus || 'completed', false),
      escapeCsvCell(record.outcome || 'No Outcome', false),
      escapeCsvCell(formatCsvTimestamp(record.updatedAt), false),
      escapeCsvCell(record.notes || '', true),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\r\n');
}

/**
 * Triggers a browser download of the serialized CSV file.
 */
export function downloadCallHistoryCsv(records = [], filenamePrefix = 'smartdial-call-history') {
  const csv = buildCallHistoryCsv(records);
  const dateTag = new Date().toISOString().slice(0, 10);
  const filename = `${filenamePrefix}-${dateTag}.csv`;

  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
