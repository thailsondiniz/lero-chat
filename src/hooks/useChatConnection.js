import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_URL, PUBLIC_ROOM } from "../config";
import { errorMessage, friendsAPI, groupsAPI, messagesAPI } from "../services/api";
import { groupIdOf, groupKey } from "../utils/conversation";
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
const markRead = (conversation) => {
  const groupId = groupIdOf(conversation);
  const request = groupId ? groupsAPI.markRead(groupId) : friendsAPI.markRead(conversation);
  request.catch(() => {});
};

// para onde vai o que é digitado na conversa
const target = (conversation) => {
  if (conversation === PUBLIC_ROOM) return {};
  const group = groupIdOf(conversation);
  return group ? { group } : { to: conversation };
};

const getHistory = (conversation) => {
  if (conversation === PUBLIC_ROOM) return messagesAPI.getPublic();
  const groupId = groupIdOf(conversation);
  return groupId ? groupsAPI.getMessages(groupId) : messagesAPI.getDirect(conversation);
};

export function useChatConnection(session, logout) {
  const socketRef = useRef(null);
  const activeRef = useRef(PUBLIC_ROOM);

  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState({});
  const [onlineCount, setOnlineCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [contacts, setContacts] = useState(NO_FRIENDS);
  const [groups, setGroups] = useState([]);
  const [selected, setSelected] = useState(PUBLIC_ROOM);
  const [unread, setUnread] = useState({});
  const [typing, setTyping] = useState({});
  const [notice, setNotice] = useState("");
  const [shakeCount, setShakeCount] = useState(0);
  const [presence, setPresence] = useState({});
  const [profile, setProfile] = useState(() => ({
    name: session?.user.name || "",
    status: session?.user.status || "available",
    description: session?.user.description || "",
  }));

  // se o contato for removido, volta para a sala geral
  // o mesmo ao sair de um grupo
  const exists =
    contacts.friends.some((friend) => friend.id === selected) ||
    groups.some((group) => groupKey(group.id) === selected);
  const active = exists ? selected : PUBLIC_ROOM;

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

  const loadGroups = useCallback(async () => {
    try {
      const { data } = await groupsAPI.list();
      setGroups(data);
      setUnread((prev) => ({
        ...prev,
        ...Object.fromEntries(
          data.map((group) => {
            const key = groupKey(group.id);
            return [key, key === activeRef.current ? 0 : group.unread];
          }),
        ),
      }));
    } catch (error) {
      setNotice(errorMessage(error, "Não foi possível carregar os grupos."));
    }
  }, []);

  const loadHistory = useCallback(
    async (conversation) => {
      try {
        addMessages(conversation, (await getHistory(conversation)).data);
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

    const setUserTyping = ({ userId, name, direct, group }, isTyping) => {
      if (userId === user.id) return;
      const conversation = group ? groupKey(group) : direct ? userId : PUBLIC_ROOM;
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
      if (!user.guest) {
        loadContacts();
        loadGroups();
      }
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
    socket.on("groupMessage", (message) => receive(groupKey(message.group), message));
    socket.on("groupsChanged", loadGroups);
    socket.on("groupRead", ({ groupId }) => setUnread((prev) => ({ ...prev, [groupKey(groupId)]: 0 })));
    socket.on("onlineCount", setOnlineCount);
    socket.on("onlineUsers", setOnlineUsers);
    socket.on("presence", setPresence);
    socket.on("profile", (next) => setProfile((prev) => ({ ...prev, ...next })));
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
  }, [session, logout, addMessages, loadContacts, loadGroups, loadHistory]);

  // Retorna true se a mensagem foi salva no servidor
  const sendMessage = useCallback(async (text) => {
    const socket = socketRef.current;
    if (!socket?.connected) {
      setNotice("Sem conexão. Tente novamente em instantes.");
      return false;
    }

    try {
      const reply = await socket
        .timeout(8000)
        .emitWithAck("sendMessage", { text, ...target(activeRef.current) });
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
    socket.emit(event, target(conversation));
  }, []);

  // muda nome, status e/ou descrição; o servidor responde com o evento "profile"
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

  // as ações de grupo devolvem o erro para a própria janela mostrar
  const groupAction = useCallback(
    async (request) => {
      try {
        const { data } = await request();
        await loadGroups();
        return { data, error: null };
      } catch (error) {
        return { data: null, error: errorMessage(error, "Não foi possível atualizar o grupo.") };
      }
    },
    [loadGroups],
  );

  const createGroup = useCallback(
    async (name, memberIds) => {
      const { data, error } = await groupAction(() => groupsAPI.create(name, memberIds));
      return { id: data?.id, error };
    },
    [groupAction],
  );
  const addGroupMembers = useCallback(
    async (groupId, memberIds) =>
      (await groupAction(() => groupsAPI.addMembers(groupId, memberIds))).error,
    [groupAction],
  );
  const removeGroupMember = useCallback(
    async (groupId, userId) =>
      (await groupAction(() => groupsAPI.removeMember(groupId, userId))).error,
    [groupAction],
  );

  return {
    groups,
    createGroup,
    addGroupMembers,
    removeGroupMember,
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
