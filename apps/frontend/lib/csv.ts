type Row = Record<string, string | number | boolean | null | undefined>;

function escape(val: unknown): string {
  if (val === null || val === undefined) return '';
  const str = String(val);
  return str.includes(',') || str.includes('"') || str.includes('\n')
    ? `"${str.replace(/"/g, '""')}"`
    : str;
}

export function exportCsv(filename: string, rows: Row[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Formatters for each entity type ─────────────────────────────────────────

export function transactionsToCsv(txList: any[]) {
  exportCsv(
    'transactions',
    txList.map((t) => ({
      Reference: t.reference,
      Type: t.type,
      Amount: Number(t.amount).toFixed(2),
      Description: t.description,
      Date: new Date(t.date).toLocaleDateString(),
    })),
  );
}

export function payrollToCsv(payrollList: any[], month: number, year: number) {
  exportCsv(
    `payroll-${year}-${String(month).padStart(2, '0')}`,
    payrollList.map((p) => ({
      'Employee Code': p.employeeCode,
      Name: p.name,
      'Days Worked': p.daysWorked,
      'Gross Pay': p.grossPay.toFixed(2),
      Tax: p.tax.toFixed(2),
      'Net Pay': p.netPay.toFixed(2),
      Month: month,
      Year: year,
    })),
  );
}

export function productsToCsv(productList: any[]) {
  exportCsv(
    'inventory',
    productList.map((p) => ({
      SKU: p.sku,
      Name: p.name,
      Category: p.category ?? '',
      'Selling Price': Number(p.price).toFixed(2),
      'Cost Price': Number(p.cost).toFixed(2),
      'Stock Qty': p.inventory?.quantity ?? 0,
      'Reorder Point': p.reorderPoint,
      Status: (p.inventory?.quantity ?? 0) <= p.reorderPoint ? 'Low Stock' : 'OK',
      Supplier: p.supplier?.name ?? '',
    })),
  );
}

export function employeesToCsv(empList: any[]) {
  exportCsv(
    'employees',
    empList.map((e) => ({
      Code: e.employeeCode,
      'First Name': e.firstName,
      'Last Name': e.lastName,
      Email: e.email,
      Position: e.position,
      Department: e.department?.name ?? '',
      Salary: Number(e.salary).toFixed(2),
      'Hire Date': new Date(e.hireDate).toLocaleDateString(),
    })),
  );
}
