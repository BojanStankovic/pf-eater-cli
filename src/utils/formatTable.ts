export interface TableColumn {
  header: string;
  width?: number;
}

export interface TableRow {
  [key: string]: string;
}

/**
 * Formats data into a table with borders and headers
 * @param columns - Column configuration with headers and optional widths
 * @param rows - Data rows to display in the table
 * @returns Formatted table as a string
 */
export function formatTable(columns: TableColumn[], rows: TableRow[]): string {
  const columnWidths = calculateColumnWidths(columns, rows);

  const lines: string[] = [];
  lines.push(createTopBorder(columns, columnWidths));
  lines.push(createHeaderRow(columns, columnWidths));
  lines.push(createHeaderSeparator(columns, columnWidths));

  for (const row of rows) {
    lines.push(createDataRow(columns, columnWidths, row));
  }

  lines.push(createBottomBorder(columns, columnWidths));

  return lines.join('\n');
}

function calculateColumnWidths(
  columns: TableColumn[],
  rows: TableRow[],
): Map<string, number> {
  const columnWidths = new Map<string, number>();

  for (const column of columns) {
    let maxWidth = column.width ?? column.header.length;
    for (const row of rows) {
      const value = row[column.header] ?? '';
      maxWidth = Math.max(maxWidth, value.length);
    }
    columnWidths.set(column.header, maxWidth);
  }

  return columnWidths;
}

function createTopBorder(
  columns: TableColumn[],
  columnWidths: Map<string, number>,
): string {
  const segments = columns.map((col) => {
    const width = columnWidths.get(col.header) ?? col.header.length;
    return '─'.repeat(width + 2);
  });
  return '┌' + segments.join('┬') + '┐';
}

function createHeaderRow(
  columns: TableColumn[],
  columnWidths: Map<string, number>,
): string {
  const cells = columns.map((col) => {
    const width = columnWidths.get(col.header) ?? col.header.length;
    return ' ' + col.header.padEnd(width) + ' ';
  });
  return '│' + cells.join('│') + '│';
}

function createHeaderSeparator(
  columns: TableColumn[],
  columnWidths: Map<string, number>,
): string {
  const segments = columns.map((col) => {
    const width = columnWidths.get(col.header) ?? col.header.length;
    return '─'.repeat(width + 2);
  });
  return '├' + segments.join('┼') + '┤';
}

function createDataRow(
  columns: TableColumn[],
  columnWidths: Map<string, number>,
  row: TableRow,
): string {
  const cells = columns.map((col) => {
    const width = columnWidths.get(col.header) ?? col.header.length;
    const value = row[col.header] ?? '';
    return ' ' + value.padEnd(width) + ' ';
  });
  return '│' + cells.join('│') + '│';
}

function createBottomBorder(
  columns: TableColumn[],
  columnWidths: Map<string, number>,
): string {
  const segments = columns.map((col) => {
    const width = columnWidths.get(col.header) ?? col.header.length;
    return '─'.repeat(width + 2);
  });
  return '└' + segments.join('┴') + '┘';
}
