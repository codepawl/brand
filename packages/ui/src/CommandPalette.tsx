import { useEffect, useMemo, useState } from 'react';
import { Icon } from './Icon.js';

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
  placeholder?: string;
  emptyText?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
  items,
  placeholder = 'Search commands...',
  emptyText = 'No matching commands',
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      } else if (open && event.key === 'Escape') {
        onOpenChange(false);
      }
    };
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => {
      const target = `${item.label} ${item.group ?? ''}`.toLowerCase();
      return target.includes(normalized);
    });
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      className="brand-cmdk-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      data-open="true"
      onClick={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div className="brand-cmdk brand-glass">
        <div className="brand-cmdk-head">
          <Icon name="i-search" size={18} />
          <input
            type="text"
            className="brand-cmdk-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            autoFocus
          />
          {query ? (
            <button
              type="button"
              className="brand-icon-close"
              aria-label="Clear search"
              onClick={() => setQuery('')}
            >
              <Icon name="i-x" size={16} />
            </button>
          ) : null}
        </div>
        <div className="brand-cmdk-list" role="listbox">
          {filtered.length === 0 ? (
            <div className="brand-cmdk-empty">{emptyText}</div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                className="brand-cmdk-item"
                role="option"
                onClick={() => {
                  item.onSelect();
                  onOpenChange(false);
                }}
              >
                <span>{item.label}</span>
                {item.shortcut ? <kbd className="brand-kbd">{item.shortcut}</kbd> : null}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
