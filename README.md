# CDA 3D

Loja virtual de uma empresa de impressão 3D sob encomenda em São Paulo:
miniaturas, decoração, organizadores, utilidades, presentes personalizados,
casa e jardim, brinquedos.

Site no ar: https://cda3d.com.br

## Visão geral

- Aplicação em Angular 22 (componentes standalone, signals e sem zone.js).
- Renderização 100% no cliente (SPA). Diferente de um site prerenderizado,
  o catálogo muda a qualquer momento pelo painel admin, então as páginas são
  montadas no navegador a partir da API, em vez de geradas de antemão na
  build. A hospedagem continua sendo só arquivos estáticos — quem serve os
  dados dinâmicos é a API em PHP, separada.
- Backend próprio em PHP 8.1 + MySQL (API REST), sem framework. Login do
  admin por token JWT, com bloqueio automático após 5 tentativas erradas.
- Carrinho e checkout com busca de endereço pelo CEP (ViaCEP) e cálculo de
  frete real — PAC e SEDEX via Melhor Envio, com frete grátis acima de
  R$ 350. O pedido fechado é enviado pelo WhatsApp da loja (sem gateway de
  pagamento).
- Painel administrativo (`/adm-cda`) para cadastrar, editar e excluir
  produtos e fotos, com upload de imagem de verdade (sem base64).

## Páginas

| Rota | Conteúdo |
|---|---|
| `/` | Início |
| `/loja` | Catálogo completo |
| `/loja/:categoria` | Catálogo filtrado por categoria (ex.: `/loja/decoracao`) |
| `/produto/:slug` | Página do produto |
| `/carrinho` | Carrinho |
| `/checkout` | Fechamento do pedido (CEP, frete, observação e envio pelo WhatsApp) |
| `/termos-de-uso` | Termos de Uso |
| `/politica-de-privacidade` | Política de Privacidade |
| `/adm-cda/login` | Login do painel admin |
| `/adm-cda` | Painel — lista, cadastra e edita produtos (exige login) |

Qualquer outro endereço redireciona para o Início — é uma SPA renderizada no
cliente, sem uma página 404 própria.

## Requisitos

**Frontend**
- Node.js 22.22 ou superior (ou 24.15 ou superior)
- npm

**Backend**
- PHP 8.1 ou superior, com as extensões `pdo_mysql` e `curl` (padrão em
  qualquer hospedagem PHP, incluindo a HostGator)
- MySQL ou MariaDB

## Como rodar

### Frontend

```bash
cd frontend
npm install
npm start
```

O site abre em http://localhost:4200. Antes de rodar, confira
`src/environments/environment.ts` — ele aponta para a API local (por padrão
`http://localhost:8082/api`).

### Backend PHP

```bash
cd backend-php
cp config.example.php config.local.php   # preencha com seus dados locais
# importe database/schema.sql no seu banco
php database/seed.php                     # popula categorias, produtos e o admin (rodar 1 vez)
php -S localhost:8082 -t public
```

A API sobe em http://localhost:8082/api. `config.local.php` nunca é
commitado (guarda a senha do banco, a chave do JWT e o token do Melhor
Envio) — use `config.example.php` como modelo.

## Build para produção

```bash
cd frontend
npm run build -- --configuration production
```

A saída fica em `frontend/dist/frontend/browser` (um script de pós-build
renomeia `index.csr.html` para `index.html`, porque é esse nome que o
Apache espera). Essa pasta contém o HTML, o JS, o CSS e o `.htaccess` —
pronta pra subir pro domínio. Neste repositório, uma cópia desse build já
fica em `frontend/dist/`, como backup da última versão publicada.

O backend PHP não tem build: o arquivo que você edita em `backend-php/` é o
mesmo que roda no servidor.

## Publicação (HostGator)

O projeto usa dois domínios na mesma conta:

**`cda3d.com.br`** — frontend
1. Gere a build com `npm run build -- --configuration production`.
2. No cPanel, abra o Gerenciador de Arquivos e entre na pasta do domínio
   `cda3d.com.br`.
3. Envie todo o conteúdo de `frontend/dist/frontend/browser` para essa
   pasta, substituindo os arquivos antigos. O `.htaccess` precisa ir junto
   — sem ele, recarregar `/loja/decoracao` direto na URL dá 404.

**`api.cda3d.com.br`** — backend
1. Entre na pasta do subdomínio `api.cda3d.com.br` (o document root aponta
   para `backend-php/public`).
2. Envie o conteúdo de `backend-php/` (exceto `config.local.php`, que fica
   só no servidor, configurado direto por lá).
3. Garanta que `public/uploads/` tenha permissão de escrita.

## Banco de dados

- `backend-php/database/schema.sql` cria as 7 tabelas (categorias, produtos
  e as tabelas filhas de fotos, cores e detalhes, mais o usuário admin e o
  controle de tentativas de login).
- `backend-php/database/seed.php` popula as categorias, o catálogo inicial
  de produtos e o usuário admin. Roda uma vez só — é idempotente, não
  duplica nada se rodar de novo.
- O banco em si (os dados de verdade) não entra no repositório: só o
  schema e o seed, que recriam a estrutura do zero em qualquer lugar.

## Testes

```bash
cd frontend
npm test
```

Os testes rodam no Vitest com jsdom, sem precisar de navegador instalado.

## Estrutura

```
cda-3d/
├── frontend/                       código-fonte Angular
│   ├── public/                     arquivos copiados como estão para a build (img, .htaccess)
│   ├── src/
│   │   ├── environments/           URL da API (dev aponta pro backend local, prod pro api.cda3d.com.br)
│   │   └── app/
│   │       ├── core/               serviços (catálogo, carrinho, pedido no WhatsApp), modelos
│   │       ├── pages/               início, loja, produto, carrinho, checkout, termos, privacidade
│   │       ├── admin/               painel /adm-cda: login, lista e formulário de produtos
│   │       └── shared/              header, footer, card de produto, botão flutuante do WhatsApp
│   └── dist/                       último build de produção gerado (backup estático)
├── backend-php/                     API em PHP (o que roda em api.cda3d.com.br)
│   ├── public/                      document root: index.php (roteador), .htaccess, uploads/
│   ├── src/                         rotas, repositório de produtos, JWT, CORS, limite de login
│   └── database/                    schema.sql e seed.php do catálogo
└── backend-java-referencia/         protótipo inicial em Spring Boot + H2
                                      (não está em produção — mantido só como referência)
```

## Contato

- WhatsApp da loja: (11) 97354-7171
- Razão social: CDA 3D — CNPJ 67.025.802/0001-27
