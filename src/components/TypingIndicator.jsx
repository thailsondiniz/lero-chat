import { typingText } from "../utils/messages";

export const TypingIndicator = ({ names }) => {
  if (names.length === 0) return null;

  return (
    <div className="flex justify-center py-1">
      <span className="text-[#66869B] text-xs italic flex items-center gap-1 drop-shadow-[0_1px_1px_white]">
        <span className="flex gap-0.5">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="w-1.5 h-1.5 bg-[#66869B] rounded-full animate-bounce"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
        {typingText(names)}
      </span>
    </div>
  );
};
