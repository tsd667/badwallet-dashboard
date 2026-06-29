import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'phone', standalone: true })
export class PhonePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) { return ''; }
    const clean = value.replace(/\s/g, '');
    const m = clean.match(/^\+221(\d{2})(\d{3})(\d{2})(\d{2})$/);
    return m ? `+221 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : value;
  }
}
