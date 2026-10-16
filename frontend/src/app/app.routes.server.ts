import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Deploy é estático (hospedagem compartilhada, sem Node rodando) — então
 * toda rota é Client (renderiza só no navegador). Prerender/Server exigiriam
 * um backend alcançável durante o BUILD (a extração de rotas do Angular
 * chega a rodar o app initializer, que busca /api/produtos de verdade) e um
 * servidor Node no ar depois, nenhum dos dois existe nesse tipo de hospedagem.
 */
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
