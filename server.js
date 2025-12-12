import http from "http";
import { Server } from "socket.io";
import app from "./app.js";

const PORT = process.env.PORT || 5000;


app.post("/chat", async (req, res) => {
  const { message } = req.body;

  try {
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "jobmitra",
        prompt: message,
        stream: true   // ← IMPORTANT
      }),
    });

    if (!response.ok) {
      return res.status(500).json({ reply: "AI model error. Is Ollama running?" });
    }

    const reader = response.body.getReader();
    let decoder = new TextDecoder();
    let finalReply = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n").filter(l => l.trim());

      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.response) finalReply += json.response;
        } catch (err) {
          console.log("Bad line:", line);
        }
      }
    }

    res.json({ reply: finalReply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: "Backend error: Could not connect to Ollama." });
  }
});

const server = http.createServer(app);

// Socket.IO setup
export const io = new Server(server, { cors: { origin: "*" } });
export const connectedUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("register", (userId) => {
    connectedUsers[userId] = socket.id;
    console.log("Registered user:", userId);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    for (const [userId, id] of Object.entries(connectedUsers)) {
      if (id === socket.id) delete connectedUsers[userId];
    }
  });
});

server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));



