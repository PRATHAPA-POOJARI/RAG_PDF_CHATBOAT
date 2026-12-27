
import axios from "axios";

const OLLAMA_URL = "http://localhost:11434/api/chat";

export const generateAnswer = async (
    question: string,
    context: string
) => {
    const response = await axios.post(
        OLLAMA_URL,
        {
model: "qwen3:14b",
            messages: [
                {
                    role: "system",
                    content: `Answer using only the provided PDF context.
Keep answers clear and concise.
Do not reveal internal reasoning.
If the answer is unavailable, say:
"The answer is not available in the uploaded PDF."

PDF Context:
${context}`
                },
                {
                    role: "user",
                    content: question
                }
            ],
            stream: true,
            think: false,
            keep_alive: "30m",
            options: {
                num_predict: 200,
                num_ctx: 4096,
                temperature: 0.3
            }
        },
        {
            responseType: "stream",
            timeout: 0
        }
    );

    return response.data;
};
