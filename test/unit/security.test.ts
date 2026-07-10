import { describe, expect, it } from 'vitest';

import { TermifyError } from '../../src/application';
import type { TerminalPreset } from '../../src/domain/model';
import { quoteShellToken, renderShellCommand } from '../../src/domain/command';
import { DefaultTrustService } from '../../src/domain/trust';
import { validateEnvironment } from '../../src/domain/validation';
import { createTerminalLaunchPlan } from '../../src/infrastructure/vscode';

function createPreset(overrides: Partial<TerminalPreset> = {}): TerminalPreset {
  return {
    id: 'custom.secure',
    version: 1,
    label: 'Secure',
    categoryId: 'utilities',
    icon: { kind: 'codicon', id: 'terminal', fallback: 'terminal' },
    color: { id: 'termify.color.default' },
    terminal: { name: 'Secure' },
    ...overrides
  };
}

describe('workspace trust evaluation', () => {
  it('allows built-in safe presets in untrusted workspaces', () => {
    const service = new DefaultTrustService({ isTrusted: false });

    expect(service.evaluatePreset(createPreset(), undefined)).toEqual({
      kind: 'allow',
      reason: 'Preset is built-in safe.'
    });
  });

  it('denies trust-required presets in untrusted workspaces', () => {
    const service = new DefaultTrustService({ isTrusted: false });

    expect(
      service.evaluatePreset(
        createPreset({ trust: { workspaceCommandPolicy: 'requiresTrust' } }),
        undefined
      )
    ).toEqual({
      kind: 'deny',
      reason: 'Workspace trust is required.'
    });
  });

  it('requires confirmation for confirmation-gated presets in untrusted workspaces', () => {
    const service = new DefaultTrustService({ isTrusted: false });

    expect(
      service.evaluatePreset(
        createPreset({ trust: { workspaceCommandPolicy: 'requiresConfirmation' } }),
        undefined
      )
    ).toEqual({
      kind: 'confirm',
      reason: 'User confirmation is required.'
    });
  });

  it('allows trust-gated presets after VS Code marks the workspace trusted', () => {
    const service = new DefaultTrustService({ isTrusted: true });

    expect(
      service.evaluatePreset(
        createPreset({ trust: { workspaceCommandPolicy: 'requiresTrust' } }),
        undefined
      )
    ).toEqual({
      kind: 'allow',
      reason: 'Workspace is trusted.'
    });
  });

  it('denies disabled command execution even in trusted workspaces', () => {
    const service = new DefaultTrustService({ isTrusted: true });

    expect(service.evaluatePreset(createPreset(), { workspaceCommandPolicy: 'disabled' })).toEqual({
      kind: 'deny',
      reason: 'Preset command execution is disabled.'
    });
  });
});

describe('shell command rendering', () => {
  it('leaves portable shell tokens unquoted', () => {
    expect(quoteShellToken('git')).toBe('git');
    expect(quoteShellToken('--work-tree=src/app')).toBe('--work-tree=src/app');
  });

  it('quotes metacharacters and spaces as literal single-quoted tokens', () => {
    expect(quoteShellToken('$(rm -rf /)')).toBe("'$(rm -rf /)'");
    expect(quoteShellToken('feature; shutdown now')).toBe("'feature; shutdown now'");
  });

  it('escapes embedded single quotes without splitting into executable syntax', () => {
    expect(quoteShellToken("release'candidate")).toBe("'release'\"'\"'candidate'");
  });

  it('renders executable and args through the same quoting path used by terminal plans', () => {
    expect(renderShellCommand('git', ['commit', '-m', 'safe message; still literal'])).toBe(
      "git commit -m 'safe message; still literal'"
    );
  });
});

describe('environment validation', () => {
  it('accepts portable shell environment names and null removals', () => {
    expect(validateEnvironment({ TERMIFY_MODE: 'safe', OPTIONAL_VALUE: null })).toEqual({
      valid: true,
      issues: []
    });
  });

  it('rejects environment names that are not portable shell identifiers', () => {
    expect(validateEnvironment({ 'BAD-NAME': 'value' })).toEqual({
      valid: false,
      issues: [
        {
          path: 'env.BAD-NAME',
          message: 'Environment variable names must be portable shell identifiers.',
          severity: 'error'
        }
      ]
    });
  });

  it('rejects NUL bytes in environment values', () => {
    expect(validateEnvironment({ TERMIFY_MODE: 'safe\u0000unsafe' })).toEqual({
      valid: false,
      issues: [
        {
          path: 'env.TERMIFY_MODE',
          message: 'Environment variable values must not contain NUL bytes.',
          severity: 'error'
        }
      ]
    });
  });

  it('blocks terminal launch plans with invalid environment data', () => {
    expect(() =>
      createTerminalLaunchPlan(createPreset({ env: { 'BAD-NAME': 'value' } }), 'panel')
    ).toThrow(TermifyError);
  });

  it('renders startup executable arguments instead of concatenating raw strings', () => {
    const plan = createTerminalLaunchPlan(
      createPreset({
        startup: {
          mode: 'sendText',
          executable: 'npm',
          args: ['run', 'build; rm -rf /']
        }
      }),
      'panel'
    );

    expect(plan.startup.commandLine).toBe("npm run 'build; rm -rf /'");
  });
});
