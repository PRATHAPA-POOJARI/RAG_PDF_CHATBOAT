
import DocumentModel from "../models/Document";
import { generateEmbedding } from "./embeddingService";

// Calculate cosine similarity between two vectors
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

    return dotProduct /
        (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
};

// Find relevant PDF chunks
export const retrieveRelevantChunks = async (
    question: string
): Promise<string[]> => {

    // Generate embedding for user's question
    const questionEmbedding = await generateEmbedding(question);

    // Get documents containing embeddings
    const documents = await DocumentModel.find({
        embeddings: { $exists: true, $ne: [] }
    }).select("chunks embeddings");

    const results: {
        chunk: string;
        score: number;
    }[] = [];

    // Compare question embedding with PDF chunk embeddings
    for (const document of documents) {
        for (let i = 0; i < document.chunks.length; i++) {

            const chunkEmbedding = document.embeddings[i];

            if (!chunkEmbedding ||
                chunkEmbedding.length !== questionEmbedding.length) {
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
    }

    // Sort by similarity score
    results.sort((a, b) => b.score - a.score);

    // Return top 3 relevant chunks
    return results.slice(0, 3).map(item => item.chunk);
};
 