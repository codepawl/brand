import { useState, type ReactNode } from 'react';
import { Icon } from './Icon.js';

export interface AgentCardProps {
  children: ReactNode;
  className?: string;
}

export function AgentCard({ children, className }: AgentCardProps) {
  return (
    <div className={['brand-agent-card', className].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}

export interface ThinkingProps {
  state?: 'working' | 'done';
  label: string;
  className?: string;
}

export function Thinking({ state = 'working', label, className }: ThinkingProps) {
  return (
    <div
      className={['brand-thinking', className].filter(Boolean).join(' ')}
      data-state={state}
      role="status"
    >
      {state === 'done' ? (
        <span className="brand-status ok">
          <Icon name="i-check" size={16} />
        </span>
      ) : (
        <span className="brand-spinner" aria-hidden="true" />
      )}
      <span className={state === 'working' ? 'brand-shimmer-text' : undefined}>{label}</span>
    </div>
  );
}

export interface ToolCallProps {
  name: string;
  duration?: string;
  payload?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export function ToolCall({
  name,
  duration,
  payload,
  defaultOpen = false,
  className,
}: ToolCallProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={['brand-tool-call', className].filter(Boolean).join(' ')}
      data-tool-call=""
      data-open={String(open)}
    >
      <button
        type="button"
        className="brand-tool-call-head"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        <span>{name}</span>
        {duration ? <span className="brand-muted">{duration}</span> : null}
        <Icon name="i-chevron" size={16} />
      </button>
      <div className="brand-tool-call-body" aria-hidden={!open}>
        <div className="brand-tool-call-inner">
          <div className="brand-tool-call-payload">{payload}</div>
        </div>
      </div>
    </div>
  );
}

export type ApprovalDecision = 'pending' | 'approved' | 'rejected';

export interface ApprovalSlotProps {
  title: string;
  description?: string;
  visible?: boolean;
  decision?: ApprovalDecision;
  approveLabel?: string;
  rejectLabel?: string;
  onApprove?: () => void;
  onReject?: () => void;
  onReset?: () => void;
  className?: string;
}

export function ApprovalSlot({
  title,
  description,
  visible = true,
  decision = 'pending',
  approveLabel = 'Approve',
  rejectLabel = 'Skip',
  onApprove,
  onReject,
  onReset,
  className,
}: ApprovalSlotProps) {
  return (
    <div
      className={['brand-approval-slot', className].filter(Boolean).join(' ')}
      data-open={String(visible)}
    >
      <div className="brand-approval-slot-inner">
        <div className="brand-approval" data-approval="" data-decision={decision}>
          <div className="brand-approval-copy">
            <strong>{title}</strong>
            {description ? <span>{description}</span> : null}
          </div>
          {decision === 'pending' ? (
            <div className="brand-approval-actions">
              <button
                type="button"
                className="brand-button quiet sm"
                data-approval-action="reject"
                onClick={onReject}
              >
                {rejectLabel}
              </button>
              <button
                type="button"
                className="brand-button primary sm"
                data-approval-action="approve"
                onClick={onApprove}
              >
                {approveLabel}
              </button>
            </div>
          ) : (
            <div className="brand-approval-done">
              <span className={decision === 'approved' ? 'brand-status ok' : 'brand-status bad'}>
                <Icon name={decision === 'approved' ? 'i-check' : 'i-cross'} size={16} />
                {decision === 'approved' ? approveLabel : rejectLabel}
              </span>
              {onReset ? (
                <button
                  type="button"
                  className="brand-button quiet sm"
                  data-approval-action="reset"
                  onClick={onReset}
                >
                  Reset
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export interface LookOption {
  id: string;
  title: string;
  subtitle?: string;
  imageSrc?: string;
  imageAlt?: string;
}

export interface LookPickerProps {
  options: LookOption[];
  value?: string;
  onChange?: (optionId: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function LookPicker({
  options,
  value,
  onChange,
  ariaLabel = 'Choose visual option',
  className,
}: LookPickerProps) {
  const [internalId, setInternalId] = useState(options[0]?.id ?? '');
  const selectedId = value ?? internalId;

  const selectOption = (optionId: string) => {
    setInternalId(optionId);
    onChange?.(optionId);
  };

  return (
    <div
      className={['brand-look-picker', className].filter(Boolean).join(' ')}
      data-look-picker=""
      role="radiogroup"
      aria-label={ariaLabel}
    >
      <div className="brand-look-grid">
        {options.map((option, index) => {
          const isChecked = option.id === selectedId;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isChecked}
              className="brand-look-option"
              onClick={() => selectOption(option.id)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                  event.preventDefault();
                  const next = options[(index + 1) % options.length];
                  if (next) selectOption(next.id);
                } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  const previousOption = options[(index - 1 + options.length) % options.length];
                  if (previousOption) selectOption(previousOption.id);
                } else if (event.key === '1' || event.key === '2' || event.key === '3') {
                  const picked = options[Number(event.key) - 1];
                  if (picked) selectOption(picked.id);
                }
              }}
            >
              <span className="brand-look-media">
                {option.imageSrc ? <img src={option.imageSrc} alt={option.imageAlt ?? ''} /> : null}
                <span className="brand-look-key">{index + 1}</span>
                <span className="brand-look-check" aria-hidden="true">
                  <Icon name="i-tick" size={14} />
                </span>
              </span>
              <span className="brand-look-meta">
                <strong>{option.title}</strong>
                {option.subtitle ? <span>{option.subtitle}</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
