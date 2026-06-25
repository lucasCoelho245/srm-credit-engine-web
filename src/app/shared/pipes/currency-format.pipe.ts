import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currencyFormat',
  standalone: true,
  pure: true
})
export class CurrencyFormatPipe implements PipeTransform {

  private readonly BRL_FORMATTER = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 4,
    maximumFractionDigits: 4
  });

  private readonly USD_FORMATTER = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 4,
    maximumFractionDigits: 4
  });

  transform(value: number | null | undefined, currencyCode: string = 'BRL'): string {
    if (value === null || value === undefined) return '—';
    const formatter = currencyCode === 'USD' ? this.USD_FORMATTER : this.BRL_FORMATTER;
    return formatter.format(value);
  }
}
