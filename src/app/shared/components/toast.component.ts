import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="toast-wrap">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class.error]="t.type==='error'" [class.success]="t.type==='success'" [class.info]="t.type==='info'"
             (click)="toast.remove(t.id)">
          {{ t.message }}
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-wrap { position: fixed; top: 18px; right: 18px; z-index: 1000; display: flex; flex-direction: column; gap: 10px; max-width: 360px; }
    .toast {
      padding: 13px 16px; border-radius: 11px; color: #fff; font-size: .9rem; font-weight: 500;
      box-shadow: 0 8px 24px rgba(0,0,0,.18); cursor: pointer; animation: slide .2s ease-out;
    }
    .toast.error { background: #ff5d6c; color: #1a0a0c; }
    .toast.success { background: #2ee6a6; color: #062018; }
    .toast.info { background: #181822; color: #ffcf4d; border: 1px solid rgba(255,207,77,.4); }
    @keyframes slide { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  `],
})
export class ToastComponent {
  toast = inject(ToastService);
}
