import { io } from "socket.io-client";
import { API_BASE_URL } from "./api";

// Base URL is shared with the REST client so the socket and HTTP calls point
// to the same backend regardless of whether the app is running on localhost or a LAN IP.
// An empty base URL means same origin, which io() expects as undefined.
const SOCKET_URL = API_BASE_URL || undefined;

let socket = null;

/**
   Establish a singleton Socket.io connection bound to the current access token.

   Call this right after login (or whenever a token becomes available) and call disconnectSocket() on logout.
   Multiple calls are safe, if a connected socket already exists, it is returned as-is.

   The token is forwarded through the "auth" payload so the server's socketAuth middleware can verify it during the handshake.
 */
export const connectSocket = (accessToken) => {
  // Reuse sockets that are still connecting as well as connected sockets.
  // Replacing an in-flight socket during React Strict Mode or navigation
  // aborts its handshake and leaves consumers attached to the old instance.
  if (socket) return socket;

  socket = io(SOCKET_URL, {
    auth: { token: accessToken },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  return socket;
};

// Tear down the socket connection. Safe to call when no socket exists
export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
};

// Return the live socket instance. Returns null if connectSocket has not been called yet. Only call this from inside components/hooks that have already ensured the connection exists.

export const getSocket = () => socket;
