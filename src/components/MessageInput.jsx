import React, { useState, useRef, useEffect } from "react";
import { VscSend, VscSmiley } from "react-icons/vsc";
import { useChat } from "../context/ChatContext";

// Common emojis for quick access
const EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂",
  "🙂", "😊", "😇", "🥰", "😍", "🤩", "😘", "😗",
  "😎", "🤓", "😜", "😝", "😋", "😛", "🤗", "🤭",
  "🤔", "🤐", "🤨", "😐", "😑", "😶", "😏", "😒",
  "🙄", "😬", "🤥", "😌", "😔", "😪", "🤤", "😴",
  "😷", "🤒", "🤕", "🤢", "🤮", "🤧", "😇", "🤠",
  "🥳", "😸", "😹", "😺", "😻", "😼", "😽", "🙀",
  "😿", "😾", "🙈", "🙉", "🙊", "💋", "💌", "💘",
  "💝", "💖", "💗", "💓", "💞", "💕", "💟", "❤️",
  "🧡", "💛", "💚", "💙", "💜", "🤎", "🖤", "🤍",
  "💔", "❣️", "💯", "👍", "👎", "👌", "✌️", "🤞",
  "🤟", "🤘", "🤙", "👈", "👉", "👆", "👇", "☝️",
  "👋", "🤚", "🖐️", "✋", "🖖", "👏", "🙌", "🤝",
  "🙏", "✍️", "💅", "🤳", "💪", "🦵", "🦿", "🦾",
  "👀", "👁️", "🧠", "🫀", "🦷", "🦴", "👂", "👃",
  "👣", "💭", "💤", "🎉", "🎊", "🎈", "🎁", "🎂",
  "🍰", "🍩", "☕", "🍺", "🍻", "🍷", "🥂", "🍕",
  "🍔", "🍟", "🌭", "🍿", "🌮", "🌯", "🥪", "🥗",
];

export const MessageInput = () => {
  const { name, sendMessage, emitTyping, emitStopTyping } = useChat();
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef(null);
  const emojiToggleRef = useRef(null);
  const inputWrapperRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target) &&
          emojiToggleRef.current && !emojiToggleRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSend = () => {
    if (!message.trim()) return;
    sendMessage(message);
    setMessage("");
    // Stop typing is handled in sendMessage via context
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setMessage(value);
    
    // Emit typing event
    emitTyping();
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout to emit stopTyping after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      emitStopTyping();
    }, 2000);
  };

  const insertEmoji = (emoji) => {
    setMessage((prev) => prev + emoji);
    // Emit typing when inserting emoji
    emitTyping();
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout to emit stopTyping after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      emitStopTyping();
    }, 2000);
    
    // Keep focus on input for continued typing
    setTimeout(() => {
      const input = inputWrapperRef.current?.querySelector("input");
      input?.focus();
    }, 0);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  if (!name) return null;

  return (
    <div className="
      relative
      flex items-center
      gap-2
      sm:gap-3
      p-2
      sm:p-3
      md:p-4
      flex-shrink-0
      flex-nowrap
      bg-gradient-to-b
      from-[#F5FCFF]
      via-[#EAF7FD]
      to-[#D8EDF8]
      border-t border-[#A9D9ED]
      shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)]
    ">
      {/* Campo de mensagem com emoji picker */}
      <div ref={inputWrapperRef} className="relative flex-1 min-w-0 w-full">
        <input
          type="text"
          placeholder="Digite uma mensagem..."
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="
            flex-1
            min-w-0
            w-full
            px-3 py-2
            sm:py-3
            pr-12
            text-sm
            text-[#34566C]
            bg-white
            border border-[#B6D6E6]
            rounded-[5px]
            outline-none
            shadow-[inset_0_1px_3px_rgba(0,0,0,0.08)]
            placeholder:text-[#91A9B8]
            focus:border-[#48A9DE]
            focus:shadow-[0_0_4px_rgba(44,157,218,0.4)]
          "
        />

        {/* Emoji toggle button (inside input, right side) */}
        <button
          ref={emojiToggleRef}
          type="button"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="
            emoji-toggle-btn
            absolute right-2 top-1/2 -translate-y-1/2
            p-1
            text-[#527D9B]
            hover:text-[#0870B7]
            transition-colors
          "
          aria-label="Emojis"
        >
          <VscSmiley size={20} />
        </button>

        {/* Emoji Picker Popover */}
        {showEmojiPicker && (
          <div
            ref={emojiPickerRef}
            className="emoji-picker"
            role="dialog"
            aria-label="Selecionar emoji"
          >
            <div className="emoji-grid" style={{ maxWidth: "300px" }}>
              {EMOJIS.map((emoji, index) => (
                <button
                  key={index}
                  type="button"
                  className="emoji-btn"
                  onClick={() => insertEmoji(emoji)}
                  aria-label={emoji}
                  style={{ minWidth: "36px", minHeight: "36px" }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Botão enviar */}
      <button
        onClick={handleSend}
        aria-label="Enviar mensagem"
        className="
          relative
          overflow-hidden
          flex-shrink-0
          w-[44px] h-[44px]
          sm:w-[50px] sm:h-[50px]
          min-w-[44px]
          sm:min-w-[50px]
          flex items-center justify-center
          rounded-[6px]
          border border-[#0870B7]
          bg-gradient-to-b
          from-[#83D8FF]
          via-[#26A5EA]
          to-[#0873C1]
          shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_2px_4px_rgba(0,0,0,0.2)]
          hover:brightness-110
          active:brightness-90
          cursor-pointer
        "
      >
        {/* Reflexo */}
        <div className="
          absolute inset-x-0 top-0 h-1/2
          bg-gradient-to-b
          from-white/50
          to-transparent
          pointer-events-none
        " />

        <VscSend className="relative z-10 drop-shadow" color="#FFFFFF" size={22} />
      </button>
    </div>
  );
};

export default MessageInput;