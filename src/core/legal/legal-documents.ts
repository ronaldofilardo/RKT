import { B1_TREINADOR_TEXT, B2_ATLETA_TEXT, B3_RESPONSAVEL_TEXT, B4_ANOTADOR_TEXT } from './legal-texts-b';
import { A1_CLUBE_TEXT } from './legal-texts-a1';

export interface LegalDocumentDefinition {
  key: 'B3_RESPONSAVEL_v1' | 'B4_ANOTADOR_v1' | 'B2_ATLETA_v1' | 'B1_TREINADOR_v1' | 'A1_CLUBE_v1';
  version: string;
  title: string;
  body: string;
}

export const LEGAL_DOCUMENTS = {
  B3_RESPONSAVEL_v1: {
    key: 'B3_RESPONSAVEL_v1',
    version: '1.0',
    title: 'Termo de Adesão — Responsável por Atleta Menor',
    body: B3_RESPONSAVEL_TEXT,
  },
  B4_ANOTADOR_v1: {
    key: 'B4_ANOTADOR_v1',
    version: '1.0',
    title: 'Termo de Adesão — Anotador',
    body: B4_ANOTADOR_TEXT,
  },
  B2_ATLETA_v1: {
    key: 'B2_ATLETA_v1',
    version: '1.0',
    title: 'Termo de Adesão — Atleta Independente',
    body: B2_ATLETA_TEXT,
  },
  B1_TREINADOR_v1: {
    key: 'B1_TREINADOR_v1',
    version: '1.0',
    title: 'Termo de Adesão — Treinador Particular',
    body: B1_TREINADOR_TEXT,
  },
  A1_CLUBE_v1: {
    key: 'A1_CLUBE_v1',
    version: '1.0',
    title: 'Contrato de Prestação de Serviços — Clube/Academia',
    body: A1_CLUBE_TEXT,
  },
} as const satisfies Record<string, LegalDocumentDefinition>;

export type LegalDocumentKey = keyof typeof LEGAL_DOCUMENTS;

export function isLegalDocumentKey(value: string): value is LegalDocumentKey {
  return Object.prototype.hasOwnProperty.call(LEGAL_DOCUMENTS, value);
}
