import Tesseract from 'tesseract.js';

/**
 * Recognize text from an image using Tesseract.js
 * Uses both Chinese Simplified and English for better number/date recognition
 */
export const recognizeImage = async (imageFile, language = 'chi_sim+eng') => {
    try {
        const { data: { text } } = await Tesseract.recognize(
            imageFile,
            language, // Use both chi_sim and eng for better number detection
            {
                logger: m => console.log(m),
                // Tesseract parameters to improve recognition
                // PSM 6: Assume a single uniform block of text
                // PSM 11: Sparse text. Find as much text as possible
                // PSM 4: Assume a single column of text of variable sizes
            }
        );
        return text;
    } catch (error) {
        console.error("OCR Error:", error);
        throw error;
    }
};

/**
 * Advanced OCR with image preprocessing for better results
 * Creates a high-contrast version of the image before OCR
 */
export const recognizeImageEnhanced = async (imageFile) => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();

        reader.onload = (e) => {
            img.onload = async () => {
                // Create canvas for image processing
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = img.width;
                canvas.height = img.height;

                // Draw original image
                ctx.drawImage(img, 0, 0);

                // Get image data and enhance contrast
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                // Simple contrast enhancement + grayscale
                for (let i = 0; i < data.length; i += 4) {
                    // Convert to grayscale
                    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;

                    // Increase contrast: darken dark pixels, lighten light pixels
                    // Also threshold to make text more distinct
                    let val = avg;
                    if (avg < 180) {
                        val = avg * 0.5; // Darken dark pixels (text)
                    } else {
                        val = 255; // Make light pixels pure white (background)
                    }

                    data[i] = val;     // R
                    data[i + 1] = val; // G
                    data[i + 2] = val; // B
                }

                ctx.putImageData(imageData, 0, 0);

                // Convert canvas to blob and run OCR
                canvas.toBlob(async (blob) => {
                    try {
                        const text = await recognizeImage(blob, 'chi_sim+eng');
                        resolve(text);
                    } catch (err) {
                        reject(err);
                    }
                }, 'image/png');
            };

            img.src = e.target.result;
        };

        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
    });
};
