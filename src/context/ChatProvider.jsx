import { useChatConnection } from "../hooks/useChatConnection";
import { useAuth } from "./auth";
import { ChatContext } from "./chat";

export const ChatProvider = ({ children }) => {
  const { session, logout } = useAuth();
  const chat = useChatConnection(session, logout);

  return <ChatContext.Provider value={chat}>{children}</ChatContext.Provider>;
};
