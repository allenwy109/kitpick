export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false,
    closed = false;
  const field = () => {
    row.push(cell);
    cell = "";
    closed = false;
  };
  const finish = () => {
    field();
    if (row.some((v) => v.trim())) rows.push(row);
    row = [];
  };
  const s = input.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (s[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (c === ",") field();
    else if (c === "\r" || c === "\n") {
      finish();
      if (c === "\r" && s[i + 1] === "\n") i++;
    } else if (c === '"' && !cell && !closed) quoted = true;
    else if (closed || c === '"')
      throw Error("Invalid CSV quoting near record " + (rows.length + 1));
    else cell += c;
  }
  if (quoted) throw Error("Unclosed quoted CSV field");
  finish();
  return rows;
}
type Cell = string | number;
export const cleanText = (s: string) => s.replace(/[\u2013\u2014]/g, "-");
export function sanitizeCsvCell(value: Cell) {
  const s = cleanText(String(value));
  return /^\s*[=+@\t\r\n-]/.test(s) ? "'" + s : s;
}
export function serializeCsv(rows: Cell[][]) {
  return rows
    .map((row) =>
      row
        .map((value) => {
          const s = sanitizeCsvCell(value);
          return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
        })
        .join(","),
    )
    .join("\r\n");
}
