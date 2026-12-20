import { useEffect, useId, type ReactNode } from 'react';
import { Icon } from './Icon.js';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  className,
}: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="brand-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-open="true"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={['brand-dialog brand-modal', className].filter(Boolean).join(' ')}>
        <div className="brand-dialog-head">
          <strong id={titleId}>{title}</strong>
          <button
            type="button"
            className="brand-icon-close"
            aria-label="Close modal"
            onClick={onClose}
          >
            <Icon name="i-x" size={18} />
          </button>
        </div>
        <div className="brand-modal-body">{children}</div>
        {footer ? <div className="brand-dialog-foot">{footer}</div> : null}
      </div>
    </div>
  );
}
