export interface TableColumn {
  header: string;
  width?: number;
}

export interface TableRow {
  [key: string]: string;
}

export class TableFormatter {
  private readonly columns: TableColumn[];
  private readonly columnWidths: Map<string, number>;

  constructor(columns: TableColumn[]) {
    this.columns = columns;
    this.columnWidths = new Map();
    this.initializeColumnWidths();
  }

  private initializeColumnWidths(): void {
    for (const column of this.columns) {
      this.columnWidths.set(column.header, column.width ?? column.header.length);
    }
  }

  calculateColumnWidths(rows: TableRow[]): void {
    for (const column of this.columns) {
      let maxWidth = column.width ?? column.header.length;
      for (const row of rows) {
        const value = row[column.header] ?? '';
        maxWidth = Math.max(maxWidth, value.length);
      }
      this.columnWidths.set(column.header, maxWidth);
    }
  }

  format(rows: TableRow[]): string {
    this.calculateColumnWidths(rows);

    const lines: string[] = [];
    lines.push(this.createTopBorder());
    lines.push(this.createHeaderRow());
    lines.push(this.createHeaderSeparator());

    for (const row of rows) {
      lines.push(this.createDataRow(row));
    }

    lines.push(this.createBottomBorder());

    return lines.join('\n');
  }

  private createTopBorder(): string {
    const segments = this.columns.map((col) => {
      const width = this.columnWidths.get(col.header) ?? col.header.length;
      return '─'.repeat(width + 2);
    });
    return '┌' + segments.join('┬') + '┐';
  }

  private createHeaderRow(): string {
    const cells = this.columns.map((col) => {
      const width = this.columnWidths.get(col.header) ?? col.header.length;
      return ' ' + col.header.padEnd(width) + ' ';
    });
    return '│' + cells.join('│') + '│';
  }

  private createHeaderSeparator(): string {
    const segments = this.columns.map((col) => {
      const width = this.columnWidths.get(col.header) ?? col.header.length;
      return '─'.repeat(width + 2);
    });
    return '├' + segments.join('┼') + '┤';
  }

  private createDataRow(row: TableRow): string {
    const cells = this.columns.map((col) => {
      const width = this.columnWidths.get(col.header) ?? col.header.length;
      const value = row[col.header] ?? '';
      return ' ' + value.padEnd(width) + ' ';
    });
    return '│' + cells.join('│') + '│';
  }

  private createBottomBorder(): string {
    const segments = this.columns.map((col) => {
      const width = this.columnWidths.get(col.header) ?? col.header.length;
      return '─'.repeat(width + 2);
    });
    return '└' + segments.join('┴') + '┘';
  }
}
