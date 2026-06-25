import { Component, OnInit, signal, inject, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, filter, switchMap, catchError, of } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';

import { ReceivableService } from '../../core/services/receivable.service';
import { CurrencyService } from '../../core/services/currency.service';
import { SimulateResponse, LiquidateRequest } from '../../core/models/simulation.model';
import { ProductType } from '../../core/models/transaction.model';
import { Currency } from '../../core/models/currency.model';
import { SimulationPreviewComponent } from '../../shared/components/simulation-preview/simulation-preview.component';

@Component({
  selector: 'srm-operator-panel',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule,
    MatDatepickerModule,
    SimulationPreviewComponent
  ],
  templateUrl: './operator-panel.component.html',
  styleUrls: ['./operator-panel.component.scss']
})
export class OperatorPanelComponent implements OnInit {
  private fb = inject(FormBuilder);
  private receivableService = inject(ReceivableService);
  private currencyService = inject(CurrencyService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private destroyRef = inject(DestroyRef);

  simulation = signal<SimulateResponse | null>(null);
  isSimulating = signal(false);
  isLiquidating = signal(false);
  productTypes = signal<ProductType[]>([]);
  currencies = signal<Currency[]>([]);
  errorMessage = signal<string | null>(null);

  minDate = this.nextDate();
  readonly baseRateMax = 9.9999;

  form = this.fb.group({
    cedente:           ['', [Validators.required, Validators.maxLength(200)]],
    faceValue:         [null as number | null, [Validators.required, Validators.min(0.01)]],
    baseRate:          [null as number | null, [Validators.required, Validators.min(0), Validators.max(this.baseRateMax)]],
    termMonths:        [null as number | null, [Validators.required, Validators.min(1), Validators.max(360)]],
    productTypeId:     ['', Validators.required],
    titleCurrencyId:   ['', Validators.required],
    paymentCurrencyId: ['', Validators.required],
    dueDate:           [null as Date | null, Validators.required]
  });

  ngOnInit(): void {
    this.loadSelectData();
    this.setupAutoSimulate();
  }

  private loadSelectData(): void {
    this.receivableService.getProductTypes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(types => this.productTypes.set(types));

    this.currencyService.getCurrencies()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(currencies => this.currencies.set(currencies));
  }

  private setupAutoSimulate(): void {
    // A cada mudança válida no formulário, o preview recalcula sozinho depois de um pequeno debounce.
    // Isso deixa a tela com cara de operação em tempo real, sem precisar clicar em "simular".
    this.form.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      filter(() => this.isFormValidForSimulation()),
      takeUntilDestroyed(this.destroyRef),
      switchMap(() => {
        this.isSimulating.set(true);
        this.errorMessage.set(null);
        return this.receivableService.simulate(this.buildSimulatePayload()).pipe(
          catchError(err => {
            this.errorMessage.set(err.message ?? 'Erro na simulação');
            this.simulation.set(null);
            return of(null);
          })
        );
      })
    ).subscribe(result => {
      this.isSimulating.set(false);
      if (result) this.simulation.set(result);
    });
  }

  onLiquidate(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isLiquidating.set(true);
    const payload = this.buildLiquidatePayload();

    this.receivableService.liquidate(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (transaction) => {
          this.snackBar.open('✅ Recebível liquidado com sucesso!', 'Fechar', {
            duration: 4000,
            verticalPosition: 'top'
          });
          this.isLiquidating.set(false);
          // Depois de liquidar, mando cedente/id na URL para a lista abrir exatamente no item salvo.
          this.router.navigate(['/transactions'], {
            queryParams: {
              cedente: transaction.cedente,
              highlight: transaction.id
            }
          });
        },
        error: (err) => {
          this.snackBar.open(`❌ ${err.message}`, 'Fechar', {
            duration: 5000,
            verticalPosition: 'top',
            panelClass: 'error-snack'
          });
          this.isLiquidating.set(false);
        }
      });
  }

  onReset(): void {
    this.form.reset();
    this.simulation.set(null);
    this.errorMessage.set(null);
  }

  onFillDemo(): void {
    // Botão de demo: carrega o cenário do README para apresentar rápido e reduzir erro manual.
    const productType = this.productTypes()
      .find(type => type.name === 'Duplicata Mercantil') ?? this.productTypes()[0];
    const brl = this.currencies().find(currency => currency.code === 'BRL');

    if (!productType || !brl) {
      this.snackBar.open('Dados iniciais ainda estão carregando.', 'Fechar', {
        duration: 3000,
        verticalPosition: 'top'
      });
      return;
    }

    this.simulation.set(null);
    this.errorMessage.set(null);
    this.form.reset({
      cedente: 'Demonstração SRM',
      faceValue: 10000,
      baseRate: 0.01,
      termMonths: 3,
      productTypeId: productType.id,
      titleCurrencyId: brl.id,
      paymentCurrencyId: brl.id,
      dueDate: this.addMonths(this.nextDate(), 3)
    });
    this.form.markAsDirty();
    this.snackBar.open('Cenário demo preenchido. Confira o preview e liquide.', 'Fechar', {
      duration: 3000,
      verticalPosition: 'top'
    });
  }

  private isFormValidForSimulation(): boolean {
    const v = this.form.value;
    const controls = this.form.controls;
    return !!(v.faceValue && v.faceValue > 0 &&
              v.baseRate !== null && v.baseRate !== undefined &&
              v.termMonths && v.termMonths > 0 &&
              v.productTypeId && v.titleCurrencyId && v.paymentCurrencyId &&
              controls.faceValue.valid && controls.baseRate.valid && controls.termMonths.valid &&
              controls.productTypeId.valid && controls.titleCurrencyId.valid && controls.paymentCurrencyId.valid);
  }

  private buildSimulatePayload() {
    const v = this.form.value;
    return {
      cedente: v.cedente ?? '',
      faceValue: v.faceValue!,
      baseRate: v.baseRate!,
      termMonths: v.termMonths!,
      productTypeId: v.productTypeId!,
      titleCurrencyId: v.titleCurrencyId!,
      paymentCurrencyId: v.paymentCurrencyId!
    };
  }

  private buildLiquidatePayload(): LiquidateRequest {
    const v = this.form.value;
    const due = v.dueDate as Date;
    return {
      ...this.buildSimulatePayload(),
      dueDate: this.formatDateOnly(due)
    };
  }

  private nextDate(): Date {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private addMonths(date: Date, months: number): Date {
    const next = new Date(date);
    next.setMonth(next.getMonth() + months);
    return next;
  }

  private formatDateOnly(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getErrorMessage(control: AbstractControl | null, fieldLabel: string): string {
    if (!control?.errors) return '';
    if (control.errors['required']) return `${fieldLabel} é obrigatório`;
    if (control.errors['min']) return `${fieldLabel} deve ser maior que ${control.errors['min'].min}`;
    if (control.errors['max']) return `${fieldLabel} deve ser no máximo ${control.errors['max'].max}`;
    if (control.errors['maxlength']) return `${fieldLabel} deve ter no máximo ${control.errors['maxlength'].requiredLength} caracteres`;
    return 'Campo inválido';
  }
}
