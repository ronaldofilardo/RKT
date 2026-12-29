import type { OnboardingProfile, OnboardingVariant } from '@/lib/onboarding';
import {
  ATLETA_INDEPENDENTE_CONTENT,
  ATLETA_CLUBE_ADULTO_CONTENT,
  ATLETA_CLUBE_MENOR_CONTENT,
} from './onboarding-content.athlete';
import { ANOTADOR_CONTENT } from './onboarding-content.anotador';
import { TREINADOR_CONTENT } from './onboarding-content.coach';
import { TREINADOR_CLUBE_CONTENT } from './onboarding-content.coach-club';
import { GESTOR_CONTENT } from './onboarding-content.gestor';
import { RESPONSAVEL_CONTENT } from './onboarding-content.guardian';
import { RESPONSAVEL_ANOTADOR_MINI_TOUR } from './onboarding-content.guardian-annotator';
import type { OnboardingProfileContent } from './onboarding-content.types';

export type { OnboardingProfileContent, OnboardingStepContent } from './onboarding-content.types';

export const ONBOARDING_CONTENT: Record<OnboardingProfile, OnboardingProfileContent> = {
  ATLETA: ATLETA_INDEPENDENTE_CONTENT,
  TREINADOR: TREINADOR_CONTENT,
  GESTOR: GESTOR_CONTENT,
  RESPONSAVEL: RESPONSAVEL_CONTENT,
  ANOTADOR: ANOTADOR_CONTENT,
};

export const ONBOARDING_VARIANT_CONTENT: Record<OnboardingVariant, OnboardingProfileContent> = {
  ATLETA_INDEPENDENTE: ATLETA_INDEPENDENTE_CONTENT,
  ATLETA_CLUBE_ADULTO: ATLETA_CLUBE_ADULTO_CONTENT,
  ATLETA_CLUBE_MENOR: ATLETA_CLUBE_MENOR_CONTENT,
  TREINADOR: TREINADOR_CONTENT,
  TREINADOR_CLUBE: TREINADOR_CLUBE_CONTENT,
  GESTOR: GESTOR_CONTENT,
  RESPONSAVEL: RESPONSAVEL_CONTENT,
  RESPONSAVEL_ANOTADOR: RESPONSAVEL_ANOTADOR_MINI_TOUR,
  ANOTADOR: ANOTADOR_CONTENT,
};

export function getOnboardingContent(variant: OnboardingVariant): OnboardingProfileContent {
  return ONBOARDING_VARIANT_CONTENT[variant];
}
