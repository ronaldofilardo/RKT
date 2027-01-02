import { AlertTriangleIcon, CheckIcon } from '@/components/ui/status-icons';

interface SignupFieldFeedbackProps {
  id: string;
  error?: string;
  valid?: boolean;
  validMessage?: string;
}

export function SignupFieldFeedback({ id, error, valid, validMessage }: SignupFieldFeedbackProps) {
  if (error) {
    return (
      <p id={id} className="mt-1 text-xs font-medium text-telemetry-error flex items-center gap-1">
        <AlertTriangleIcon className="w-3.5 h-3.5 shrink-0" />
        {error}
      </p>
    );
  }

  if (!valid || !validMessage) return null;

  return (
    <p id={id} className="mt-1 text-xs font-medium text-telemetry-volt flex items-center gap-1">
      <CheckIcon className="w-3.5 h-3.5 shrink-0" />
      {validMessage}
    </p>
  );
}
