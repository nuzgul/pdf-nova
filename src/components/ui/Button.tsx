import Link from 'next/link';
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Button styles from Stitch (Paperly Refined 2026):
 * - primary:  bg-primary-container → hover bg-secondary-container (homepage/marketing)
 * - solid:    bg-primary → hover on-primary-fixed-variant (app top bar "New / Upload")
 * - tonal:    bg-surface-container-low text-primary (secondary actions)
 * - neutral:  bg-surface-container-high text-on-surface
 * - ghost:    transparent, hover surface-container-high
 * - inverse:  white on indigo banners
 * - danger:   destructive
 */
export type ButtonVariant = 'primary' | 'solid' | 'tonal' | 'neutral' | 'ghost' | 'inverse' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary-container text-on-primary shadow-md hover:bg-secondary-container',
  solid: 'bg-primary text-on-primary hover:bg-on-primary-fixed-variant',
  tonal: 'bg-surface-container-low text-primary hover:bg-surface-container-high',
  neutral: 'bg-surface-container-high text-on-surface hover:bg-surface-container',
  ghost: 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
  inverse: 'bg-surface-container-lowest text-primary shadow-md hover:bg-surface-bright',
  danger: 'bg-error-container text-on-error-container hover:bg-error hover:text-on-error',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-8 px-3 py-1.5 text-label-md font-semibold gap-1',
  md: 'min-h-10 px-5 py-2.5 text-title-sm gap-2',
  lg: 'min-h-12 px-6 py-3 text-title-sm gap-2',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  block = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
} = {}): string {
  return cn(
    'inline-flex items-center justify-center rounded-xl whitespace-nowrap transition-all duration-150',
    'disabled:opacity-50 disabled:pointer-events-none',
    variants[variant],
    sizes[size],
    block && 'w-full',
    className,
  );
}

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  children: ReactNode;
}

export function Button({
  variant,
  size,
  block,
  className,
  type = 'button',
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClasses({ variant, size, block, className })} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  block,
  className,
  ...props
}: CommonProps & ComponentProps<typeof Link>) {
  return <Link className={buttonClasses({ variant, size, block, className })} {...props} />;
}
