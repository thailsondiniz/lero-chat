import React from "react";

export const ConfirmDialog = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Confirmar", 
  message = "Tem certeza que deseja realizar esta ação?",
  confirmText = "Sim",
  cancelText = "Não",
  isDanger = false
}) => {
  if (!isOpen) return null;

  const buttonConfirmClass = isDanger
    ? "bg-gradient-to-b from-[#FFD2C7] via-[#F36B5B] to-[#C82D26] border-[#B94D43] text-white hover:brightness-110 active:brightness-90"
    : "bg-gradient-to-b from-[#83D8FF] via-[#26A5EA] to-[#0873C1] border-[#0870B7] text-white hover:brightness-110 active:brightness-90";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      {/* Overlay click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Dialog - Windows 95/98 style */}
      <div className="
        relative z-10
        w-full max-w-[320px] min-w-[280px]
        bg-gradient-to-b from-[#F0F0F0] to-[#D4D0C8]
        border-2 border-[#FFFFFF] border-t-[transparent] border-l-[transparent]
        shadow-[0_4px_16px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.8)]
        rounded-none
        overflow-hidden
        font-sans
      ">
        {/* Title bar */}
        <div className="
          h-7
          flex items-center justify-between
          px-2
          bg-gradient-to-r from-[#000080] to-[#1084D0]
          text-white
          text-[11px]
          font-bold
          select-none
          border-b border-[#000040]
        ">
          <span className="truncate">{title}</span>
          <button
            onClick={onClose}
            className="
              w-5 h-5 min-w-[20px]
              flex items-center justify-center
              bg-gradient-to-b from-[#F0F0F0] to-[#D4D0C8]
              border border-[#FFFFFF] border-t-[transparent] border-l-[transparent] border-r-[#404040] border-b-[#404040]
              text-[#000000]
              text-[12px] leading-none
              font-bold
              hover:bg-[#E0E0E0]
              active:bg-[#D0D0D0]
              flex-shrink-0
            "
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-4 pb-3">
          <div className="flex items-start gap-3">
            {/* Warning icon */}
            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center mt-0.5">
              <svg 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="12" r="11" stroke="#FFB900" stroke-width="1.5" fill="#FFF8E1"/>
                <path d="M12 6V11M12 14V14.5" stroke="#FF8C00" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </div>
            <p className="text-[13px] text-[#000000] leading-relaxed pt-0.5 min-w-0">
              {message}
            </p>
          </div>
        </div>

        {/* Buttons bar */}
        <div className="
          bg-gradient-to-t from-[#E8E8E8] to-[#F0F0F0]
          border-t border-[#FFFFFF]
          flex items-center justify-end
          gap-2
          px-3 py-3
        ">
          <button
            onClick={onClose}
            className="
              min-w-[75px] h-7
              flex items-center justify-center
              px-3
              bg-gradient-to-b from-[#F0F0F0] to-[#D4D0C8]
              border border-[#FFFFFF] border-t-[transparent] border-l-[transparent] border-r-[#404040] border-b-[#404040]
              text-[#000000]
              text-[11px]
              font-bold
              hover:bg-[#E0E0E0]
              active:bg-[#D0D0D0]
              active:border-r-[#FFFFFF] active:border-b-[#FFFFFF] active:border-t-[#404040] active:border-l-[#404040]
            "
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="
              min-w-[75px] h-7
              flex items-center justify-center
              px-3
              border border-[#FFFFFF] border-t-[transparent] border-l-[transparent] border-r-[#404040] border-b-[#404040]
              text-[11px]
              font-bold
              {buttonConfirmClass}
              active:border-r-[#FFFFFF] active:border-b-[#FFFFFF] active:border-t-[#404040] active:border-l-[#404040]
            "
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;