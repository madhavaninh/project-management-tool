
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  autoConnect: false,
  auth: {
    token: null
  },
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000
});

// CONNECT SOCKET
export const connectSocket = (token) => {
  socket.auth = { token };

  if (!socket.connected) {
    socket.connect();
  }
};

// DISCONNECT SOCKET
export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};

// CONNECTION SUCCESS
socket.on("connect", () => {
  console.log("Socket connected:", socket.id);
});

// CONNECTION ERROR
socket.on("connect_error", (error) => {
  console.error("Socket connection error:", error.message);
});

// DISCONNECTION
socket.on("disconnect", (reason) => {
  console.log("Socket disconnected:", reason);
});

export default socket;
