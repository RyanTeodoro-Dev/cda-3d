import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../../../core/api-url';

const STORAGE_KEY = 'cda3d-adm-token';

interface LoginResponse {
  token: string;
}

/**
 * Login único e fixo (sem tela de cadastro — só existe 1 usuário admin),
 * validado pelo backend: `login()` chama POST /api/auth/login e guarda o
 * JWT devolvido. O `adminAuthInterceptor` lê esse token daqui e anexa ele
 * nas chamadas pra /api/admin/**.
 *
 * O token fica só no sessionStorage (nunca no localStorage) — de propósito:
 * fechar a aba/navegador já desloga, sem opção de "ficar conectado pra
 * sempre". Some da guia é sair da conta.
 */
@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly http = inject(HttpClient);

  readonly isAuthenticated = signal(this.readToken() !== null);

  async login(user: string, password: string): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.post<LoginResponse>(`${API_URL}/auth/login`, { username: user.trim(), password })
      );
      this.isAuthenticated.set(true);
      if (isPlatformBrowser(this.platformId)) {
        sessionStorage.setItem(STORAGE_KEY, response.token);
      }
      return true;
    } catch {
      return false;
    }
  }

  logout(): void {
    this.isAuthenticated.set(false);
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem(STORAGE_KEY);
      /* Limpa também um token antigo que possa ter ficado salvo em
         localStorage de antes dessa mudança. */
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  getToken(): string | null {
    return this.readToken();
  }

  private readToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    return sessionStorage.getItem(STORAGE_KEY);
  }
}
