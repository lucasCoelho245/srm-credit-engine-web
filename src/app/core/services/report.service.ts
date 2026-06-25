import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PageResponse, Transaction } from '../models/transaction.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  getTransactions(page = 0, size = 20, sort = 'createdAt,desc'): Observable<PageResponse<Transaction>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);
    return this.http.get<PageResponse<Transaction>>(`${this.base}/transactions`, { params });
  }

  getExtract(filters: {
    startDate?: string;
    endDate?: string;
    cedente?: string;
    paymentCurrencyCode?: string;
    page?: number;
    size?: number;
  }): Observable<PageResponse<Transaction>> {
    let params = new HttpParams();
    if (filters.startDate) params = params.set('startDate', filters.startDate);
    if (filters.endDate) params = params.set('endDate', filters.endDate);
    if (filters.cedente) params = params.set('cedente', filters.cedente);
    if (filters.paymentCurrencyCode) params = params.set('paymentCurrencyCode', filters.paymentCurrencyCode);
    params = params.set('page', filters.page ?? 0).set('size', filters.size ?? 20);
    return this.http.get<PageResponse<Transaction>>(`${this.base}/reports/extract`, { params });
  }
}
