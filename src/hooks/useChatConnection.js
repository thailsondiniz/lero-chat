import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_URL, PUBLIC_ROOM } from "../config";
import { errorMessage, friendsAPI, messagesAPI } from "../services/api";
import { loadGuestStatus, saveGuestStatus } from "../services/session";
import { mergeMessages } from "../utils/messages";
import notificationSound from "../assets/msn_messenger.mp3";

const NO_FRIENDS = { friends: [], incoming: [], outgoing: [] };

const playNotification = () => {
  const audio = new Audio(notificationSound);
  audio.volume = 0.5;
  audio.play().catch(() => {});
};

// se falhar, a conversa só volta a aparecer como não lida no próximo carregamento
const markRead = (userId) => friendsAPI.markRead(userId).catch(() => {});

export function useChatConnection(session, logout) {
  const socketRef = useRef(null);
  const activeRef = useRef(PUBLIC_ROOM);

  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState({});
  const [onlineCount, setOnlineCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [contacts, setContacts] = useState(NO_FRIENDS);
  const [selected, setSelected] = useState(PUBLIC_ROOM);
  const [unread, setUnread] = useState({});
  const [typing, setTyping] = useState({});
  const [notice, setNotice] = useState("");
  const [shakeCount, setShakeCount] = useState(0);
  const [presence, setPresence] = useState({});
  const [profile, setProfile] = useState(() => ({
    status: session?.user.status || "available",
    description: session?.user.description || "",
  }));

  // se o contato for removido, volta para a sala geral
  const active = contacts.friends.some((friend) => friend.id === selected) ? selected : PUBLIC_ROOM;

  const addMessages = useCallback((conversation, incoming) => {
    setMessages((prev) => ({
      ...prev,
      [conversation]: mergeMessages(prev[conversation], incoming),
    }));
  }, []);

  const loadContacts = useCallback(async () => {
    try {
      const { data } = await friendsAPI.list();
      setContacts(data);
      // o servidor sabe o que chegou com a pessoa desconectada
      setUnread((prev) => ({
        ...prev,
        ...Object.fromEntries(
          data.friends.map((friend) => [friend.id, friend.id === activeRef.current ? 0 : friend.unread]),
        ),
      }));
    } catch (error) {
      setNotice(errorMessage(error, "Não foi possível carregar os contatos."));
    }
  }, []);

  const loadHistory = useCallback(
    async (conversation) => {
      try {
        const request =
          conversation === PUBLIC_ROOM
            ? messagesAPI.getPublic()
            : messagesAPI.getDirect(conversation);
        addMessages(conversation, (await request).data);
        if (conversation !== PUBLIC_ROOM) markRead(conversation);
      } catch (error) {
        setNotice(errorMessage(error, "Não foi possível carregar as mensagens."));
      }
    },
    [addMessages],
  );

  useEffect(() => {
    activeRef.current = active;
    setUnread((prev) => ({ ...prev, [active]: 0 }));
    if (session && active !== PUBLIC_ROOM) loadHistory(active);
  }, [active, session, loadHistory]);

  useEffect(() => {
    if (!session) return undefined;

    const { token, user } = session;
    // função: relê o status do visitante a cada reconexão
    const socket = io(API_URL, {
      auth: (send) => send({ token, status: user.guest ? loadGuestStatus() : undefined }),
    });
    socketRef.current = socket;

    const receive = (conversation, message) => {
      addMessages(conversation, [message]);
      if (message.system || message.senderId === user.id) return;

      playNotification();
      setShakeCount((count) => count + 1);
      if (conversation !== activeRef.current) {
        setUnread((prev) => ({ ...prev, [conversation]: (prev[conversation] || 0) + 1 }));
      } else if (conversation !== PUBLIC_ROOM) {
        markRead(conversation);
      }
    };

    const setUserTyping = ({ userId, name, direct }, isTyping) => {
      if (userId === user.id) return;
      const conversation = direct ? userId : PUBLIC_ROOM;
      setTyping((prev) => {
        const names = { ...prev[conversation] };
        if (isTyping) names[userId] = name;
        else delete names[userId];
        return { ...prev, [conversation]: names };
      });
    };

    // roda também nas reconexões, para buscar o que foi perdido
    socket.on("connect", () => {
      setConnected(true);
      setNotice("");
      setTyping({});
      loadHistory(PUBLIC_ROOM);
      if (!user.guest) loadContacts();
      if (activeRef.current !== PUBLIC_ROOM) loadHistory(activeRef.current);
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", (error) => {
      setConnected(false);
      // socket.active = falha de rede (tenta de novo). Senão o servidor recusou a sessão.
      if (!socket.active) logout(error.message);
    });

    socket.on("receiveMessage", (message) => receive(PUBLIC_ROOM, message));
    socket.on("directMessage", (message) =>
      receive(message.senderId === user.id ? message.to : message.senderId, message),
    );
    socket.on("onlineCount", setOnlineCount);
    socket.on("onlineUsers", setOnlineUsers);
    socket.on("presence", setPresence);
    socket.on("profile", setProfile);
    socket.on("friendsChanged", loadContacts);
    // conversa lida em outra aba
    socket.on("dmRead", ({ userId }) => setUnread((prev) => ({ ...prev, [userId]: 0 })));
    socket.on("userTyping", (data) => setUserTyping(data, true));
    socket.on("userStopTyping", (data) => setUserTyping(data, false));

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [session, logout, addMessages, loadContacts, loadHistory]);

  // Retorna true se a mensagem foi salva no servidor
  const sendMessage = useCallback(async (text) => {
    const socket = socketRef.current;
    if (!socket?.connected) {
      setNotice("Sem conexão. Tente novamente em instantes.");
      return false;
    }

    const to = activeRef.current === PUBLIC_ROOM ? undefined : activeRef.current;
    try {
      const reply = await socket.timeout(8000).emitWithAck("sendMessage", { text, to });
      setNotice(reply.ok ? "" : reply.error);
      return reply.ok;
    } catch {
      setNotice("O servidor não respondeu. Tente novamente.");
      return false;
    }
  }, []);

  const sendTyping = useCallback((event, conversation) => {
    const socket = socketRef.current;
    if (!socket?.connected) return;
    socket.emit(event, { to: conversation === PUBLIC_ROOM ? undefined : conversation });
  }, []);

  // muda status e/ou descrição; o servidor responde com o evento "profile"
  const updateProfile = useCallback(
    async (changes) => {
      const socket = socketRef.current;
      if (!socket?.connected) {
        setNotice("Sem conexão. Tente novamente em instantes.");
        return false;
      }

      try {
        const reply = await socket.timeout(8000).emitWithAck("updateProfile", changes);
        setNotice(reply.ok ? "" : reply.error);
        if (reply.ok && session.user.guest && changes.status) saveGuestStatus(changes.status);
        return reply.ok;
      } catch {
        setNotice("O servidor não respondeu. Tente novamente.");
        return false;
      }
    },
    [session],
  );

  const changeContact = useCallback(
    async (action, userId) => {
      try {
        await friendsAPI[action](userId);
        await loadContacts();
      } catch (error) {
        setNotice(errorMessage(error, "Não foi possível atualizar o contato."));
      }
    },
    [loadContacts],
  );

  return {
    connected,
    messages: messages[active] || [],
    typingNames: Object.values(typing[active] || {}),
    onlineCount,
    onlineUsers,
    contacts,
    active,
    selectConversation: setSelected,
    unread,
    notice,
    shakeCount,
    presence,
    profile,
    updateProfile,
    sendMessage,
    sendTyping,
    changeContact,
  };
}
