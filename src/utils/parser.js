/**
 * Parses raw OCR text into structured transaction data.
 * 
 * Format from Baidu OCR (each item on separate line):
 *   拼多多平台商户
 *   -35.90
 *   1/2123:38
 */
import { normalizeMerchant } from './merchants';

export const parseTransactions = (text) => {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    const transactions = [];

    // Helper: Check if a string contains a date pattern
    const extractDate = (str) => {
        const normalized = str
            .replace(/[lI|]/g, '1')
            .replace(/O/g, '0')
            .replace(/\s+/g, '');

        // Pattern: M/DDhh:mm (all stuck together like 1/2123:38)
        // This matches: 1/2123:38, 12/2011:25, etc.
        const pattern1 = /^(\d{1,2})\/(\d{1,2})(\d{2}):(\d{2})$/;
        let match = normalized.match(pattern1);
        if (match) {
            return `${match[1]}/${match[2]} ${match[3]}:${match[4]}`;
        }

        // Pattern: M/D HH:MM (with space)
        const pattern2 = /(\d{1,2})\s*\/\s*(\d{1,2})\s+(\d{1,2}:\d{2})/;
        match = str.match(pattern2);
        if (match) {
            return `${match[1]}/${match[2]} ${match[3]}`;
        }

        // Pattern: M/D only
        const pattern3 = /^(\d{1,2})\/(\d{1,2})$/;
        match = normalized.match(pattern3);
        if (match) {
            return `${match[1]}/${match[2]}`;
        }

        return null;
    };

    // Helper: Check if line is an amount
    const parseAmount = (line) => {
        const trimmed = line.trim();
        // Match: -35.90, 35.90, -9.97, etc. (standalone amount)
        const match = trimmed.match(/^(-?)(\d+)\.(\d{2})$/);
        if (match) {
            const isNegative = match[1] === '-';
            return parseFloat(`${match[2]}.${match[3]}`) * (isNegative ? -1 : 1);
        }
        return null;
    };

    // Scan through lines looking for amounts
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        const amount = parseAmount(line);

        if (amount !== null) {
            // Skip if looks like a year
            if (Math.abs(amount) >= 1900 && Math.abs(amount) <= 2100) {
                continue;
            }

            // Get merchant from previous line
            let merchant = 'Unknown';
            if (i > 0) {
                const prevLine = lines[i - 1].trim();
                // Make sure prev line is not a date or amount
                if (!extractDate(prevLine) && parseAmount(prevLine) === null) {
                    merchant = prevLine;
                }
            }

            // Get date from next line
            let date = 'Unknown';
            for (let j = 1; j <= 2; j++) {
                if (i + j < lines.length) {
                    const nextLine = lines[i + j].trim();
                    const foundDate = extractDate(nextLine);
                    if (foundDate) {
                        date = foundDate;
                        break;
                    }
                }
            }

            // Normalize merchant
            const merchantInfo = normalizeMerchant(merchant);

            transactions.push({
                id: Math.random().toString(36).substr(2, 9),
                merchant: merchantInfo.name,
                rawMerchant: merchant,
                tag: merchantInfo.tag,
                tagColor: merchantInfo.color,
                amount,
                date,
                originalText: line
            });
        }
    }

    return transactions;
};
