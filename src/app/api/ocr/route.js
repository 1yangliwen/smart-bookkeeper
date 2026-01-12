/**
 * Baidu OCR API Route
 * 
 * This API route handles:
 * 1. Getting access token from Baidu
 * 2. Calling the OCR API with the image
 * 3. Returning the recognized text
 */

// Cache for access token
let accessTokenCache = {
    token: null,
    expiresAt: 0
};

// Get Baidu access token
async function getAccessToken() {
    const now = Date.now();

    // Return cached token if still valid
    if (accessTokenCache.token && accessTokenCache.expiresAt > now) {
        return accessTokenCache.token;
    }

    const apiKey = process.env.BAIDU_OCR_API_KEY;
    const secretKey = process.env.BAIDU_OCR_SECRET_KEY;

    if (!apiKey || !secretKey) {
        throw new Error('Baidu OCR API credentials not configured. Please check .env.local');
    }

    const tokenUrl = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`;

    const response = await fetch(tokenUrl, { method: 'POST' });
    const data = await response.json();

    if (data.error) {
        throw new Error(`Token error: ${data.error_description || data.error}`);
    }

    // Cache token with 1 hour buffer before expiry
    accessTokenCache = {
        token: data.access_token,
        expiresAt: now + (data.expires_in - 3600) * 1000
    };

    return data.access_token;
}

// Call Baidu OCR API
async function recognizeText(imageBase64, accessToken) {
    // Use accurate_basic for better accuracy (50 free calls/day)
    // Use general_basic for more free calls (500/day)
    const ocrUrl = `https://aip.baidubce.com/rest/2.0/ocr/v1/accurate_basic?access_token=${accessToken}`;

    const response = await fetch(ocrUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `image=${encodeURIComponent(imageBase64)}`
    });

    const data = await response.json();

    if (data.error_code) {
        throw new Error(`OCR error: ${data.error_msg || data.error_code}`);
    }

    return data;
}

export async function POST(request) {
    try {
        const formData = await request.formData();
        const file = formData.get('image');

        if (!file) {
            return Response.json({ error: 'No image provided' }, { status: 400 });
        }

        // Convert file to base64
        const bytes = await file.arrayBuffer();
        const base64 = Buffer.from(bytes).toString('base64');

        // Get access token
        const accessToken = await getAccessToken();

        // Call OCR
        const ocrResult = await recognizeText(base64, accessToken);

        // Extract text from result
        const lines = ocrResult.words_result || [];
        const fullText = lines.map(line => line.words).join('\n');

        return Response.json({
            success: true,
            text: fullText,
            lines: lines.map(l => l.words),
            wordsResultNum: ocrResult.words_result_num
        });

    } catch (error) {
        console.error('OCR API Error:', error);
        return Response.json({
            error: error.message || 'OCR failed'
        }, { status: 500 });
    }
}
