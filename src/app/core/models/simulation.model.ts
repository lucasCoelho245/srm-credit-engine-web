export interface SimulateRequest {
  cedente: string;
  faceValue: number;
  baseRate: number;
  termMonths: number;
  productTypeId: string;
  titleCurrencyId: string;
  paymentCurrencyId: string;
}

export interface SimulateResponse {
  faceValue: number;
  presentValue: number;
  discount: number;
  discountPercent: number;
  presentValuePaymentCurrency: number | null;
  exchangeRateUsed: number | null;
  titleCurrencyCode: string;
  paymentCurrencyCode: string;
}

export interface LiquidateRequest extends SimulateRequest {
  dueDate: string;
}

export interface LiquidateResponse {
  id: string;
  cedente: string;
  faceValue: number;
  presentValue: number;
  discount: number;
  baseRate: number;
  termMonths: number;
  productTypeName: string;
  titleCurrencyCode: string;
  paymentCurrencyCode: string;
  exchangeRateUsed: number | null;
  dueDate: string;
  liquidatedAt: string;
}
