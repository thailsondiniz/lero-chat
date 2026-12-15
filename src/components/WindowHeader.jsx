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

      {/* Controles da janela */}
      <div className="relative z-10 flex items-start gap-[2px]">
        {/* Minimizar */}
        <button
          type="button"
          aria-label={minimized ? "Restaurar" : "Minimizar"}
          onClick={onMinimize}
          className="
            w-[27px] h-[23px]
            flex items-center justify-center
            rounded-b-[4px]
            border border-[#3288B8]
            bg-gradient-to-b
            from-[#E4FAFF]
            via-[#A9E3F9]
            to-[#4DA9D5]
            text-[#174B70]
            text-xs
            font-bold
            shadow-[inset_0_1px_1px_white,0_1px_2px_rgba(0,0,0,0.2)]
            hover:brightness-110
            active:brightness-90
          "
        >
          _
        </button>

        {/* Maximizar */}
        <button
          type="button"
          aria-label={maximized ? "Restaurar tamanho" : "Maximizar"}
          onClick={onMaximize}
          className="
            w-[27px] h-[23px]
            flex items-center justify-center
            rounded-b-[4px]
            border border-[#3288B8]
            bg-gradient-to-b
            from-[#E4FAFF]
            via-[#A9E3F9]
            to-[#4DA9D5]
            text-[#174B70]
            font-bold
            shadow-[inset_0_1px_1px_white,0_1px_2px_rgba(0,0,0,0.2)]
            hover:brightness-110
            active:brightness-90
          "
        >
          {maximized ? "❐" : "□"}
        </button>

        {/* Fechar / Logout */}
        <button
          type="button"
          aria-label="Sair da conta"
          onClick={onClose}
          disabled={!onClose}
          className="
            w-[28px] h-[23px]
            flex items-center justify-center
            rounded-b-[4px]
            border border-[#B94D43]
            bg-gradient-to-b
            from-[#FFD2C7]
            via-[#F36B5B]
            to-[#C82D26]
            text-white
            text-sm
            font-bold
            shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_1px_2px_rgba(0,0,0,0.2)]
            hover:brightness-110
            active:brightness-90
            cursor-pointer
            disabled:opacity-50
            disabled:cursor-default
          "
        >
          ×
        </button>
      </div>
    </div>
  );
};
