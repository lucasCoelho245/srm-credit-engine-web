import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';

import { CurrencyService } from '../../core/services/currency.service';
import { ExchangeRate, Currency } from '../../core/models/currency.model';

@Component({
  selector: 'srm-exchange-rate',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, DatePipe, DecimalPipe,
    MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatIconModule, MatSnackBarModule,
    MatProgressSpinnerModule, MatDatepickerModule
  ],
  template: `
    <div class="er-container">
      <div class="er-header">
        <mat-icon color="primary">currency_exchange</mat-icon>
        <div>
          <h1>Gestão de Câmbio</h1>
          <p>Cadastre taxas de câmbio para habilitar operações cross-currency</p>
        </div>
      </div>

      <div class="er-layout">
        <mat-card appearance="outlined" class="form-card">
          <mat-card-header>
            <mat-card-title>Nova Taxa de Câmbio</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" class="er-form">

              <mat-form-field appearance="outline">
                <mat-label>Moeda Origem</mat-label>
                <mat-select formControlName="fromCurrencyCode">
                  @for (c of currencies(); track c.id) {
                    <mat-option [value]="c.code">{{ c.code }} — {{ c.name }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Moeda Destino</mat-label>
                <mat-select formControlName="toCurrencyCode">
                  @for (c of currencies(); track c.id) {
                    <mat-option [value]="c.code">{{ c.code }} — {{ c.name }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Taxa (6 decimais)</mat-label>
                <input matInput type="number" formControlName="rate"
                       placeholder="Ex: 5.200000" step="0.000001" min="0.000001" />
                <mat-hint>Ex: USD→BRL = 5.200000</mat-hint>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Data de Vigência</mat-label>
                <input matInput [matDatepicker]="picker" formControlName="effectiveDate" />
                <mat-datepicker-toggle matIconSuffix [for]="picker" />
                <mat-datepicker #picker />
              </mat-form-field>

            </form>
          </mat-card-content>
          <mat-card-actions align="end">
            <button mat-flat-button color="primary" (click)="onSave()"
                    [disabled]="form.invalid || saving()">
              @if (saving()) { <mat-spinner diameter="20" style="display:inline-block;margin-right:8px" /> }
              @else { <mat-icon>save</mat-icon> }
              Salvar Taxa
            </button>
          </mat-card-actions>
        </mat-card>

        <mat-card appearance="outlined">
          <mat-card-header>
            <mat-card-title>Taxas Cadastradas</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <table mat-table [dataSource]="exchangeRates()" class="er-table">

              <ng-container matColumnDef="pair">
                <th mat-header-cell *matHeaderCellDef>Par</th>
                <td mat-cell *matCellDef="let r">
                  <strong>{{ r.fromCurrencyCode }} → {{ r.toCurrencyCode }}</strong>
                </td>
              </ng-container>

              <ng-container matColumnDef="rate">
                <th mat-header-cell *matHeaderCellDef>Taxa</th>
                <td mat-cell *matCellDef="let r" style="font-family:monospace; font-weight:600">
                  {{ r.rate | number:'1.2-6' }}
                </td>
              </ng-container>

              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef>Vigência</th>
                <td mat-cell *matCellDef="let r">{{ r.effectiveDate | date:'dd/MM/yyyy' }}</td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="['pair','rate','date']"></tr>
              <tr mat-row *matRowDef="let row; columns: ['pair','rate','date']"></tr>
              <tr class="mat-row" *matNoDataRow>
                <td class="mat-cell" colspan="3" style="text-align:center; padding:32px; color:#999">
                  Nenhuma taxa cadastrada.
                </td>
              </tr>
            </table>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .er-container { max-width: 900px; margin: 0 auto; }
    .er-header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }
    .er-header mat-icon { font-size: 36px; width: 36px; height: 36px; }
    .er-header h1 { margin: 0; font-size: 22px; color: #1a237e; }
    .er-header p { margin: 2px 0 0; color: #666; font-size: 13px; }
    .er-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .er-form { display: flex; flex-direction: column; gap: 4px; padding-top: 12px; }
    .er-table { width: 100%; }
    @media (max-width: 700px) { .er-layout { grid-template-columns: 1fr; } }
  `]
})
export class ExchangeRateComponent implements OnInit {
  private currencyService = inject(CurrencyService);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  exchangeRates = signal<ExchangeRate[]>([]);
  currencies = signal<Currency[]>([]);
  saving = signal(false);

  form = this.fb.group({
    fromCurrencyCode: ['', Validators.required],
    toCurrencyCode:   ['', Validators.required],
    rate:             [null as number | null, [Validators.required, Validators.min(0.000001)]],
    effectiveDate:    [null as Date | null, Validators.required]
  });

  ngOnInit(): void {
    this.currencyService.getCurrencies().subscribe(c => this.currencies.set(c));
    this.currencyService.getExchangeRates().subscribe(r => this.exchangeRates.set(r));
  }

  onSave(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const v = this.form.value;
    const date = v.effectiveDate as Date;
    const fromCurrencyCode = v.fromCurrencyCode!;
    const toCurrencyCode = v.toCurrencyCode!;

    if (fromCurrencyCode === toCurrencyCode) {
      this.snackBar.open('Moeda origem e destino não podem ser iguais.', 'Fechar', { duration: 4000 });
      this.saving.set(false);
      return;
    }

    this.currencyService.createExchangeRate({
      fromCurrencyCode,
      toCurrencyCode,
      rate: v.rate!,
      effectiveDate: this.formatDateOnly(date)
    }).subscribe({
      next: (rate) => {
        this.exchangeRates.update(list => {
          const next = list.filter(item =>
            item.id !== rate.id &&
            !(item.fromCurrencyCode === rate.fromCurrencyCode &&
              item.toCurrencyCode === rate.toCurrencyCode &&
              item.effectiveDate === rate.effectiveDate)
          );
          return [rate, ...next];
        });
        this.form.reset();
        this.saving.set(false);
        this.snackBar.open('✅ Taxa cadastrada com sucesso!', 'Fechar', { duration: 3000 });
      },
      error: (err) => {
        this.snackBar.open(`❌ ${err.message}`, 'Fechar', { duration: 5000 });
        this.saving.set(false);
      }
    });
  }

  private formatDateOnly(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
