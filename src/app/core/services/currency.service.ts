import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Currency, ExchangeRate, ExchangeRateRequest } from '../models/currency.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  getCurrencies(): Observable<Currency[]> {
    return this.http.get<Currency[]>(`${this.base}/currencies`);
  }

  getExchangeRates(): Observable<ExchangeRate[]> {
    return this.http.get<ExchangeRate[]>(`${this.base}/exchange-rates`);
  }

  createExchangeRate(req: ExchangeRateRequest): Observable<ExchangeRate> {
    return this.http.post<ExchangeRate>(`${this.base}/exchange-rates`, req);
  }
}
