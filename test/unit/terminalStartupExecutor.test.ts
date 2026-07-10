import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Logger } from '../../src/application';
import { TerminalStartupExecutor } from '../../src/infrastructure/vscode/terminalStartupExecutor';

const terminal = {
  name: 'Git',
  show: vi.fn(),
  sendText: vi.fn()
};

class RecordingLogger implements Logger {
  public readonly warnings: string[] = [];

  public info(): void {
    return;
  }

  public warn(message: string): void {
    this.warnings.push(message);
  }

  public error(): void {
    return;
  }
}

describe('terminal startup executor', () => {
  beforeEach(() => {
    terminal.show.mockClear();
    terminal.sendText.mockClear();
  });

  it('types startup commands without submitting them', () => {
    const executor = new TerminalStartupExecutor(new RecordingLogger());

    executor.execute(terminal, {
      mode: 'shellIntegration',
      executable: 'git',
      args: ['status']
    });

    expect(terminal.show).toHaveBeenCalledOnce();
    expect(terminal.sendText).toHaveBeenCalledWith('git status', false);
  });

  it('quotes typed startup arguments before sending text', () => {
    const executor = new TerminalStartupExecutor(new RecordingLogger());

    executor.execute(terminal, {
      mode: 'sendText',
      executable: 'npm',
      args: ['run', 'build; rm -rf /']
    });

    expect(terminal.sendText).toHaveBeenCalledWith("npm run 'build; rm -rf /'", false);
  });
});
