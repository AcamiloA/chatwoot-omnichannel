const { io } = require("socket.io-client");

const socket = io("http://localhost:3000", {
    transports: ["websocket"],
    query: {
        conversationId: "cbce99ec-8a0a-4603-acf7-20855afe2448"
    }
});

socket.on("connect", () => {
    console.log("Conectado");
});

socket.on("conversation_created", (data) => {
    console.log("EVENTO conversation_created:", data);
});

socket.on("message_created", (data) => {
    console.log("EVENTO message_created:", data);
});