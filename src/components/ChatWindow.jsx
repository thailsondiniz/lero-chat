import React, { useEffect } from "react";
import { useChat } from "../context/ChatContext";
import { WindowHeader } from "./WindowHeader";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { LoginForm } from "./LoginForm";
import { ConfirmDialog } from "./ConfirmDialog";
import backgroundImage from "../assets/Windows7_Img0.webp";

export const ChatWindow = () => {
  const { name, isInitialized, showLogoutConfirm, cancelLogout, confirmLogout, shakeTrigger } = useChat();
  const chatCardRef = React.useRef(null);

  // Apply shake animation when shakeTrigger changes
  useEffect(() => {
    if (chatCardRef.current) {
      chatCardRef.current.classList.add("shake-animation");
      const timeout = setTimeout(() => {
        chatCardRef.current?.classList.remove("shake-animation");
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [shakeTrigger]);

  if (!isInitialized) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <div className="text-white text-lg">Carregando...</div>
      </div>
    );
  }

  return (
    <div
      className="
        w-full h-[100dvh]
        sm:h-screen
        flex items-center justify-center
        p-0 sm:p-5
        bg-cover bg-center bg-no-repeat
      "
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div 
        ref={chatCardRef}
        className={`relative
          w-full h-full
          sm:w-[90%] 
          sm:h-[60vh]
          md:w-[500px]
          md:h-[70vh]
          lg:w-[700px]
          lg:h-[80vh]
          xl:w-[800px]
          xl:h-[85vh]
          flex flex-col
          overflow-hidden
          rounded-2xl border border-white/20 bg-white/15 text-white backdrop-blur-md
        `}>
        {/* REFLEXO DA MOLDURA */}
        <div className="
          absolute inset-0
          rounded-[inherit]
          border border-white/40
          pointer-events-none
          z-30
        " />

        <WindowHeader />

        {!name ? (
          <LoginForm />
        ) : (
          <>
            <MessageList />
            <MessageInput />
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={showLogoutConfirm}
        onClose={cancelLogout}
        onConfirm={confirmLogout}
        title="Sair da conta"
        message="Tem certeza que deseja sair da sua conta? Você será redirecionado para a tela de login."
        confirmText="Sim, sair"
        cancelText="Cancelar"
        isDanger={true}
      />
    </div>
  );
};

export default ChatWindow;