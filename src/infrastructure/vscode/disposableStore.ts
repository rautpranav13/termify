export interface DisposableLike {
  dispose(): void;
}

export class DisposableStore implements DisposableLike {
  private readonly disposables: DisposableLike[] = [];
  private disposed = false;

  public add<TDisposable extends DisposableLike>(disposable: TDisposable): TDisposable {
    if (this.disposed) {
      disposable.dispose();
      return disposable;
    }

    this.disposables.push(disposable);
    return disposable;
  }

  public dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;

    while (this.disposables.length > 0) {
      const disposable = this.disposables.pop();
      disposable?.dispose();
    }
  }
}
