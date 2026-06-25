import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ReportService } from '../../core/services/report.service';
import { Transaction, PageResponse } from '../../core/models/transaction.model';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';

@Component({
  selector: 'srm-transaction-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink, DatePipe, DecimalPipe, CurrencyFormatPipe,
    MatCardModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatChipsModule, MatProgressSpinnerModule, MatTooltipModule
  ],
  template: `
    <div class="list-container">
      <div class="list-header">
        <div>
          <h1><mat-icon color="primary">list_alt</mat-icon> Transações</h1>
          <p>Histórico de recebíveis liquidados — paginação server-side</p>
        </div>
        <a mat-flat-button color="primary" routerLink="/operator">
          <mat-icon>add</mat-icon> Nova Liquidação
        </a>
      </div>

      <mat-card appearance="outlined" class="filter-card">
        <mat-card-content>
          @if (highlightTransactionId()) {
            <div class="recent-context">
              <mat-icon>task_alt</mat-icon>
              <span>Mostrando a liquidação recém-salva.</span>
            </div>
          }

          <div class="filter-row">
            <mat-form-field appearance="outline" class="filter-field">
              <mat-label>Buscar cedente</mat-label>
              <mat-icon matPrefix>search</mat-icon>
              <input matInput [(ngModel)]="filterCedente" placeholder="Nome parcial..." (keyup.enter)="applyFilters()" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="filter-field-sm">
              <mat-label>Moeda</mat-label>
              <mat-select [(ngModel)]="filterCurrency" (selectionChange)="applyFilters()">
                <mat-option value="">Todas</mat-option>
                <mat-option value="BRL">BRL</mat-option>
                <mat-option value="USD">USD</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-stroked-button (click)="applyFilters()">
              <mat-icon>filter_list</mat-icon> Filtrar
            </button>
            <button mat-stroked-button (click)="clearFilters()">
              <mat-icon>clear</mat-icon> Limpar
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card appearance="outlined">
        @if (loading()) {
          <div class="loading-overlay">
            <mat-spinner diameter="48" />
            <p>Carregando transações...</p>
          </div>
        } @else {
          <div class="table-wrapper">
            <table mat-table [dataSource]="transactions()" class="srm-table">

              <ng-container matColumnDef="cedente">
                <th mat-header-cell *matHeaderCellDef>Cedente</th>
                <td mat-cell *matCellDef="let t">
                  <strong>{{ t.cedente }}</strong>
                </td>
              </ng-container>

              <ng-container matColumnDef="productType">
                <th mat-header-cell *matHeaderCellDef>Tipo</th>
                <td mat-cell *matCellDef="let t">
                  <mat-chip [style.background]="t.productTypeName.includes('Duplicata') ? '#e3f2fd' : '#fff3e0'"
                            style="font-size:11px">
                    {{ t.productTypeName }}
                  </mat-chip>
                </td>
              </ng-container>

              <ng-container matColumnDef="faceValue">
                <th mat-header-cell *matHeaderCellDef>Valor de Face</th>
                <td mat-cell *matCellDef="let t">
                  {{ t.faceValue | currencyFormat:t.titleCurrencyCode }}
                </td>
              </ng-container>

              <ng-container matColumnDef="presentValue">
                <th mat-header-cell *matHeaderCellDef>Valor Presente</th>
                <td mat-cell *matCellDef="let t" style="color:#1565c0; font-weight:600">
                  {{ t.presentValue | currencyFormat:t.titleCurrencyCode }}
                </td>
              </ng-container>

              <ng-container matColumnDef="discount">
                <th mat-header-cell *matHeaderCellDef>Deságio</th>
                <td mat-cell *matCellDef="let t" style="color:#c62828">
                  {{ t.discount | currencyFormat:t.titleCurrencyCode }}
                </td>
              </ng-container>

              <ng-container matColumnDef="currency">
                <th mat-header-cell *matHeaderCellDef>Moeda</th>
                <td mat-cell *matCellDef="let t">
                  <span class="currency-badge" [class.usd]="t.paymentCurrencyCode === 'USD'">
                    {{ t.titleCurrencyCode }}
                    @if (t.titleCurrencyCode !== t.paymentCurrencyCode) {
                      <mat-icon style="font-size:14px; width:14px; height:14px">arrow_forward</mat-icon>
                      {{ t.paymentCurrencyCode }}
                    }
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="termMonths">
                <th mat-header-cell *matHeaderCellDef>Prazo</th>
                <td mat-cell *matCellDef="let t">{{ t.termMonths }}m</td>
              </ng-container>

              <ng-container matColumnDef="dueDate">
                <th mat-header-cell *matHeaderCellDef>Vencimento</th>
                <td mat-cell *matCellDef="let t">{{ t.dueDate | date:'dd/MM/yyyy' }}</td>
              </ng-container>

              <ng-container matColumnDef="liquidatedAt">
                <th mat-header-cell *matHeaderCellDef>Liquidado em</th>
                <td mat-cell *matCellDef="let t" style="color:#666; font-size:13px">
                  {{ t.liquidatedAt | date:'dd/MM/yyyy HH:mm' }}
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"
                  class="table-row"
                  [class.recent-row]="row.id === highlightTransactionId()"
                  [matTooltip]="'ID: ' + row.id"></tr>

              <tr class="mat-row" *matNoDataRow>
                <td class="mat-cell no-data" [attr.colspan]="displayedColumns.length">
                  <mat-icon>inbox</mat-icon>
                  <p>Nenhuma transação encontrada.</p>
                </td>
              </tr>
            </table>
          </div>

          <mat-paginator
            [length]="totalElements()"
            [pageSize]="pageSize"
            [pageSizeOptions]="[10, 20, 50]"
            [pageIndex]="currentPage()"
            (page)="onPageChange($event)"
            showFirstLastButtons>
          </mat-paginator>
        }
      </mat-card>
    </div>
  `,
  styles: [`
    .list-container { max-width: 1200px; margin: 0 auto; }
    .list-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
    .list-header h1 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 22px; color: #1a237e; }
    .list-header p { margin: 4px 0 0; color: #666; font-size: 13px; }
    .filter-card { margin-bottom: 16px; }
    .recent-context { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; color: #1b5e20; font-weight: 600; }
    .recent-context mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .filter-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .filter-field { flex: 1; min-width: 200px; }
    .filter-field-sm { width: 130px; }
    .table-wrapper { overflow-x: auto; }
    .srm-table { width: 100%; }
    .table-row:hover { background: #f5f5f5; cursor: default; }
    .table-row.recent-row { background: #e8f5e9; box-shadow: inset 4px 0 #2e7d32; }
    .table-row.recent-row:hover { background: #dff3e4; }
    .loading-overlay { display: flex; flex-direction: column; align-items: center; padding: 60px; gap: 16px; color: #666; }
    .no-data { text-align: center; padding: 40px; color: #999; }
    .no-data mat-icon { font-size: 40px; width: 40px; height: 40px; }
    .currency-badge { display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600; background: #e3f2fd; color: #1565c0; }
    .currency-badge.usd { background: #e8f5e9; color: #2e7d32; }
  `]
})
export class TransactionListComponent implements OnInit {
  private reportService = inject(ReportService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  transactions = signal<Transaction[]>([]);
  totalElements = signal(0);
  currentPage = signal(0);
  loading = signal(true);
  highlightTransactionId = signal<string | null>(null);

  pageSize = 20;
  filterCedente = '';
  filterCurrency = '';

  displayedColumns = [
    'cedente', 'productType', 'faceValue', 'presentValue',
    'discount', 'currency', 'termMonths', 'dueDate', 'liquidatedAt'
  ];

  ngOnInit(): void {
    // Quando chegamos aqui após uma liquidação, a URL traz cedente e highlight
    // para a pessoa enxergar o registro recém-salvo sem caçar na tabela.
    this.route.queryParamMap.subscribe(params => {
      this.filterCedente = params.get('cedente') ?? '';
      this.highlightTransactionId.set(params.get('highlight'));
      this.currentPage.set(0);
      this.loadTransactions();
    });
  }

  loadTransactions(): void {
    this.loading.set(true);
    // Com filtro, uso o endpoint de extrato; sem filtro, uso a listagem paginada simples.
    const service$ = (this.filterCedente || this.filterCurrency)
      ? this.reportService.getExtract({
          cedente: this.filterCedente || undefined,
          paymentCurrencyCode: this.filterCurrency || undefined,
          page: this.currentPage(),
          size: this.pageSize
        })
      : this.reportService.getTransactions(this.currentPage(), this.pageSize);

    service$.subscribe({
      next: (page) => {
        this.transactions.set(page.content);
        this.totalElements.set(page.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize = event.pageSize;
    this.loadTransactions();
  }

  applyFilters(): void {
    this.highlightTransactionId.set(null);
    this.currentPage.set(0);
    this.loadTransactions();
  }

  clearFilters(): void {
    this.filterCedente = '';
    this.filterCurrency = '';
    this.highlightTransactionId.set(null);
    this.currentPage.set(0);
    const hadQueryParams = this.route.snapshot.queryParamMap.keys.length > 0;
    // Se a tela veio de uma liquidação, limpar também remove os parâmetros da URL.
    if (hadQueryParams) {
      this.router.navigate(['/transactions']);
    } else {
      this.loadTransactions();
    }
  }
}
