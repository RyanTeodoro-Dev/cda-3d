import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AdminAuthService } from '../services/admin-auth.service';

/**
 * Anexa "Authorization: Bearer <token>" nas chamadas pra /api/admin/** e,
 * se o backend responder 401 (token ausente/expirado), desloga e manda de
 * volta pro login do painel.
 */
export const adminAuthInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AdminAuthService);
  const router = inject(Router);

  const isAdminApiCall = req.url.includes('/api/admin/');
  const token = isAdminApiCall ? auth.getToken() : null;

  const authedReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authedReq).pipe(
    catchError((error: unknown) => {
      if (isAdminApiCall && error instanceof HttpErrorResponse && error.status === 401) {
        auth.logout();
        router.navigate(['/adm-cda/login']);
      }
      return throwError(() => error);
    })
  );
};
