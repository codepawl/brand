import type { HTMLAttributes, ReactNode } from 'react';

export interface SiteHeaderProps extends HTMLAttributes<HTMLElement> {
  brand: ReactNode;
  nav?: ReactNode;
  actions?: ReactNode;
  sticky?: boolean;
}

export function SiteHeader({
  brand,
  nav,
  actions,
  sticky = true,
  className,
  ...rest
}: SiteHeaderProps) {
  const classes = ['brand-topbar', className].filter(Boolean).join(' ');
  return (
    <header
      className={classes}
      data-site-header={sticky ? 'true' : undefined}
      {...rest}
    >
      <div className="brand-topbar-brand">{brand}</div>
      {nav ? (
        <nav className="brand-topbar-nav" aria-label="Primary">
          {nav}
        </nav>
      ) : null}
      {actions ? <div className="brand-topbar-actions">{actions}</div> : null}
    </header>
  );
}
