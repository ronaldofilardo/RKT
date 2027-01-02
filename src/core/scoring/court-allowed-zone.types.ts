export type ServeCourtSide = 'deuce' | 'ad';
export type RallyErrorOutcome = 'out' | 'net';

export type CourtConstraintHowEnded =
  | 'ACE'
  | 'SERVE_FAULT'
  | 'WINNER'
  | 'ERRO_FORCADO'
  | 'ERRO_NAO_FORCADO';

export type CourtConstraintTrigger =
  | { kind: 'how-ended'; option: CourtConstraintHowEnded }
  | { kind: 'fault'; faultType: 'out' | 'net' };

export type AllowedAreaShape =
  | { kind: 'rect'; x1: number; y1: number; x2: number; y2: number; snapMargin?: number }
  | { kind: 'outside-rect'; x1: number; y1: number; x2: number; y2: number }
  | { kind: 'any' };

export interface AllowedCourtArea {
  shape: AllowedAreaShape;
  tone: 'volt' | 'alert';
  hint: string;
  blockedMessage: string;
}

export interface CourtConstraintContext {
  trigger: CourtConstraintTrigger | null;
  side: 'server' | 'receiver';
  serveCourtSide: ServeCourtSide;
  isDoubles: boolean;
  errorOutcome?: RallyErrorOutcome;
}

export type CourtClickValidationResult =
  | { valid: true; x: number; y: number }
  | { valid: false; reason: string };
