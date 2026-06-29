import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; message: string; type: 'error' | 'success' | 'info'; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();
  private seq = 0;

  private show(message: string, type: Toast['type']) {
    const id = ++this.seq;
    this._toasts.update((list) => [...list, { id, message, type }]);
    setTimeout(() => this.remove(id), 4500);
  }
  success(message: string) { this.show(message, 'success'); }
  error(message: string) { this.show(message, 'error'); }
  info(message: string) { this.show(message, 'info'); }
  remove(id: number) { this._toasts.update((list) => list.filter((t) => t.id !== id)); }
}
