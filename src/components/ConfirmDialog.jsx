import { AeroDialog } from "./AeroDialog";

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmar",
  message = "Tem certeza que deseja realizar esta ação?",
  confirmText = "Sim",
  cancelText = "Não",
}) => {
  if (!isOpen) return null;

  const confirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <AeroDialog
      title={title}
      onClose={onClose}
      onSubmit={confirm}
      footer={
        <>
          <button type="submit" autoFocus className="aero-button aero-button-default">
            {confirmText}
          </button>
          <button type="button" onClick={onClose} className="aero-button">
            {cancelText}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        {/* ícone de aviso */}
        <svg viewBox="0 0 32 32" aria-hidden="true" className="w-8 h-8 shrink-0">
          <path d="M16 3 30.5 28.5h-29z" fill="#FFCC33" stroke="#B8860B" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 11v9M16 23v2.5" stroke="#000" strokeWidth="3" />
        </svg>
        <p className="min-w-0 pt-1 leading-relaxed">{message}</p>
      </div>
    </AeroDialog>
  );
};
