'use client';

interface AddDependentAdultFieldsProps {
  adultEmail: string;
  setAdultEmail: (v: string) => void;
}

export function AddDependentAdultFields({ adultEmail, setAdultEmail }: AddDependentAdultFieldsProps) {
  return (
    <div className="space-y-3 rounded-xl border border-telemetry-blue/35 bg-telemetry-blue/10 p-3.5 text-xs">
      <p className="font-semibold text-telemetry-blue-light">
        Beneficiário maior de 18 anos (Plano Família)
      </p>
      <p className="text-telemetry-text-muted leading-relaxed">
        Maiores de 18 anos não possuem tutela parental ECA. Ao salvar, geraremos um{' '}
        <strong className="text-telemetry-text-primary">Link de Primeiro Acesso</strong> para que ele crie a própria senha e aceite seus termos de uso.
      </p>
      <div>
        <label htmlFor="add-adult-email" className="block text-xs font-medium text-telemetry-text-primary mb-1">
          E-mail do beneficiário (obrigatório)
        </label>
        <input
          id="add-adult-email"
          type="email"
          required
          value={adultEmail}
          onChange={(e) => setAdultEmail(e.target.value)}
          placeholder="nome@email.com"
          className="w-full rounded-lg border border-telemetry-border/30 bg-telemetry-base px-3 py-2 text-xs text-telemetry-text-primary"
        />
      </div>
    </div>
  );
}
