/**
 * Spreadsheet downloads for the shop owner. Anything a visitor typed ends up in these files, so a cell that starts with
 * `=`, `+`, `-`, `@` (or a tab or carriage return) gets a leading apostrophe: Excel and Google Sheets then show it as
 * plain text instead of running it as a formula.
 */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

/** The leading byte order mark makes Excel read the file as UTF-8, so Urdu names and addresses are not scrambled. */
export function toCsv(header: string[], rows: (string | number)[][]): string {
  return "\uFEFF" + [header.join(","), ...rows.map((row) => row.map(csvCell).join(","))].join("\r\n") + "\r\n";
}
