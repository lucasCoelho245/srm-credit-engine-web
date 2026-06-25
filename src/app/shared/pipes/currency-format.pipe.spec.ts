import { CurrencyFormatPipe } from './currency-format.pipe';

describe('CurrencyFormatPipe', () => {
  const pipe = new CurrencyFormatPipe();

  it('formats BRL values with four decimal places', () => {
    expect(pipe.transform(9285.9941, 'BRL')).toBe('R$ 9.285,9941');
  });

  it('formats USD values with four decimal places', () => {
    expect(pipe.transform(1785.6298, 'USD')).toBe('$1,785.6298');
  });

  it('returns an em dash for empty values', () => {
    expect(pipe.transform(null, 'BRL')).toBe('—');
  });
});
