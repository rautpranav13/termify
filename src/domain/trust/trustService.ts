import type { TerminalPreset, TrustPolicy } from '../model';

export const TRUST_DECISIONS = ['allow', 'confirm', 'deny'] as const;

export type TrustDecisionKind = (typeof TRUST_DECISIONS)[number];

export interface TrustDecision {
  readonly kind: TrustDecisionKind;
  readonly reason: string;
}

export interface TrustService {
  evaluatePreset(preset: TerminalPreset, policy: TrustPolicy | undefined): TrustDecision;
}
