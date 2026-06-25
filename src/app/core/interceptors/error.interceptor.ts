import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Erro inesperado. Tente novamente.';
      if (error.error?.message) {
        message = error.error.message;
      } else if (error.status === 0) {
        message = 'Sem conexão com o servidor.';
      } else if (error.status === 404) {
        message = 'Recurso não encontrado.';
      }
      return throwError(() => ({ status: error.status, message }));
    })
  );
};
