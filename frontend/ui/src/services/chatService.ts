
const API_URL = "http://localhost:5000/api/chat";

export const sendMessage = async (
    question: string,
    documentId: string,
    onToken: (token: string) => void
): Promise<void> => {

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            question,
            documentId
        })
    });

    if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
            errorData.message || "Failed to send message"
        );
    }

    if (!response.body) {
        throw new Error("Streaming response not available");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";

    while (true) {

        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const event of events) {

            const dataLine = event
                .split("\n")
                .find(line => line.startsWith("data:"));

            if (!dataLine) continue;

            const data = JSON.parse(
                dataLine.slice(5).trim()
            );

            if (data.token) {
                onToken(data.token);
            }

            if (data.error) {
                throw new Error(data.error);
            }
        }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
        const dataLine = buffer
            .split("\n")
            .find(line => line.startsWith("data:"));

        if (dataLine) {
            const data = JSON.parse(dataLine.slice(5).trim());

            if (data.token) onToken(data.token);
            if (data.error) throw new Error(data.error);
        }
    }
};
