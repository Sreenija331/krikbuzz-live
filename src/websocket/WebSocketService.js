
let socket = null;
let currentMessageHandler = null;

export const connectWebSocket = (onMessageReceived) => {

    // Store the React message handler for reconnecting.
    currentMessageHandler = onMessageReceived;

    const lastSeq = Number(localStorage.getItem("lastSeq") || 0);

    const SOCKET_URL =
        `ws://localhost:8080/ws?matchId=demo&since=${lastSeq}`;

    socket = new WebSocket(SOCKET_URL);

    socket.onopen = () => {
        console.log("Connected to Krikbuzz WebSocket");
        console.log("Reconnecting from sequence:", lastSeq);
    };

    socket.onmessage = (event) => {
        console.log("Message received:", event.data);

        try {
            const data = JSON.parse(event.data);

            if (data.type === "ball" && data.seq != null) {
                localStorage.setItem("lastSeq", String(data.seq));
                console.log("Latest ball sequence:", data.seq);
            }

            onMessageReceived(data);

        } catch (error) {
            console.error("Invalid WebSocket message:", error);
        }
    };

    socket.onerror = (error) => {
        console.error("WebSocket error:", error);
    };

    socket.onclose = () => {
        console.log("WebSocket disconnected");
    };
};

export const disconnectWebSocket = () => {
    if (socket) {
        socket.close();
        socket = null;
    }
};

// Reconnect using the previously stored React handler.
export const reconnectWebSocket = () => {
    if (currentMessageHandler) {
        connectWebSocket(currentMessageHandler);
    } else {
        console.error("No WebSocket message handler available");
    }
};

// Temporary browser testing functions.
if (typeof window !== "undefined") {
    window.testDisconnectWebSocket = disconnectWebSocket;
    window.testReconnectWebSocket = reconnectWebSocket;
}
