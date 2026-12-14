import React from "react";
import { ChatProvider } from "./context/ChatContext";
import { ChatWindow } from "./components";

export const Chat = () => {
  return (
    <ChatProvider>
      <ChatWindow />
    </ChatProvider>
  );
};

export default Chat;