import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SimulateRequest, SimulateResponse, LiquidateRequest, LiquidateResponse } from '../models/simulation.model';
import { ProductType } from '../models/transaction.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReceivableService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  getProductTypes(): Observable<ProductType[]> {
    return this.http.get<ProductType[]>(`${this.base}/product-types`);
  }

  simulate(req: SimulateRequest): Observable<SimulateResponse> {
    return this.http.post<SimulateResponse>(`${this.base}/receivables/simulate`, req);
  }

  liquidate(req: LiquidateRequest): Observable<LiquidateResponse> {
    return this.http.post<LiquidateResponse>(`${this.base}/receivables/liquidate`, req);
  }
}
