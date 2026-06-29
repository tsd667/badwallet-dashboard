import { Component } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `<div class="loader"><span class="spinner"></span> Chargement...</div>`,
  styles: [`
    .loader { display:flex; align-items:center; gap:10px; color:var(--muted); padding:20px; font-size:.9rem; }
    .spinner {
      width:18px; height:18px; border:3px solid var(--line);
      border-top-color: var(--teal); border-radius:50%;
      animation: spin .8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
})
export class LoaderComponent {}
