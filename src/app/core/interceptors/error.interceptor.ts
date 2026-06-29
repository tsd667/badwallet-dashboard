import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      let message = 'Une erreur est survenue';
      if (err.status === 0) {
        message = 'API injoignable. Verifiez que le backend tourne sur le port 8080.';
      } else if (err.error && typeof err.error === 'object' && err.error.message) {
        message = err.error.message;
      } else if (typeof err.error === 'string' && err.error) {
        message = err.error;
      } else if (err.message) {
        message = err.message;
      }
      toast.error(message);
      return throwError(() => err);
    })
  );
};
