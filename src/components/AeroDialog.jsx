import { useId } from "react";
import { createPortal } from "react-dom";

// Caixa de diálogo do Windows 7: moldura de vidro, título e botão de fechar
export const AeroDialog = ({ title, onClose, onSubmit, footer, children }) => {
  const titleId = useId();

  // no body: a janela e a lista usam transform/blur, que prenderiam o "fixed"
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.();
        }}
        className="aero-dialog"
      >
        <div className="aero-titlebar">
          <span id={titleId} className="aero-title truncate">{title}</span>
          <div className="caption-buttons">
            <button type="button" onClick={onClose} aria-label="Fechar" className="caption-button caption-close">
              <svg viewBox="0 0 12 10" aria-hidden="true">
                <path d="M1 .5h3L6 2.7 8 .5h3L7.6 5 11 9.5H8L6 7.3 4 9.5H1L4.4 5z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="aero-dialog-client">
          <div className="min-h-0 overflow-y-auto p-3">{children}</div>
          <div className="aero-dialog-footer">{footer}</div>
        </div>
      </form>
    </div>,
    document.body,
  );
};
