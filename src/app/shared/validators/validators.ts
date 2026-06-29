import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function phoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) { return null; }
    return /^\+221\d{9}$/.test(value) ? null : { phone: true };
  };
}

export function differentPhoneValidator(getReference: () => string | null | undefined): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    const ref = getReference();
    if (!value || !ref) { return null; }
    return value === ref ? { samePhone: true } : null;
  };
}
