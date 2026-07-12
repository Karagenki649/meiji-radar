/** Minimal RFC-4180-style CSV reader used by the checked-in data build. */
export function parseCsv(input: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;

  const text = input.replace(/^\uFEFF/, "");
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        value += character;
      }
      continue;
    }

    if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      row.push(value.trim());
      value = "";
    } else if (character === "\n") {
      row.push(value.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      value = "";
    } else if (character !== "\r") {
      value += character;
    }
  }

  if (quoted) throw new Error("CSV contains an unterminated quoted field");
  row.push(value.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);

  const [headers, ...body] = rows;
  if (!headers || headers.length === 0) return [];

  const normalizedHeaders = headers.map((header) => header.trim());
  if (new Set(normalizedHeaders).size !== normalizedHeaders.length) {
    throw new Error("CSV contains duplicate headers");
  }

  return body.map((cells, rowIndex) => {
    if (cells.length > normalizedHeaders.length) {
      throw new Error(`CSV row ${rowIndex + 2} has more values than headers`);
    }
    return Object.fromEntries(
      normalizedHeaders.map((header, columnIndex) => [header, cells[columnIndex] ?? ""])
    );
  });
}

export function optionalNumber(value: string | null | undefined): number | null {
  if (value == null || value.trim() === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`Expected a finite number, received: ${value}`);
  return parsed;
}

export function requiredText(
  row: Record<string, string>,
  key: string,
  rowLabel = "CSV row"
): string {
  const value = row[key]?.trim();
  if (!value) throw new Error(`${rowLabel} is missing required field ${key}`);
  return value;
}

