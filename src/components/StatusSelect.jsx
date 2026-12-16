import { useEffect, useRef, useState } from "react";
import { STATUS, STATUS_OPTIONS } from "../utils/status";
import { BuddyIcon } from "./BuddyIcon";

export const StatusSelect = ({ value, onChange, compact = false }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.type === "keydown" ? event.key === "Escape" : !ref.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Status: ${STATUS[value].label}`}
        className={`flex items-center gap-1 rounded-[3px] cursor-pointer text-[#245477] ${
          compact ? "px-0.5 max-lg:py-1.5 hover:bg-white/70" : "px-2 py-1 text-[13px] bg-white border border-[#9CC3DA]"
        }`}
      >
        {!compact && <BuddyIcon status={value} decorative />}
        <span>{compact ? `(${STATUS[value].label})` : STATUS[value].label}</span>
        <span aria-hidden="true" className="text-[9px]">▼</span>
      </button>

      {open && (
        <ul className="absolute left-0 top-full z-40 mt-0.5 w-36 py-1 bg-white border border-[#9CC3DA] rounded shadow-lg">
          {STATUS_OPTIONS.map((status) => (
            <li key={status}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  if (status !== value) onChange(status);
                }}
                className={`flex w-full items-center gap-2 px-2 py-1 max-lg:py-2.5 text-left text-[13px] text-[#1F3F5A] cursor-pointer hover:bg-[#E5F7FF] ${
                  status === value ? "font-bold" : ""
                }`}
              >
                <BuddyIcon status={status} decorative />
                {STATUS[status].label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
