/**
 * Export transactions to CSV format
 * @param {Array} transactions - Array of transaction objects
 * @param {string} filename - Name of the file to download
 */
export function exportToCSV(transactions, filename = 'transactions.csv') {
    if (!transactions || transactions.length === 0) {
        return false;
    }

    // CSV headers
    const headers = ['商户', '金额', '日期', '标签'];

    // Convert transactions to CSV rows
    const rows = transactions.map(t => [
        `"${(t.merchant || '').replace(/"/g, '""')}"`, // Escape quotes
        t.amount,
        `"${t.date || ''}"`,
        `"${t.tag || ''}"`
    ]);

    // Combine headers and rows
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    // Add BOM for Excel to recognize UTF-8
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

    // Create download link
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return true;
}

/**
 * Export transactions to JSON format (backup)
 * @param {Array} transactions - Array of transaction objects
 * @param {string} filename - Name of the file to download
 */
export function exportToJSON(transactions, filename = 'transactions.json') {
    if (!transactions || transactions.length === 0) {
        return false;
    }

    const json = JSON.stringify(transactions, null, 2);
    const blob = new Blob([json], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return true;
}
