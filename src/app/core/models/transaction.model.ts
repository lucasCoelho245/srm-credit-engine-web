export interface Transaction {
  id: string;
  cedente: string;
  faceValue: number;
  presentValue: number;
  discount: number;
  paymentCurrencyCode: string;
  titleCurrencyCode: string;
  productTypeName: string;
  baseRate: number;
  termMonths: number;
  exchangeRateUsed: number | null;
  dueDate: string;
  liquidatedAt: string | null;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface ProductType {
  id: string;
  name: string;
  spreadMonthly: number;
  description: string;
}
