import { useId } from "react";
import { STATUS } from "../utils/status";

// Bonequinho de status no estilo dos mensageiros antigos
export const BuddyIcon = ({ status = "available", decorative = false }) => {
  const { label, light, dark, border } = STATUS[status] || STATUS.offline;
  const gradient = useId();

  return (
    <svg
      viewBox="0 0 16 16"
      className="w-4 h-4 shrink-0"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradient})`} stroke={border} strokeWidth="0.8">
        <path d="M2 15c0-4.200 2.400-6.500 6-6.500s6 2.300 6 6.500z" />
        <circle cx="8" cy="4.800" r="3.600" />
      </g>
    </svg>
  );
};
