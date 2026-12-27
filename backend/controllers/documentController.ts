
import { Request, Response } from "express";
import DocumentModel from "../models/Document";

import {
    extractPDFText,
    splitTextIntoChunks,
} from "../services/pdfService";

import { generateEmbedding } from "../services/embeddingService";

export const uploadPdf = async (
    req: Request,
    res: Response
) => {
    try {
        // 1. Check uploaded PDF
        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded",
            });
        }

        // 2. Get PDF buffer
        const buffer = req.file.buffer;

        // 3. Validate PDF signature
        const signature = buffer.subarray(0, 5).toString();

        if (signature !== "%PDF-") {
            return res.status(400).json({
                message: "Invalid PDF file",
            });
        }

        // 4. Extract PDF text
        const { text, totalPages } =
            await extractPDFText(buffer);

        if (!text.trim()) {
            return res.status(400).json({
                message: "No readable text found in PDF",
            });
        }

        // 5. Split text into chunks
        const chunks = splitTextIntoChunks(text);

        // 6. Save PDF and chunks first
        const document = await DocumentModel.create({
            fileName: req.file.originalname,
            totalPages,
            chunks,
            embeddings: [],
        });

        // 7. Generate embeddings
        const embeddings: number[][] = [];

        for (const chunk of chunks) {
            const embedding = await generateEmbedding(chunk);
            embeddings.push(embedding);
        }

        // 8. Update document with embeddings
        document.embeddings = embeddings;
        await document.save();

        // 9. Send response
        return res.status(201).json({
            message: "PDF uploaded and embeddings generated successfully",
            document: {
                id: document._id,
                fileName: document.fileName,
                totalPages: document.totalPages,
                totalChunks: document.chunks.length,
                totalEmbeddings: document.embeddings.length,
            },
        });

    } catch (error) {
        console.error("PDF Upload Error:", error);

        return res.status(500).json({
            message: "PDF saved, but embedding generation failed or PDF processing failed. Check the backend logs.",
        });
    }
};
