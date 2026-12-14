import React from "react";
import { useChat } from "../context/ChatContext";

export const MessageList = () => {
  const { messages, name, formatTime, messagesEndRef, typingUsers } = useChat();
  
  // Filter out current user and get typing user names
  const typingNames = Array.from(typingUsers.values())
    .map((u) => u.name)
    .filter((n) => n !== name);

  const getTypingText = () => {
    if (typingNames.length === 1) {
      return `${typingNames[0]} está digitando...`;
    } else if (typingNames.length === 2) {
      return `${typingNames[0]} e ${typingNames[1]} estão digitando...`;
    } else {
      return `${typingNames[0]}, ${typingNames[1]} e mais ${typingNames.length - 2} pessoa(s) estão digitando...`;
    }
  };

  return (
    <div className="
      flex-1
      min-h-0
      relative
      overflow-y-auto
      p-4
      space-y-4
      bg-gradient-to-b
      from-[#BDEEFF]
      via-[#E7F8FF]
      via-[#F7FCFF]
      to-white
    ">
      {/* Reflexo superior da área */}
      <div className="
        absolute inset-x-0 top-0
        h-28
        bg-gradient-to-b
        from-white/35
        to-transparent
        pointer-events-none
      " />

      <div className="relative z-10 space-y-4">
        {messages.map((msg, i) => {
          {/* Mensagens do sistema */}
          if (msg.system) {
            return (
              <div key={i} className="flex justify-center">
                <span className="
                  text-[#66869B]
                  text-xs
                  italic
                  drop-shadow-[0_1px_1px_white]
                ">
                  🟢 {msg.text}
                </span>
              </div>
            );
          }

          {/* Mensagens normais */}
          return (
            <div
              key={i}
              className={`flex flex-col ${msg.name === name ? "items-end" : "items-start"}`}
            >
              <span className="text-[12px] text-[#527D9B] mb-1">
                {msg.name === name ? "Você" : msg.name}{" "}
                {formatTime(msg.createdAt)}
              </span>

              <div className={`
                relative
                max-w-[80%]
                sm:max-w-[65%]
                px-3 py-2
                rounded-[8px]
                text-sm
                break-words
                border
                shadow-[0_2px_5px_rgba(40,100,140,0.12)]
                ${msg.name === name
                  ? `
                    bg-gradient-to-b
                    from-[#E5F7FF]
                    via-[#D7EEFC]
                    to-[#C6E5F7]
                    border-[#A8D6EF]
                    text-[#245477]
                  `
                  : `
                    bg-gradient-to-b
                    from-white
                    via-[#F8FCFF]
                    to-[#EAF5FA]
                    border-[#D1E5EF]
                    text-[#3B5364]
                  `
                }
              `}>
                {/* Reflexo da mensagem */}
                <div className="
                  absolute inset-x-1 top-[1px]
                  h-1/3
                  rounded-t-lg
                  bg-gradient-to-b
                  from-white/60
                  to-transparent
                  pointer-events-none
                " />

                <p className="relative z-10">{msg.text}</p>
              </div>
            </div>
          );
        })}

        {/* Typing indicator - inside chat flow */}
        {typingNames.length > 0 && (
          <div key="typing-indicator" className="flex justify-center py-1">
            <span className="
              text-[#66869B]
              text-xs
              italic
              flex items-center gap-1
              drop-shadow-[0_1px_1px_white]
            ">
              <span className="flex gap-0.5">
                <span className="w-1.5 h-1.5 bg-[#66869B] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-[#66869B] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-[#66869B] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </span>
              {getTypingText()}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default MessageList;