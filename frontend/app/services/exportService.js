// app/services/exportService.js
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as XLSX from 'xlsx';

/**
 * Export expenses as CSV file
 */
export async function exportAsCSV(expenses, filename = 'expenses') {
  try {
    const header = 'Date,Category,Amount (Rs.),Note\n';
    const rows = expenses.map((e) =>
      `${e.date},${e.category},${e.amount},"${e.note || ''}"`
    ).join('\n');

    const csvContent = header + rows;
    const path = FileSystem.documentDirectory + `${filename}.csv`;

    await FileSystem.writeAsStringAsync(path, csvContent);

    await Sharing.shareAsync(path, {
      mimeType: 'text/csv',
      dialogTitle: 'Export Expenses as CSV',
    });

    return { success: true };
  } catch (e) {
    console.error('CSV export error:', e);
    throw e;
  }
}

/**
 * Export expenses as plain text report
 */
export async function exportAsText(expenses, title = 'Expense Report') {
  try {
    const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    const groups = {};
    expenses.forEach((e) => {
      const cat = e.category || 'other';
      if (!groups[cat]) groups[cat] = 0;
      groups[cat] += Number(e.amount);
    });

    let content = '';
    content += `========================================\n`;
    content += `         ${title}\n`;
    content += `         Generated: ${new Date().toLocaleDateString('en-PK')}\n`;
    content += `========================================\n\n`;
    content += `SUMMARY\n`;
    content += `--------\n`;
    content += `Total Entries : ${expenses.length}\n`;
    content += `Total Amount  : Rs. ${total.toLocaleString('en-IN')}\n\n`;
    content += `BY CATEGORY\n`;
    content += `-----------\n`;
    Object.entries(groups).forEach(([cat, amt]) => {
      content += `${cat.padEnd(15)} : Rs. ${amt.toLocaleString('en-IN')}\n`;
    });
    content += `\n\nDETAILED ENTRIES\n`;
    content += `----------------\n`;
    expenses.forEach((e, i) => {
      content += `${i + 1}. ${e.date}  |  ${(e.category || 'other').padEnd(12)}  |  Rs. ${Number(e.amount).toLocaleString('en-IN')}`;
      if (e.note) content += `  |  ${e.note}`;
      content += '\n';
    });
    content += `\n========================================\n`;
    content += `         ExpenseAI Pro\n`;
    content += `========================================\n`;

    const path = FileSystem.documentDirectory + `expense_report.txt`;
    await FileSystem.writeAsStringAsync(path, content);

    await Sharing.shareAsync(path, {
      mimeType: 'text/plain',
      dialogTitle: 'Export Expense Report',
    });

    return { success: true };
  } catch (e) {
    console.error('Text export error:', e);
    throw e;
  }
}

/**
 * Export expenses as PDF file
 */
