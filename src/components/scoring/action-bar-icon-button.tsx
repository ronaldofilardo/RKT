import type { ReactNode } from 'react';
import { Tooltip } from '@/components/ui/tooltip';

interface ActionBarIconButtonProps {
  label: string;
  tooltip?: string;
  align?: 'start' | 'center' | 'end';
  onClick?: () => void;
  disabled?: boolean;
  className: string;
  testId?: string;
  children: ReactNode;
}

export function ActionBarIconButton({
  label, tooltip, align = 'end', onClick, disabled, className, testId, children,
}: ActionBarIconButtonProps) {
  const text = tooltip ?? label;
  return (
    <Tooltip content={text} align={align}>
      <button
        type="button"
        data-compact="true"
        data-testid={testId}
        aria-label={label}
        title={text}
        onClick={onClick}
        disabled={disabled}
        className={className}
      >
        {children}
      </button>
    </Tooltip>
  );
}
