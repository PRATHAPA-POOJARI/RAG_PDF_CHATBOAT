
import { Request, Response } from "express";

import DocumentModel from "../models/Document";

import {
    extractPDFText,
    splitTextIntoChunks,
} from "../services/pdfService";

export const uploadPdf = async (
    req: Request,
    res: Response
) => {
    try {

        // 1. Check whether PDF file is uploaded

        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded",
            });
        }

        // 2. Get the uploaded file buffer

        const buffer = req.file.buffer;

        // 3. Verify PDF file signature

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

        // 5. Split extracted text into chunks

        const chunks = splitTextIntoChunks(text);

        // 6. Store document in MongoDB

        const document = await DocumentModel.create({
            fileName: req.file.originalname,
            totalPages,
            chunks,
        });

        // 7. Send response

        return res.status(201).json({
            message: "PDF uploaded successfully",
            document: {
                id: document._id,
                fileName: document.fileName,
                totalPages: document.totalPages,
                totalChunks: document.chunks.length,
            },
        });

    } catch (error) {

        console.error("PDF Upload Error:", error);

        return res.status(500).json({
            message: "Failed to process PDF",
        });
    }
};
