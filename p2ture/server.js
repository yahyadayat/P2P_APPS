const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    },
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Register user to a personal room
    socket.on("register-user", (userId) => {
      if (userId) {
        socket.join(userId);
        console.log(`User ${userId} joined room ${userId}`);
      }
    });

    // Messaging
    socket.on("send-message", (messageData) => {
      console.log("send-message", messageData);
      // Forward the message to the receiver's personal room
      if (messageData.receiverId) {
        socket.to(messageData.receiverId).emit("receive-message", messageData);
      }
    });

    socket.on("update-message-status", (data) => {
      // data: { messageId, senderId, receiverId, status }
      // The receiver is telling the sender that the message status changed
      if (data.senderId) {
        socket.to(data.senderId).emit("message-status-updated", data);
      }
    });

    // WebRTC Signaling
    socket.on("call-user", (data) => {
      console.log(`Call initiated from ${data.from} to ${data.userToCall}`);
      socket.to(data.userToCall).emit("incoming-call", {
        signal: data.signalData,
        from: data.from,
        callerName: data.callerName,
        callType: data.callType
      });
    });

    socket.on("answer-call", (data) => {
      console.log(`Call answered by ${socket.id}, sending signal back to ${data.to}`);
      socket.to(data.to).emit("call-accepted", data.signal);
    });

    socket.on("end-call", (data) => {
      console.log(`Call ended by ${socket.id}, notifying ${data.to}`);
      if (data.to) {
        socket.to(data.to).emit("call-ended");
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
