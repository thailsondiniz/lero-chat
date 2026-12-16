import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/auth";
import { useChat } from "../context/chat";
import { WindowHeader } from "./WindowHeader";
import { ChatRoom } from "./ChatRoom";
import { LoginForm } from "./LoginForm";
import { ConfirmDialog } from "./ConfirmDialog";
import backgroundImage from "../assets/Windows7_Img0.webp";

const NORMAL_SIZE = `
  w-full h-full
  sm:w-[90%] sm:h-[60vh]
  md:w-[500px] md:h-[70vh]
  lg:w-[700px] lg:h-[80vh]
  xl:w-[800px] xl:h-[85vh]
`;

// a janela de login é um pouco menor que a do chat
const LOGIN_SIZE = `
  w-full h-full
  sm:w-[80%] sm:h-[60vh]
  md:w-[440px] md:h-[65vh]
  lg:w-[580px] lg:h-[72vh]
  xl:w-[660px] xl:h-[76vh]
`;

export const ChatWindow = () => {
  const { session, logout } = useAuth();
  const { shakeCount } = useChat();
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const chatCardRef = useRef(null);

  // Treme a janela quando chega mensagem de outra pessoa
  useEffect(() => {
    const card = chatCardRef.current;
    if (!shakeCount || !card) return undefined;

    card.classList.add("shake-animation");
    const timeout = setTimeout(() => card.classList.remove("shake-animation"), 500);
    return () => clearTimeout(timeout);
  }, [shakeCount]);

  const size = minimized
    ? "w-full max-w-[360px] self-end"
    : maximized
      ? "w-full h-full"
      : session ? NORMAL_SIZE : LOGIN_SIZE;

  return (
    <div
      className={`w-full h-[100dvh] flex items-center justify-center bg-cover bg-center bg-no-repeat
        ${maximized ? "p-0" : "p-0 sm:p-5"}`}
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div
        ref={chatCardRef}
        className={`aero-window ${maximized ? "aero-maximized" : ""} relative flex flex-col overflow-hidden ${size}`}
      >

        <WindowHeader
          minimized={minimized}
          maximized={maximized}
          onMinimize={() => setMinimized((value) => !value)}
          onMaximize={() => {
            setMinimized(false);
            setMaximized((value) => !value);
          }}
          onClose={session ? () => setConfirmLogout(true) : undefined}
        />

        {/* escondido (e não desmontado) para não perder o que foi digitado */}
        <div className={minimized ? "hidden" : "aero-client flex flex-col flex-1 min-h-0"}>
          {session ? <ChatRoom /> : <LoginForm />}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={() => logout()}
        title="Sair do chat"
        message={
          session?.user.guest
            ? "Deseja sair do chat?"
            : "Tem certeza que deseja sair da sua conta? Você será redirecionado para a tela de login."
        }
        confirmText="Sim, sair"
        cancelText="Cancelar"
      />
    </div>
  );
};
