import { Injectable } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MatDateFormats, NativeDateAdapter } from '@angular/material/core';

@Injectable()
export class BrDateAdapter extends NativeDateAdapter {
  override parse(value: unknown): Date | null {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return null;

      const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
      if (match) {
        const day = Number(match[1]);
        const month = Number(match[2]) - 1;
        const year = Number(match[3]);
        const date = new Date(year, month, day);

        if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
          return date;
        }
        return null;
      }
    }

    const date = super.parse(value);
    return date && !Number.isNaN(date.getTime()) ? date : null;
  }

  override format(date: Date, displayFormat: Object): string {
    if (displayFormat === 'input') {
      return this.toBrDate(date);
    }

    return super.format(date, displayFormat);
  }

  private toBrDate(date: Date): string {
    const day = `${date.getDate()}`.padStart(2, '0');
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    return `${day}/${month}/${date.getFullYear()}`;
  }
}

export const SRM_DATE_FORMATS: MatDateFormats = {
  parse: {
    dateInput: 'input'
  },
  display: {
    dateInput: 'input',
    monthYearLabel: { month: 'short', year: 'numeric' },
    dateA11yLabel: { day: '2-digit', month: 'long', year: 'numeric' },
    monthYearA11yLabel: { month: 'long', year: 'numeric' }
  }
};

export const SRM_DATE_PROVIDERS = [
  { provide: DateAdapter, useClass: BrDateAdapter },
  { provide: MAT_DATE_FORMATS, useValue: SRM_DATE_FORMATS }
];
