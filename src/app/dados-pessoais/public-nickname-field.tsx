'use client';

import { useEffect, useState } from 'react';

interface PublicNicknameFieldProps {
  nickname: string;
  saving: boolean;
  disabled?: boolean;
  onSave: (value: string) => void;
}

export function PublicNicknameField({ nickname, saving, disabled = false, onSave }: PublicNicknameFieldProps) {
  const [draft, setDraft] = useState(nickname);

  useEffect(() => { setDraft(nickname); }, [nickname]);

  const isDisabled = saving || disabled;

  return (
    <div>
      <label htmlFor="profile-nickname" className="block text-sm font-medium text-telemetry-text-primary mb-1">
        Apelido (nickname)
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id="profile-nickname"
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={30}
          disabled={isDisabled}
          placeholder="Ex: joao.silva"
          className="flex-1 min-h-[44px] px-3 py-2 border border-telemetry-border/20 rounded-lg bg-telemetry-elevated text-base sm:text-sm text-telemetry-text-primary placeholder-telemetry-text-muted/50 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => onSave(draft)}
          disabled={isDisabled}
          className="min-h-[44px] rounded-lg bg-telemetry-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 whitespace-nowrap"
        >
          Salvar apelido
        </button>
      </div>
    </div>
  );
}
