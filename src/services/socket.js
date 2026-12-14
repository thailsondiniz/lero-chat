import { io } from "socket.io-client";

const API_URL = "http://localhost:3000";

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(authToken = null) {
    // If already connected, just return existing socket
    if (this.socket?.connected) {
      return this.socket;
    }

    // Clean up previous socket if exists
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }

    this.socket = io(API_URL, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      auth: authToken ? { token: authToken.replace("Bearer ", "") } : {},
    });

    // Core connection events - always attach immediately
    this.socket.on("connect", () => {
      console.log("[Socket] Connected, socket.id:", this.socket?.id);
      this.emitToListeners("connect", null);
    });

    this.socket.on("disconnect", (reason) => {
      console.log("[Socket] Disconnected:", reason);
      this.emitToListeners("disconnect", reason);
    });

    this.socket.on("connect_error", (err) => {
      console.error("[Socket] Connection error:", err.message);
      this.emitToListeners("connect_error", err);
    });

    // Critical app events - attach immediately so we never miss messages
    this.socket.on("receiveMessage", (data) => {
      console.log("[Socket] receiveMessage:", data);
      this.emitToListeners("receiveMessage", data);
    });

    this.socket.on("onlineUsers", (data) => {
      console.log("[Socket] onlineUsers:", data);
      this.emitToListeners("onlineUsers", data);
    });

    this.socket.on("userTyping", (data) => {
      console.log("[Socket] userTyping:", data);
      this.emitToListeners("userTyping", data);
    });

    this.socket.on("userStopTyping", (data) => {
      console.log("[Socket] userStopTyping:", data);
      this.emitToListeners("userStopTyping", data);
    });

    return this.socket;
  }

  // Event listener management
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    
    // Prevent duplicate callbacks
    if (this.listeners.get(event).has(callback)) {
      console.log(`[Socket] Duplicate callback prevented for ${event}`);
      return () => this.off(event, callback);
    }
    
    this.listeners.get(event).add(callback);
    console.log(`[Socket] Listener added for ${event}, total: ${this.listeners.get(event).size}`);

    // Return unsubscribe function
    return () => this.off(event, callback);
  }

  off(event, callback) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.delete(callback);
      console.log(`[Socket] Listener removed for ${event}, remaining: ${callbacks.size}`);
    }
  }

  emitToListeners(event, data) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => callback(data));
    }
  }

  // Socket actions
  join(token) {
    const cleanToken = token.replace("Bearer ", "");
    console.log("[Socket] Joining with token:", cleanToken.substring(0, 20) + "...");
    if (this.socket?.connected) {
      this.socket.emit("join", cleanToken);
    } else {
      this.socket?.once("connect", () => {
        console.log("[Socket] Connected, now joining...");
        this.socket.emit("join", cleanToken);
      });
    }
  }

  sendMessage(text) {
    console.log("[Socket] Sending message:", text);
    this.socket?.emit("sendMessage", { text });
  }

  // Typing indicator
  typing() {
    this.socket?.emit("typing");
  }

  stopTyping() {
    this.socket?.emit("stopTyping");
  }

  disconnect() {
    console.log("[Socket] Disconnecting...");
    if (this.socket) {
      this.listeners.forEach((callbacks, event) => {
        callbacks.forEach((callback) => {
          this.socket.off(event, callback);
        });
      });
      this.listeners.clear();
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }

  get connected() {
    return this.socket?.connected ?? false;
  }
}

// Export singleton instance
export const socketService = new SocketService();
export default socketService;