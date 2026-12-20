import { useState, type ReactNode } from 'react';
import { Icon } from './Icon.js';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  defaultOpenId?: string;
  className?: string;
}

export function Accordion({ items, defaultOpenId, className }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);

  return (
    <div className={['brand-accordion', className].filter(Boolean).join(' ')}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="brand-accordion-item" data-open={String(isOpen)}>
            <button
              type="button"
              className="brand-accordion-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
            >
              <span>{item.title}</span>
              <Icon name="i-plus" size={16} />
            </button>
            <div className="brand-accordion-body" aria-hidden={!isOpen}>
              <div className="brand-accordion-inner">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
