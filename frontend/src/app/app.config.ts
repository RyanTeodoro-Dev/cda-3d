import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration, withHttpTransferCacheOptions } from '@angular/platform-browser';
import { adminAuthInterceptor } from './admin/core/interceptors/admin-auth.interceptor';
import { ProductService } from './core/services/product.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      /* Sem isso, trocar de produto pelos cards de "relacionados" (ou
         qualquer outra navegação) mantém a página no mesmo scroll de
         onde o clique partiu, em vez de subir pro topo do produto novo. */
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })
    ),
    provideHttpClient(withFetch(), withInterceptors([adminAuthInterceptor])),
    /* Busca o catálogo (produtos + categorias) do backend antes do app
       ficar pronto, pra ProductService continuar podendo ser lido de
       forma síncrona por todos os componentes, igual antes com o array
       fixo — só que agora com dado de verdade vindo do banco. */
    provideAppInitializer(() => inject(ProductService).load()),
    provideClientHydration(withHttpTransferCacheOptions({ includePostRequests: false }))
  ]
};
