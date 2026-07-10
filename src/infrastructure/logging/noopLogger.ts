import type { Logger } from '../../application';

export class NoopLogger implements Logger {
  public info(): void {
    return;
  }

  public warn(): void {
    return;
  }

  public error(): void {
    return;
  }
}
