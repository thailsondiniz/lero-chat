import React from "react";
import { useChat } from "../context/ChatContext";

export const TypingIndicator = () => {
  const { typingUsers, name } = useChat();
  
  // Filter out current user and get typing user names
  const typingNames = Array.from(typingUsers.values())
    .map((u) => u.name)
    .filter((n) => n !== name);

  if (typingNames.length === 0) return null;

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
    <div className="flex justify-center py-0.5">
      <span className="
        text-[#66869B]
        text-xs
        italic
        flex items-center gap-1
        drop-shadow-[0_1px_1px_white]
        bg-transparent
      ">
        <span className="flex gap-0.5">
          <span className="w-1.5 h-1.5 bg-[#66869B] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="w-1.5 h-1.5 bg-[#66869B] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="w-1.5 h-1.5 bg-[#66869B] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        </span>
        {getTypingText()}
      </span>
    </div>
  );
};

export default TypingIndicator;