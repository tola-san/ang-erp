import { DestroyRef, Injectable, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TelegramService {
  private readonly destroyRef = inject(DestroyRef);
  private initialization?: Promise<void>;
  private cleanup?: VoidFunction;
  private readonly connectionState = signal<'idle' | 'browser' | 'connected' | 'error'>('idle');
  private readonly rawInitData = signal('');
  private readonly initializationError = signal('');

  readonly status = this.connectionState.asReadonly();
  /** Send to a backend for validation before using it for authentication. */
  readonly initData = this.rawInitData.asReadonly();
  readonly error = this.initializationError.asReadonly();

  constructor() {
    this.destroyRef.onDestroy(() => this.cleanup?.());
  }

  initialize(): Promise<void> {
    return (this.initialization ??= this.connect());
  }

  private async connect(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const sdk = await import('@tma.js/sdk');
      if (this.destroyRef.destroyed) return;
      if (!sdk.isTMA()) {
        this.connectionState.set('browser');
        return;
      }
      this.cleanup = sdk.init();
      sdk.initData.restore();
      this.rawInitData.set(sdk.initData.raw() ?? '');
      if (sdk.miniApp.ready.isAvailable()) sdk.miniApp.ready();
      if (sdk.viewport.expand.isAvailable()) sdk.viewport.expand();
      this.connectionState.set('connected');
    } catch {
      this.cleanup?.();
      this.cleanup = undefined;
      this.rawInitData.set('');
      this.initializationError.set(
        'Telegram could not be initialized. The ERP can still be used in browser mode.',
      );
      this.connectionState.set('error');
    }
  }
}
