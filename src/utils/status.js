export const STATUS = {
  available: { label: "Disponível", light: "#B9F07A", dark: "#3E9E2F", border: "#2C7A22" },
  away: { label: "Ausente", light: "#FFE79A", dark: "#E8A800", border: "#B07D00" },
  busy: { label: "Ocupado", light: "#FFAE9E", dark: "#D0342C", border: "#9E241E" },
  invisible: { label: "Invisível", light: "#E3E9ED", dark: "#98A6B0", border: "#75848F" },
  offline: { label: "Offline", light: "#E3E9ED", dark: "#98A6B0", border: "#75848F" },
};

// opções que a pessoa pode escolher ("offline" é só o que os outros veem)
export const STATUS_OPTIONS = ["available", "away", "busy", "invisible"];
export const MAX_DESCRIPTION = 80;
