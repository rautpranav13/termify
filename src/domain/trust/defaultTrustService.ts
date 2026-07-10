import type { TerminalPreset, TrustPolicy } from '../model';
import type { TrustDecision, TrustService } from './trustService';

export interface WorkspaceTrustState {
  readonly isTrusted: boolean;
}

export class DefaultTrustService implements TrustService {
  public constructor(private readonly workspaceTrustState: WorkspaceTrustState) {}

  public evaluatePreset(preset: TerminalPreset, policy: TrustPolicy | undefined): TrustDecision {
    const workspacePolicy = policy?.workspaceCommandPolicy ?? preset.trust?.workspaceCommandPolicy;

    switch (workspacePolicy) {
      case undefined:
      case 'builtInSafe':
        return { kind: 'allow', reason: 'Preset is built-in safe.' };
      case 'requiresTrust':
        return this.workspaceTrustState.isTrusted
          ? { kind: 'allow', reason: 'Workspace is trusted.' }
          : { kind: 'deny', reason: 'Workspace trust is required.' };
      case 'requiresConfirmation':
        return this.workspaceTrustState.isTrusted
          ? { kind: 'allow', reason: 'Workspace is trusted.' }
          : { kind: 'confirm', reason: 'User confirmation is required.' };
      case 'disabled':
        return { kind: 'deny', reason: 'Preset command execution is disabled.' };
    }
  }
}
