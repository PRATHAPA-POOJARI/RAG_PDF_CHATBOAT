
import DocumentModel from "../models/Document";
import { generateEmbedding } from "./embeddingService";

// Calculate cosine similarity
const cosineSimilarity = (
    vectorA: number[],
    vectorB: number[]
): number => {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        magnitudeA += vectorA[i] ** 2;
        magnitudeB += vectorB[i] ** 2;
    }

    const denominator =
        Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);

    return denominator === 0 ? 0 : dotProduct / denominator;
};

// Retrieve chunks from the selected PDF only
export const retrieveRelevantChunks = async (
    question: string,
    documentId: string
): Promise<string[]> => {

    const questionEmbedding = await generateEmbedding(question);

    // Find only the selected PDF
    const document = await DocumentModel.findById(documentId)
        .select("fileName chunks embeddings");

    if (!document) {
        throw new Error("Selected PDF not found");
    }

    const results: {
        chunk: string;
        score: number;
    }[] = [];

    for (let i = 0; i < document.chunks.length; i++) {

        const chunkEmbedding = document.embeddings[i];

        if (
            !chunkEmbedding ||
            chunkEmbedding.length !== questionEmbedding.length
        ) {
            continue;
        }

        const score = cosineSimilarity(
            questionEmbedding,
            chunkEmbedding
        );

        results.push({
            chunk: document.chunks[i],
            score
        });
    }

    results.sort((a, b) => b.score - a.score);

    // Retrieve top 5 chunks
    const topResults = results.slice(0, 5);

    console.log("\n========== RAG DEBUG ==========");
    console.log("Selected PDF:", document.fileName);
    console.log("Question:", question);
    console.log("Total chunks:", results.length);

    topResults.forEach((item, index) => {
        console.log(`Result ${index + 1}`);
        console.log("Score:", item.score.toFixed(4));
        console.log("Content:", item.chunk.substring(0, 300));
    });

    console.log("================================");

    return topResults.map(item => item.chunk);
};
