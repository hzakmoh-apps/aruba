import { Pipe, PipeTransform } from '@angular/core';

const format = new Intl.NumberFormat('en-EG', { maximumFractionDigits: 0 });

/** 3400 → "3,400 ج.م" — Western digits, as Egyptian retail price tags use. */
@Pipe({ name: 'egp' })
export class EgpPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return value == null ? '' : `${format.format(value)} ج.م`;
  }
}
