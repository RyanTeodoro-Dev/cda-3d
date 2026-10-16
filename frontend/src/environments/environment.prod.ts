/**
 * URL do backend em produção -- usa o subdomínio api.cda3d.com.br
 * (precisa apontar, via DNS, pra onde o backend Spring Boot for hospedado).
 * Se decidir usar outro endereço, troca aqui antes de rodar `npm run build`.
 */
export const environment = {
  production: true,
  apiUrl: 'https://api.cda3d.com.br/api'
};
