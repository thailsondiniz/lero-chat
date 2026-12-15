import { useState, useRef, useEffect, useCallback } from "react";
import { VscSend, VscSmiley } from "react-icons/vsc";
import { useChat } from "../context/chat";

// Common emojis for quick access
const EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂",
  "🙂", "😊", "😇", "🥰", "😍", "🤩", "😘", "😗",
  "😎", "🤓", "😜", "😝", "😋", "😛", "🤗", "🤭",
  "🤔", "🤐", "🤨", "😐", "😑", "😶", "😏", "😒",
  "🙄", "😬", "🤥", "😌", "😔", "😪", "🤤", "😴",
  "😷", "🤒", "🤕", "🤢", "🤮", "🤧", "🤯", "🤠",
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

export const MessageInput = ({ conversation }) => {
  const { sendMessage, sendTyping } = useChat();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef(null);
  const emojiToggleRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const lastTypingRef = useRef(0);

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

  const stopTyping = useCallback(() => {
    clearTimeout(typingTimeoutRef.current);
    if (!lastTypingRef.current) return;
    lastTypingRef.current = 0;
    sendTyping("stopTyping", conversation);
  }, [sendTyping, conversation]);

  useEffect(() => stopTyping, [stopTyping]);

  // Avisa que está digitando (no máximo a cada 1,5s) e para após 2s sem digitar
  const notifyTyping = () => {
    if (Date.now() - lastTypingRef.current > 1500) {
      lastTypingRef.current = Date.now();
      sendTyping("typing", conversation);
    }
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(stopTyping, 2000);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || sending) return;

    setSending(true);
    stopTyping();
    // o texto só é apagado se o servidor confirmar
    if (await sendMessage(text)) setMessage("");
    setSending(false);
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    notifyTyping();
  };

  const insertEmoji = (emoji) => {
    setMessage((prev) => prev + emoji);
    notifyTyping();
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="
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
      <div className="relative flex-1 min-w-0 w-full">
        <input
          ref={inputRef}
          type="text"
          maxLength={1000}
          aria-label="Mensagem"
          placeholder="Digite uma mensagem..."
          value={message}
          onChange={handleChange}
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
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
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
        type="submit"
        disabled={sending}
        aria-label="Enviar mensagem"
        title="Enviar"
        className="aero-button aero-send"
      >
        <VscSend size={20} />
      </button>
    </form>
  );
};
