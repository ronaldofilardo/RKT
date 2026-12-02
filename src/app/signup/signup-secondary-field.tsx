import { SignupFieldFeedback } from './signup-field-feedback';
import type { SignupFormController } from './use-signup-form';

export function SignupSecondaryField({ form }: { form: SignupFormController }) {
  const isCpf = form.expectsCpfSecondary;
  return (
    <div>
      <label htmlFor="signup-secondary" className="sr-only">
        {isCpf ? 'CPF (opcional)' : 'E-mail (opcional)'}
      </label>
      <input
        id="signup-secondary"
        type={isCpf ? 'text' : 'email'}
        inputMode={isCpf ? 'numeric' : 'email'}
        placeholder={isCpf ? 'CPF (opcional, para login por CPF)' : 'E-mail (opcional, para login por e-mail)'}
        value={form.secondaryValue}
        onChange={(e) => form.handleSecondaryChange(e.target.value)}
        onBlur={form.handleSecondaryBlur}
        aria-invalid={Boolean(form.secondaryError)}
        aria-describedby="signup-secondary-feedback"
        className="w-full border rounded-lg p-3 text-sm"
      />
      <SignupFieldFeedback
        id="signup-secondary-feedback"
        error={form.secondaryError ?? undefined}
        valid={!form.secondaryError && form.secondaryValue.trim().length > 0}
        validMessage={isCpf ? 'CPF válido' : 'E-mail válido'}
      />
    </div>
  );
}
