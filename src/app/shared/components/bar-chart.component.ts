import { Component, Input } from '@angular/core';
import { XofPipe } from '../pipes/xof.pipe';

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [XofPipe],
  template: `
    <div class="chart">
      <div class="bar-row">
        <div class="bar-label">Revenus</div>
        <div class="bar-track"><div class="bar bar-credit" [style.width.%]="pct(credits)"></div></div>
        <div class="bar-value">{{ credits | xof }}</div>
      </div>
      <div class="bar-row">
        <div class="bar-label">Dépenses</div>
        <div class="bar-track"><div class="bar bar-debit" [style.width.%]="pct(debits)"></div></div>
        <div class="bar-value">{{ debits | xof }}</div>
      </div>
    </div>
  `,
  styles: [`
    .chart { display: flex; flex-direction: column; gap: 16px; padding: 6px 0; }
    .bar-row { display: grid; grid-template-columns: 90px 1fr auto; align-items: center; gap: 12px; }
    .bar-label { font-size: .85rem; font-weight: 600; color: var(--muted); }
    .bar-track { background: var(--bg); border-radius: 20px; height: 18px; overflow: hidden; }
    .bar { height: 100%; border-radius: 20px; transition: width .5s ease; min-width: 2px; }
    .bar-credit { background: var(--teal); }
    .bar-debit { background: var(--coral); }
    .bar-value { font-size: .85rem; font-weight: 700; white-space: nowrap; }
  `],
})
export class BarChartComponent {
  @Input() credits = 0;
  @Input() debits = 0;
  pct(value: number): number {
    const max = Math.max(this.credits, this.debits, 1);
    return Math.round((value / max) * 100);
  }
}
