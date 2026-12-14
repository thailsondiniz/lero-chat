import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { socketService } from "../services/socket";
import { authAPI, messagesAPI } from "../services/api";
import notificationSound from "../assets/msn_messenger.mp3";

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [name, setName] = useState(() => localStorage.getItem("name") || "");
  const [messages, setMessages] = useState([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [prefillEmail, setPrefillEmail] = useState("");
  const [prefillPassword, setPrefillPassword] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [typingUsers, setTypingUsers] = useState(new Map());

  const messagesEndRef = useRef(null);
  const nameRef = useRef(name);
  const userRef = useRef(user);
  const tokenRef = useRef(token);
  const socketSetupRef = useRef(false);

  // Keep refs updated
  useEffect(() => { nameRef.current = name; }, [name]);
  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { tokenRef.current = token; }, [token]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initialize socket connection ONCE on mount
  useEffect(() => {
    if (socketSetupRef.current) return;
    socketSetupRef.current = true;

    console.log("[ChatContext] Initializing socket...");
    socketService.connect(tokenRef.current);

    // Setup listeners
    const unsubReceive = socketService.on("receiveMessage", (msg) => {
      console.log("[ChatContext] receiveMessage received:", msg);
      const normalizedMsg = {
        ...msg,
        name: msg.name || "Desconhecido",
      };
      setMessages((prev) => [...prev, normalizedMsg]);

      // Play notification sound + shake for other users' messages
      if (!msg.system && msg.name !== nameRef.current) {
        const audio = new Audio(notificationSound);
        audio.volume = 0.5;
        audio.play().catch(() => {});
        setShakeTrigger((prev) => prev + 1);
      }
    });

    const unsubOnline = socketService.on("onlineUsers", (count) => {
      setOnlineCount(count);
    });

    // Typing indicator listeners
    const unsubUserTyping = socketService.on("userTyping", ({ userId, name: typingName }) => {
      if (userRef.current?.id === userId || userRef.current?._id === userId) return;
      setTypingUsers((prev) => {
        const next = new Map(prev);
        next.set(userId, { name: typingName });
        return next;
      });
    });

    const unsubUserStopTyping = socketService.on("userStopTyping", ({ userId }) => {
      setTypingUsers((prev) => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
    });

    // Listen for connect to join room
    const unsubConnect = socketService.on("connect", () => {
      const currentToken = tokenRef.current;
      console.log("[ChatContext] Socket connected, joining with token:", currentToken ? "yes" : "no (guest)");
      if (currentToken) {
        socketService.join(currentToken);
      }
    });

    return () => {
      unsubReceive();
      unsubOnline();
      unsubUserTyping();
      unsubUserStopTyping();
      unsubConnect();
      socketService.disconnect();
      socketSetupRef.current = false;
    };
  }, []); // Only run once on mount

  // Re-join when token changes (login/logout)
  useEffect(() => {
    if (socketService.connected && tokenRef.current) {
      console.log("[ChatContext] Token changed, re-joining...");
      socketService.join(tokenRef.current);
    }
  }, [token]);

  // Load messages when token becomes available
  useEffect(() => {
    if (!token) return;

    messagesAPI
      .getAll()
      .then((res) => {
        const normalizedMessages = res.data.map((msg) => ({
          ...msg,
          name: msg.userId?.name || msg.name || "Desconhecido",
        }));
        setMessages(normalizedMessages);
      })
      .catch((err) => console.error("Erro ao carregar mensagens:", err));
  }, [token]);

  // Mark as initialized after first render
  useEffect(() => {
    setIsInitialized(true);
  }, []);

  const login = useCallback(async (email, password) => {
    setAuthLoading(true);
    setAuthError("");

    try {
      const res = await authAPI.login(email, password);
      const { token: newToken, user: newUser } = res.data;

      localStorage.setItem("token", newToken);
      localStorage.setItem("user", JSON.stringify(newUser));
      localStorage.setItem("name", newUser.name);

      setToken(newToken);
      setUser(newUser);
      setName(newUser.name);
    } catch (err) {
      setAuthError(
        err.response?.data?.message || err.message || "Erro ao fazer login. Tente novamente."
      );
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setAuthLoading(true);
    setAuthError("");
    setAuthSuccess("");

    try {
      await authAPI.register(name, email, password);
      setAuthSuccess("Conta criada com sucesso! Faça o login.");
      setPrefillEmail(email);
      setPrefillPassword(password);
      setIsRegister(false);
    } catch (err) {
      setAuthError(
        err.response?.data?.message || err.message || "Erro ao criar conta. Tente novamente."
      );
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const joinAsGuest = useCallback((tempName) => {
    if (!tempName.trim()) return;
    localStorage.setItem("name", tempName);
    setName(tempName);
  }, []);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || !tokenRef.current) return;

    try {
      const res = await messagesAPI.send(text);

      const optimisticMsg = {
        _id: res.data._id || Date.now().toString(),
        text,
        name: nameRef.current,
        createdAt: new Date().toISOString(),
        userId: { name: nameRef.current },
      };
      setMessages((prev) => [...prev, optimisticMsg]);

      socketService.sendMessage(text);
      socketService.stopTyping();
    } catch (err) {
      console.error("Erro ao enviar mensagem:", err);
      throw err;
    }
  }, [nameRef]);

  const emitTyping = useCallback(() => {
    if (tokenRef.current) {
      socketService.typing();
    }
  }, []);

  const emitStopTyping = useCallback(() => {
    if (tokenRef.current) {
      socketService.stopTyping();
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("name");
    setToken(null);
    setUser(null);
    setName("");
    setMessages([]);
    setOnlineCount(0);
    setShowLogoutConfirm(false);
  }, []);

  const requestLogout = useCallback(() => {
    setShowLogoutConfirm(true);
  }, []);

  const cancelLogout = useCallback(() => {
    setShowLogoutConfirm(false);
  }, []);

  const confirmLogout = useCallback(() => {
    logout();
  }, [logout]);

  const formatTime = useCallback((timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }, []);

  const value = {
    user,
    token,
    name,
    messages,
    onlineCount,
    authLoading,
    authError,
    authSuccess,
    isInitialized,
    isRegister,
    prefillEmail,
    prefillPassword,
    showLogoutConfirm,
    shakeTrigger,
    typingUsers,
    messagesEndRef,
    login,
    register,
    joinAsGuest,
    sendMessage,
    logout,
    requestLogout,
    cancelLogout,
    confirmLogout,
    emitTyping,
    emitStopTyping,
    formatTime,
    setAuthError,
    setAuthSuccess,
    setIsRegister,
    setPrefillEmail,
    setPrefillPassword,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};

export default ChatContext;