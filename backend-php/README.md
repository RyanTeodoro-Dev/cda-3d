# CDA 3D — Backend PHP

Reescrita do backend original (Spring Boot/Java, que continua em
`../backend-java-referencia` como referência) em PHP puro + MySQL, pra rodar
dentro da hospedagem
compartilhada da HostGator junto com o frontend Angular — sem precisar de
um segundo servidor.

Zero dependências externas (sem Composer): só PHP 8.1+ com as extensões
`pdo_mysql` e `curl` (ambas padrão em qualquer hospedagem PHP, incluindo a
HostGator).

## Estrutura

```
backend-php/
  public/            <- é essa pasta que vira o "document root" do subdomínio da API
    index.php        <- roteador único (front controller)
    .htaccess        <- redireciona tudo pro index.php + bloqueia acesso a .php em /uploads
    uploads/          <- fotos enviadas pelo admin (precisa ter permissão de escrita)
  src/               <- código da aplicação (não fica acessível pela web)
  database/
    schema.sql        <- cria as tabelas
    seed.php          <- popula categorias, 28 produtos e o admin (rodar 1 vez)
  config.example.php  <- modelo de configuração
  config.local.php    <- config real de DEV (fora do git)
```

## Configurar localmente (já feito nesta máquina via XAMPP)

1. Banco `cda3d` criado no MySQL local.
2. `php database/schema.sql` rodado pra criar as tabelas.
3. `config.local.php` criado com os dados de dev (fora do git).
4. `php database/seed.php` rodado pra popular o catálogo.
5. Servido localmente com `php -S localhost:8082 -t public public/index.php`.

## Subir pra produção (HostGator)

1. **Criar o subdomínio** `api.cda3d.com.br` no cPanel, apontando o
   document root pra uma pasta tipo `api_cda3d` (fora do `public_html` do
   site principal, pra não misturar).
2. **Subir os arquivos**: envia o conteúdo de `public/` pra dentro do
   document root desse subdomínio, e a pasta `src/` (e `database/`, só
   durante a configuração) **um nível acima**, fora da área pública — ou
   seja, a estrutura final no servidor deve espelhar a pasta
   `backend-php/` inteira, com `public/` sendo o document root do
   subdomínio.
3. **Criar o banco MySQL** pelo cPanel (MySQL Databases): cria o banco, um
   usuário, dá todas as permissões pro usuário nesse banco. Anota
   host/nome/usuário/senha.
4. **Rodar o schema**: usa o phpMyAdmin do cPanel pra importar
   `database/schema.sql` no banco criado.
5. **Configurar os segredos**: no cPanel, em "Variáveis de Ambiente do
   MultiPHP" (ou "Setup Node.js App" → não, isso é só pra Node — procura
   por "Environment Variables" ou similar no painel; se a HostGator não
   tiver essa opção pro seu plano, cria um `config.local.php` direto no
   servidor, fora do `public_html`, copiando `config.example.php` e
   preenchendo os valores reais — nesse caso NÃO precisa das env vars, o
   arquivo já resolve):

   ```
   DB_HOST=localhost
   DB_NAME=usuario_cda3d
   DB_USER=usuario_cda3d
   DB_PASS=<senha do banco>
   JWT_SECRET=<gere uma string longa e aleatória nova, diferente da de dev>
   ADMIN_USERNAME=cda3d-adm
   ADMIN_PASSWORD=<senha nova, forte>
   CORS_ALLOWED_ORIGINS=https://www.cda3d.com.br,https://cda3d.com.br
   APP_BASE_URL=https://api.cda3d.com.br
   MELHORENVIO_TOKEN=<o token do Melhor Envio>
   ```

6. **Rodar o seed**: acessa `https://api.cda3d.com.br/../database/seed.php`
   uma única vez (ou, melhor, via SSH se o plano tiver: `php database/seed.php`)
   pra popular categorias/produtos/admin. **Depois apaga ou bloqueia o
   acesso ao `database/seed.php`** (ele é idempotente e não faz nada se já
   tiver dado, mas não precisa deixar exposto).
7. **Permissão de escrita** na pasta `public/uploads/` (o admin precisa
   conseguir salvar fotos ali).
8. **Testar**: abre `https://api.cda3d.com.br/api/categorias` no navegador
   — se aparecer o JSON das 7 categorias, está no ar.
9. No frontend, confirma que `frontend/src/environments/environment.prod.ts`
   aponta pra `https://api.cda3d.com.br/api` e gera o build de novo.
10. **Recomendado**: no cPanel, em "MultiPHP INI Editor", desliga
    `display_errors` a nível de conta também (o `index.php` já desliga isso
    em código, mas um erro de sintaxe bem no início ainda passaria pela
    configuração do PHP antes do nosso código rodar).

## O que foi testado localmente (via XAMPP + Angular apontando pra cá)

- Listagem de categorias e produtos (formato idêntico ao backend Java).
- Produto por id (200) e inexistente (404).
- Login certo (200 + token), errado (401) e bloqueio por força bruta (429
  após 5 tentativas).
- CRUD completo de produto pelo painel admin de verdade (criar, editar,
  excluir), incluindo slug duplicado (409).
- Upload de imagem (extensão válida e inválida) e acesso à foto pela URL.
- Cálculo de frete real via Melhor Envio, incluindo a regra de frete
  grátis acima de R$350.
- CORS (preflight OPTIONS e origem permitida/negada).
- Fluxo completo pelo navegador: home, categorias, produto, carrinho,
  checkout com CEP + frete, painel admin (login, dashboard, criar/editar
  produto).
