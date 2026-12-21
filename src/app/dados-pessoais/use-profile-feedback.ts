import { useCallback, useState } from 'react';

export function useProfileFeedback() {
  const [personalMessage, setPersonalMessage] = useState<string | null>(null);
  const [personalError, setPersonalError] = useState<string | null>(null);
  const [publicMessage, setPublicMessage] = useState<string | null>(null);
  const [publicError, setPublicError] = useState<string | null>(null);

  const clearPersonal = useCallback(() => {
    setPersonalMessage(null);
    setPersonalError(null);
  }, []);

  const clearPublic = useCallback(() => {
    setPublicMessage(null);
    setPublicError(null);
  }, []);

  return {
    personalMessage,
    personalError,
    setPersonalMessage,
    setPersonalError,
    clearPersonal,
    publicMessage,
    publicError,
    setPublicMessage,
    setPublicError,
    clearPublic,
  };
}
