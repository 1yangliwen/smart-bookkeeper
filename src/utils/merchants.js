/**
 * Merchant normalization and tagging rules
 * 
 * This file defines:
 * 1. Patterns to recognize messy OCR merchant names
 * 2. Normalized/clean merchant names
 * 3. Associated tags for categorization
 */

// Mapping of OCR patterns to normalized merchant info
// Key: regex pattern to match (case insensitive)
// Value: { name: clean name, tag: category tag, color: tag color }
export const MERCHANT_RULES = [
    {
        pattern: /拼.*多.*多|pinduoduo|pdd/i,
        name: '拼多多平台商户',
        tag: '拼多多',
        color: '#e4393c' // PDD red
    },
    {
        pattern: /淘宝|taobao|支付宝/i,
        name: '淘宝',
        tag: '淘宝',
        color: '#ff5000' // Taobao orange
    },
    {
        pattern: /京东|jingdong|jd\.com/i,
        name: '京东',
        tag: '京东',
        color: '#e2231a' // JD red
    },
    {
        pattern: /美团|meituan/i,
        name: '美团',
        tag: '美团',
        color: '#ffc300' // Meituan yellow
    },
    {
        pattern: /饿了么|eleme/i,
        name: '饿了么',
        tag: '饿了么',
        color: '#0097ff' // Eleme blue
    },
    {
        pattern: /微信红包|红包/i,
        name: '微信红包',
        tag: '红包',
        color: '#fa5151'
    },
    {
        pattern: /转账|收款/i,
        name: null, // Keep original name
        tag: '转账',
        color: '#07c160' // WeChat green
    }
];

// Default tag for unrecognized merchants
export const DEFAULT_TAG = {
    tag: '其他',
    color: '#71717a'
};

/**
 * Normalize a merchant name and get its tag
 * @param {string} rawMerchant - The OCR-detected merchant name
 * @returns {{ name: string, tag: string, color: string }}
 */
export const normalizeMerchant = (rawMerchant) => {
    for (const rule of MERCHANT_RULES) {
        if (rule.pattern.test(rawMerchant)) {
            return {
                name: rule.name || rawMerchant, // Use original if rule.name is null
                tag: rule.tag,
                color: rule.color
            };
        }
    }

    // No match found - return cleaned up original name with default tag
    // Clean up: remove leading single chars, extra spaces
    const cleanedName = rawMerchant
        .replace(/^[A-Za-z]\s+/, '') // Remove single leading letters like "A " or "AN "
        .replace(/\s+/g, '') // Remove all spaces in Chinese text
        .trim();

    return {
        name: cleanedName || rawMerchant,
        tag: DEFAULT_TAG.tag,
        color: DEFAULT_TAG.color
    };
};

/**
 * Get all available tags for filtering
 * @returns {Array<{tag: string, color: string}>}
 */
export const getAllTags = () => {
    const tags = MERCHANT_RULES.map(r => ({ tag: r.tag, color: r.color }));
    tags.push(DEFAULT_TAG);
    return tags;
};
