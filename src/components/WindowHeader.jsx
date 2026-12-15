import MSN from "../assets/MSN_messenger_icon.png";

export const WindowHeader = ({ minimized, maximized, onMinimize, onMaximize, onClose }) => {
  return (
    <div className="
      relative
      isolate
      h-[42px] min-h-[42px]
      flex items-center justify-between
      px-2
      overflow-hidden
      bg-white/[0.08]
      backdrop-blur-[16px]
      backdrop-saturate-[180%]
      border-b border-white/50
      shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(255,255,255,0.25),0_1px_5px_rgba(0,0,0,0.12)]
    ">
      {/* Brilho lateral */}
      <div className="
        absolute inset-0
        pointer-events-none
        bg-gradient-to-b
        from-white/35
        via-white/10
        to-transparent
      " />

      {/* Linha de brilho inferior */}
      <div className="
        absolute top-0 inset-x-0
        h-px
        bg-white/90
        pointer-events-none
      " />

      {/* Título */}
      <div className="
        relative z-10
        flex items-center gap-2
        text-[13px]
        font-medium
        tracking-tight
        text-[#082F49]
        drop-shadow-[0_1px_1px_rgba(255,255,255,0.7)]
      ">
        <img src={MSN} alt="" className="w-7 sm:w-7 md:w-7 h-auto object-contain" />
        Lero Chat Messenger
      </div>

      {/* Controles da janela: um bloco só, preso ao topo, como no Windows 7 */}
      <div className="caption-buttons">
        {/* Minimizar */}
        <button
          type="button"
          aria-label={minimized ? "Restaurar" : "Minimizar"}
          title={minimized ? "Restaurar" : "Minimizar"}
          onClick={onMinimize}
          className="caption-button"
        >
          <svg viewBox="0 0 12 10" aria-hidden="true">
            <rect x="1.5" y="6" width="9" height="3" />
          </svg>
        </button>

        {/* Maximizar */}
        <button
          type="button"
          aria-label={maximized ? "Restaurar tamanho" : "Maximizar"}
          title={maximized ? "Restaurar tamanho" : "Maximizar"}
          onClick={onMaximize}
          className="caption-button"
        >
          <svg viewBox="0 0 12 10" aria-hidden="true">
            {maximized ? (
              <path fillRule="evenodd" d="M3.5 .5h8v7h-2v2h-9v-7h3zM5 2.5h4.5V6h.5V2.5zM2.5 5v2.5h5V5z" />
            ) : (
              <path fillRule="evenodd" d="M1 .5h10v9H1zM3.5 3.5v3h5v-3z" />
            )}
          </svg>
        </button>

        {/* Fechar / Logout */}
        <button
          type="button"
          aria-label="Sair da conta"
          title="Fechar"
          onClick={onClose}
          disabled={!onClose}
          className="caption-button caption-close"
        >
          <svg viewBox="0 0 12 10" aria-hidden="true">
            <path d="M1 .5h3L6 2.7 8 .5h3L7.6 5 11 9.5H8L6 7.3 4 9.5H1L4.4 5z" />
          </svg>
        </button>
      </div>
    </div>
  );
};