export async function exportAsPDF(expenses, title = 'Expense Report') {
  try {
    const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    const groups = {};
    expenses.forEach((e) => {
      const cat = e.category || 'other';
      if (!groups[cat]) groups[cat] = 0;
      groups[cat] += Number(e.amount);
    });

    const categoryRows = Object.entries(groups)
      .map(([cat, amt]) => `
        <tr>
          <td>${cat}</td>
          <td style="text-align:right;">Rs. ${amt.toLocaleString('en-IN')}</td>
        </tr>`)
      .join('');

    const expenseRows = expenses
      .map((e, i) => `
        <tr style="background:${i % 2 === 0 ? '#f9f9f9' : '#ffffff'}">
          <td>${i + 1}</td>
          <td>${e.date}</td>
          <td>${e.category || 'other'}</td>
          <td style="text-align:right;">Rs. ${Number(e.amount).toLocaleString('en-IN')}</td>
          <td>${e.note || '-'}</td>
        </tr>`)
      .join('');

    const html = `
      <html>
        <head>
          <meta charset="utf-8"/>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #222; }
            h1 { text-align: center; color: #4f46e5; margin-bottom: 4px; }
            .subtitle { text-align: center; color: #888; font-size: 13px; margin-bottom: 24px; }
            .summary-box {
              background: #f0f0ff; border-radius: 8px;
              padding: 16px; margin-bottom: 24px;
              display: flex; justify-content: space-between;
            }
            .summary-box div { font-size: 14px; }
            .summary-box span { font-weight: bold; font-size: 16px; color: #4f46e5; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
            th {
              background: #4f46e5; color: white;
              padding: 8px 12px; text-align: left; font-size: 13px;
            }
            td { padding: 8px 12px; font-size: 13px; border-bottom: 1px solid #eee; }
            h2 { color: #4f46e5; font-size: 15px; margin-bottom: 8px; }
            .footer { text-align: center; color: #aaa; font-size: 11px; margin-top: 32px; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <p class="subtitle">Generated: ${new Date().toLocaleDateString('en-PK')}</p>

          <div class="summary-box">
            <div>Total Entries<br/><span>${expenses.length}</span></div>
            <div>Total Amount<br/><span>Rs. ${total.toLocaleString('en-IN')}</span></div>
          </div>

          <h2>By Category</h2>
          <table>
            <thead><tr><th>Category</th><th style="text-align:right;">Amount</th></tr></thead>
            <tbody>${categoryRows}</tbody>
          </table>

          <h2>Detailed Entries</h2>
          <table>
            <thead>
              <tr>
                <th>#</th><th>Date</th><th>Category</th>
                <th style="text-align:right;">Amount</th><th>Note</th>
              </tr>
            </thead>
            <tbody>${expenseRows}</tbody>
          </table>

          <div class="footer">ExpenseAI Pro &mdash; Expense Report</div>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });

    // Move to documentDirectory with a proper name
    const destPath = FileSystem.documentDirectory + 'expense_report.pdf';
    await FileSystem.moveAsync({ from: uri, to: destPath });

    await Sharing.shareAsync(destPath, {
      mimeType: 'application/pdf',
      dialogTitle: 'Export Expenses as PDF',
    });

    return { success: true };
  } catch (e) {
    console.error('PDF export error:', e);
    throw e;
  }
}

/**
 * Export expenses as Excel (.xlsx) file
 */
export async function exportAsExcel(expenses, filename = 'expenses') {
  try {
    const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    const groups = {};
    expenses.forEach((e) => {
      const cat = e.category || 'other';
      if (!groups[cat]) groups[cat] = 0;
      groups[cat] += Number(e.amount);
    });

    // --- Sheet 1: Detailed Expenses ---
    const detailData = [
      ['#', 'Date', 'Category', 'Amount (Rs.)', 'Note'],
      ...expenses.map((e, i) => [
        i + 1,
        e.date,
        e.category || 'other',
        Number(e.amount),
        e.note || '',
      ]),
      [],
      ['', '', 'TOTAL', total, ''],
    ];

    // --- Sheet 2: Category Summary ---
    const summaryData = [
      ['Category', 'Total Amount (Rs.)'],
      ...Object.entries(groups).map(([cat, amt]) => [cat, amt]),
      [],
      ['GRAND TOTAL', total],
    ];

    const wb = XLSX.utils.book_new();

    const ws1 = XLSX.utils.aoa_to_sheet(detailData);
    ws1['!cols'] = [
      { wch: 4 }, { wch: 14 }, { wch: 14 },
      { wch: 14 }, { wch: 24 },
    ];
    XLSX.utils.book_append_sheet(wb, ws1, 'Expenses');

    const ws2 = XLSX.utils.aoa_to_sheet(summaryData);
    ws2['!cols'] = [{ wch: 18 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Summary');

    // Write to base64
    const xlsxBase64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });

    const path = FileSystem.documentDirectory + `${filename}.xlsx`;
    await FileSystem.writeAsStringAsync(path, xlsxBase64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    await Sharing.shareAsync(path, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      dialogTitle: 'Export Expenses as Excel',
    });

    return { success: true };
  } catch (e) {
    console.error('Excel export error:', e);
    throw e;
  }
}