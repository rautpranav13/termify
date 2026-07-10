export const WORKSPACE_COMMAND_POLICIES = [
  'builtInSafe',
  'requiresTrust',
  'requiresConfirmation',
  'disabled'
] as const;

export type WorkspaceCommandPolicy = (typeof WORKSPACE_COMMAND_POLICIES)[number];

export interface TrustPolicy {
  readonly workspaceCommandPolicy: WorkspaceCommandPolicy;
}
