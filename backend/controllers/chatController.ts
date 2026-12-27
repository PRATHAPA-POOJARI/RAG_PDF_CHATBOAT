
import { Request, Response } from "express";
import mongoose from "mongoose";

import { retrieveRelevantChunks } from "../services/retrievalService";
import { generateAnswer } from "../services/llmService";

export const chatWithPdf = async (
    req: Request,
    res: Response
) => {
    try {
        const { question, documentId } = req.body;

        if (
            !question ||
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                message: "Please provide a question"
            });
        }

        if (
            !documentId ||
            !mongoose.Types.ObjectId.isValid(documentId)
        ) {
            return res.status(400).json({
                message: "Please select a valid PDF"
            });
        }

        // Step 1: Retrieve chunks from selected PDF
        const relevantChunks = await retrieveRelevantChunks(
            question.trim(),
            documentId
        );

        if (relevantChunks.length === 0) {
            return res.status(404).json({
                message: "No readable PDF content found."
            });
        }

        // Step 2: Prepare PDF context
        const context = relevantChunks.join("\n\n");

        console.log("Context sent to Qwen:", context.length, "characters");

        // Step 3: Get Ollama response
        const ollamaStream = await generateAnswer(
            question.trim(),
            context
        );

        // Step 4: Set streaming headers
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        res.flushHeaders();

        let buffer = "";

        // Step 5: Stream response
        for await (const chunk of ollamaStream) {

            buffer += chunk.toString();

            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {

                if (!line.trim()) continue;

                const data = JSON.parse(line);

                const token = data.message?.content;

                if (token) {
                    res.write(
                        `data: ${JSON.stringify({ token })}\n\n`
                    );
                }

                if (data.done) {
                    res.write(
                        `data: ${JSON.stringify({ done: true })}\n\n`
                    );
                }
            }
        }

        // Process remaining data
        if (buffer.trim()) {

            const data = JSON.parse(buffer);

            const token = data.message?.content;

            if (token) {
                res.write(
                    `data: ${JSON.stringify({ token })}\n\n`
                );
            }
        }

        res.end();

    } catch (error) {

        console.error("Chat Streaming Error:", error);

        if (!res.headersSent) {
            return res.status(500).json({
                message: "Failed to generate answer"
            });
        }

        res.write(
            `data: ${JSON.stringify({
                error: "Failed to generate answer"
            })}\n\n`
        );

        res.end();
    }
};
