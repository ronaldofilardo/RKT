import { CURRENT_TERMS_VERSION, computeTermsContentHash } from '@/core/access/terms-constants';
import { LEGAL_DOCUMENTS } from './legal-documents';

export type TermsKind = 'TERMOS' | 'PRIVACIDADE' | 'RESPONSAVEL' | 'TREINADOR_ECA';

export interface TermsVersionSpec {
  kind: TermsKind;
  version: string;
  contentHash: string;
  archivedUrl: string;
}

const TERMS_SOURCE: Record<TermsKind, { body: string; archivedUrl: string }> = {
  TERMOS: { body: LEGAL_DOCUMENTS.B2_ATLETA_v1.body, archivedUrl: '/termos' },
  PRIVACIDADE: { body: LEGAL_DOCUMENTS.B2_ATLETA_v1.body, archivedUrl: '/privacidade' },
  RESPONSAVEL: { body: LEGAL_DOCUMENTS.B3_RESPONSAVEL_v1.body, archivedUrl: '/termos/responsavel' },
  TREINADOR_ECA: { body: LEGAL_DOCUMENTS.B1_TREINADOR_v1.body, archivedUrl: '/termos' },
};

/**
 * Resolve metadados canônicos e hash SHA-256 do documento vigente.
 */
export function getTermsVersionSpec(kind: TermsKind, version: string = CURRENT_TERMS_VERSION): TermsVersionSpec {
  const src = TERMS_SOURCE[kind];
  return {
    kind,
    version,
    contentHash: computeTermsContentHash(src.body),
    archivedUrl: src.archivedUrl,
  };
}
