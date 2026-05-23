import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(); // Automatically connects to the host that served the page
  }
  return socket;
};
