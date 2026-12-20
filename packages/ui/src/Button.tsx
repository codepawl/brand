import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'quiet'
  | 'danger'
  | 'glass'
  | 'luminous';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon-only';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  glow?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = 'outline',
  size = 'md',
  glow = false,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    'brand-button',
    variant === 'outline' ? '' : variant,
    size === 'md' ? '' : size,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      data-glow={glow || variant === 'luminous' ? '' : undefined}
      {...rest}
    >
      {children}
    </button>
  );
}
