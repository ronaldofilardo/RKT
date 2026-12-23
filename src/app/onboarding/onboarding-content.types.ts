export interface OnboardingStepContent {
  label: string;
  title: string;
  description: string;
  highlights: string[];
  targetSelector?: string;
  route?: string;
  isDemoScoring?: boolean;
}

export interface OnboardingProfileContent {
  label: string;
  icon: string;
  steps: OnboardingStepContent[];
}
