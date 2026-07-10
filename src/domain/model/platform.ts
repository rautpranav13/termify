export const SUPPORTED_OPERATING_SYSTEMS = ['windows', 'macos', 'linux'] as const;

export type SupportedOperatingSystem = (typeof SUPPORTED_OPERATING_SYSTEMS)[number];

export interface ShellIdentity {
  readonly id: string;
  readonly executableName: string;
  readonly platform: SupportedOperatingSystem;
}
