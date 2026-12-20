import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (tabId: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  ariaLabel = 'Tabs',
  className,
}: TabsProps) {
  const [internalId, setInternalId] = useState(defaultValue ?? items[0]?.id ?? '');
  const activeId = value ?? internalId;
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;
    const activeButton = list.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (!activeButton) return;
    const width = Math.max(1, activeButton.offsetWidth);
    indicator.style.transform = `translateX(${activeButton.offsetLeft}px) scaleX(${width})`;
  }, [activeId, items]);

  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div className={['brand-tabs-root', className].filter(Boolean).join(' ')}>
      <div ref={listRef} className="brand-tabs" role="tablist" aria-label={ariaLabel}>
        {items.map((item) => {
          const isSelected = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              className="brand-tab"
              aria-selected={isSelected}
              onClick={() => {
                setInternalId(item.id);
                onChange?.(item.id);
              }}
            >
              {item.label}
            </button>
          );
        })}
        <span ref={indicatorRef} className="brand-tab-indicator" aria-hidden="true" />
      </div>
      {activeItem ? (
        <div role="tabpanel" className="brand-tab-panel">
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
