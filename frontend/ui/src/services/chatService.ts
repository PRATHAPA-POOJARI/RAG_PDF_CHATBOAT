
export const sendMessage = async (
    question: string,
    onToken: (token: string) => void
): Promise<void> => {

    const response = await fetch(
        "http://localhost:5000/api/chat",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question })
        }
    );

    if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
            errorData.message || "Chat request failed"
        );
    }

    if (!response.body) {
        throw new Error("Streaming response is not available");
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
                .find(line => line.startsWith("data: "));

            if (!dataLine) continue;

            const data = JSON.parse(
                dataLine.substring(6)
            );

            if (data.error) {
                throw new Error(data.error);
            }

            if (data.token) {
                onToken(data.token);
            }
        }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
        const dataLine = buffer
            .split("\n")
            .find(line => line.startsWith("data: "));

        if (dataLine) {
            const data = JSON.parse(dataLine.substring(6));

            if (data.error) throw new Error(data.error);
            if (data.token) onToken(data.token);
        }
    }
};
