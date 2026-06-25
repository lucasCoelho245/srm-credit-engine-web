import { Component, input } from '@angular/core';
import { CommonModule, PercentPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { SimulateResponse } from '../../../core/models/simulation.model';
import { CurrencyFormatPipe } from '../../pipes/currency-format.pipe';

@Component({
  selector: 'srm-simulation-preview',
  standalone: true,
  imports: [CommonModule, PercentPipe, MatCardModule, MatDividerModule, MatIconModule, MatChipsModule, CurrencyFormatPipe],
  template: `
    @if (result()) {
      <mat-card class="preview-card" appearance="outlined">
        <mat-card-header>
          <mat-icon mat-card-avatar color="primary">calculate</mat-icon>
          <mat-card-title>Preview do Deságio</mat-card-title>
          <mat-card-subtitle>
            <mat-chip [style.background]="result()!.titleCurrencyCode === 'BRL' ? '#1565c0' : '#2e7d32'"
                      style="color:white; font-size:11px">
              {{ result()!.titleCurrencyCode }} → {{ result()!.paymentCurrencyCode }}
            </mat-chip>
          </mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="preview-grid">
            <div class="preview-item">
              <span class="label">Valor de Face</span>
              <span class="value">{{ result()!.faceValue | currencyFormat:result()!.titleCurrencyCode }}</span>
            </div>
            <div class="preview-item highlight-vp">
              <span class="label">Valor Presente (VP)</span>
              <span class="value vp-value">{{ result()!.presentValue | currencyFormat:result()!.titleCurrencyCode }}</span>
            </div>
            <div class="preview-item highlight-discount">
              <span class="label">Deságio</span>
              <span class="value discount-value">
                {{ result()!.discount | currencyFormat:result()!.titleCurrencyCode }}
                <small>({{ result()!.discountPercent | number:'1.2-2' }}%)</small>
              </span>
            </div>
            @if (result()!.presentValuePaymentCurrency) {
              <mat-divider style="margin: 8px 0"></mat-divider>
              <div class="preview-item cross-currency">
                <span class="label">VP em {{ result()!.paymentCurrencyCode }}</span>
                <span class="value">
                  {{ result()!.presentValuePaymentCurrency | currencyFormat:result()!.paymentCurrencyCode }}
                </span>
              </div>
              <div class="preview-item">
                <span class="label">Taxa de Câmbio Usada</span>
                <span class="value">{{ result()!.exchangeRateUsed | number:'1.2-6' }}</span>
              </div>
            }
          </div>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    .preview-card { margin-top: 16px; }
    .preview-grid { display: grid; gap: 12px; margin-top: 12px; }
    .preview-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border-radius: 6px; background: #f5f5f5; }
    .label { font-size: 13px; color: #666; }
    .value { font-weight: 600; font-size: 15px; }
    .highlight-vp { background: #e3f2fd; }
    .vp-value { color: #1565c0; font-size: 17px; }
    .highlight-discount { background: #fce4ec; }
    .discount-value { color: #c62828; }
    .discount-value small { font-weight: 400; font-size: 12px; margin-left: 6px; }
    .cross-currency { background: #e8f5e9; }
  `]
})
export class SimulationPreviewComponent {
  result = input<SimulateResponse | null>(null);
}
