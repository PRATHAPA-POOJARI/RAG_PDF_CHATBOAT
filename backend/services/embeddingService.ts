import { pipeline } from "@xenova/transformers";

let extractor: any = null;

const getExtractor = async () => {
    if (!extractor) {
        console.log("Loading local embedding model...");

        extractor = await pipeline(
            "feature-extraction",
            "Xenova/all-MiniLM-L6-v2"
        );

        console.log("Local embedding model loaded!");
    }

    return extractor;
};

export const generateEmbedding = async (
    text: string
): Promise<number[]> => {
    const model = await getExtractor();

    const output = await model(text, {
        pooling: "mean",
        normalize: true,
    });

    return Array.from(output.data) as number[];
};