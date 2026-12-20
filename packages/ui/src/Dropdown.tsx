import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon.js';

export interface DropdownItem {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface DropdownProps {
  mode?: 'menu' | 'select';
  label: ReactNode;
  items: DropdownItem[];
  value?: string;
  onChange?: (itemId: string) => void;
  className?: string;
}

export function Dropdown({
  mode = 'menu',
  label,
  items,
  value,
  onChange,
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const selectedItem = mode === 'select' ? items.find((item) => item.id === value) : undefined;
  const classes = ['brand-dropdown', className].filter(Boolean).join(' ');

  return (
    <div ref={rootRef} className={classes} data-dropdown={mode}>
      <button
        type="button"
        className="brand-button secondary"
        aria-haspopup={mode === 'select' ? 'listbox' : 'menu'}
        aria-expanded={open}
        data-dropdown-trigger=""
        onClick={() => setOpen((previous) => !previous)}
      >
        <span>{selectedItem ? selectedItem.label : label}</span>
        <Icon name="i-chevron" size={16} className="brand-chevron" />
      </button>
      <div
        className="brand-menu brand-glass"
        role={mode === 'select' ? 'listbox' : 'menu'}
        data-open={String(open)}
        hidden={!open}
      >
        {items.map((item) => {
          const isSelected = mode === 'select' && item.id === value;
          return (
            <button
              key={item.id}
              type="button"
              className="brand-menu-item"
              role={mode === 'select' ? 'option' : 'menuitem'}
              aria-selected={mode === 'select' ? isSelected : undefined}
              disabled={item.disabled}
              onClick={() => {
                item.onSelect?.();
                onChange?.(item.id);
                setOpen(false);
              }}
            >
              <span>{item.label}</span>
              {isSelected ? <Icon name="i-tick" size={16} /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
