import { useEffect, useRef } from "react";
import { useAuth } from "../context/auth";
import { useChat } from "../context/chat";
import { formatTime } from "../utils/messages";
import { TypingIndicator } from "./TypingIndicator";
import { BuddyIcon } from "./BuddyIcon";

export const MessageList = () => {
  const { session } = useAuth();
  const { messages, typingNames, active, contacts, presence, profile } = useChat();
  const friendName = contacts.friends.find((friend) => friend.id === active)?.name;
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  return (
    <div className="flex-1 min-h-0 relative overflow-y-auto p-4 bg-gradient-to-b from-[#BDEEFF] via-[#F7FCFF] to-white">
      {/* Reflexo superior da área */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/35 to-transparent pointer-events-none" />

      <div className="relative z-10 space-y-4">
        {messages.map((msg) => {
          if (msg.system) {
            return (
              <div key={msg._id} className="flex justify-center">
                <span className="text-[#66869B] text-xs italic drop-shadow-[0_1px_1px_white]">
                  {msg.text}
                </span>
              </div>
            );
          }

          const mine = msg.senderId === session.user.id;
          // no 1v1 a mensagem não traz o nome: é o do contato da conversa
          const author = mine ? "Você" : msg.name || friendName;

          // status atual de quem enviou (quem não está na lista aparece offline)
          const status = mine ? profile.status : presence[msg.senderId] || "offline";

          return (
            <div key={msg._id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              <span className="flex items-center gap-1 text-[12px] text-[#527D9B] mb-1">
                <BuddyIcon status={status} />
                <span>
                  {author}
                  {msg.guest && !mine && " (visitante)"} {formatTime(msg.createdAt)}
                </span>
              </span>

              <div
                className={`relative max-w-[80%] sm:max-w-[65%] px-3 py-2 rounded-[8px] text-sm break-words
                  border shadow-[0_2px_5px_rgba(40,100,140,0.12)] bg-gradient-to-b
                  ${
                    mine
                      ? "from-[#E5F7FF] via-[#D7EEFC] to-[#C6E5F7] border-[#A8D6EF] text-[#245477]"
                      : "from-white via-[#F8FCFF] to-[#EAF5FA] border-[#D1E5EF] text-[#3B5364]"
                  }`}
              >
                {/* Reflexo da mensagem */}
                <div className="absolute inset-x-1 top-[1px] h-1/3 rounded-t-lg bg-gradient-to-b from-white/60 to-transparent pointer-events-none" />
                <p className="relative z-10">{msg.text}</p>
              </div>
            </div>
          );
        })}

        <TypingIndicator names={typingNames} />
        <div ref={endRef} />
      </div>
    </div>
  );
};
