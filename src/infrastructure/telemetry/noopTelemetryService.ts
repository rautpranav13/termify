import type { TelemetryService } from '../../application';

export class NoopTelemetryService implements TelemetryService {
  public recordEvent(): void {
    return;
  }
}
