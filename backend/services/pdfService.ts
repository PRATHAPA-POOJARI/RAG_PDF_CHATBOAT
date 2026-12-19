
import pdf from "pdf-parse";

// Extract text from PDF
export const extractPDFText = async (
    buffer: Buffer
): Promise<{ text: string; totalPages: number }> => {

    const data = await pdf(buffer);

    return {
        text: data.text,
        totalPages: data.numpages,
    };
};

// Divide text into chunks
export const splitTextIntoChunks = (
    text: string,
    chunkSize: number = 1000,
    overlap: number = 200
): string[] => {

    const chunks: string[] = [];

    const cleanText = text.replace(/\s+/g, " ").trim();

    let start = 0;

    while (start < cleanText.length) {

        const end = start + chunkSize;

        const chunk = cleanText.slice(start, end).trim();

        if (chunk) {
            chunks.push(chunk);
        }

        start += chunkSize - overlap;
    }

    return chunks;
};
