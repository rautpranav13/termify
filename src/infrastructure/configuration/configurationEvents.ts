import type { DisposableLike } from '../vscode';

export type ConfigurationChangeListener<TConfig> = (configuration: TConfig) => void;

export class ConfigurationChangeEmitter<TConfig> implements DisposableLike {
  private readonly listeners = new Set<ConfigurationChangeListener<TConfig>>();
  private disposed = false;

  public event(listener: ConfigurationChangeListener<TConfig>): DisposableLike {
    if (this.disposed) {
      return { dispose: () => undefined };
    }

    this.listeners.add(listener);
    return {
      dispose: () => {
        this.listeners.delete(listener);
      }
    };
  }

  public fire(configuration: TConfig): void {
    if (this.disposed) {
      return;
    }

    for (const listener of this.listeners) {
      listener(configuration);
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.listeners.clear();
  }
}
