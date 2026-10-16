-- CDA 3D -- schema do backend PHP (equivalente ao banco H2/JPA do backend Java).
-- Rodar uma vez no banco MySQL/MariaDB antes de usar a API.

CREATE TABLE IF NOT EXISTS categorias (
  id    VARCHAR(50)  NOT NULL PRIMARY KEY,
  nome  VARCHAR(100) NOT NULL,
  icon  VARCHAR(100) NOT NULL,
  foto  VARCHAR(255) NOT NULL,
  ordem INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS produtos (
  id                  VARCHAR(50)    NOT NULL PRIMARY KEY,
  slug                VARCHAR(150)   NOT NULL UNIQUE,
  nome                VARCHAR(200)   NOT NULL,
  categoria           VARCHAR(50)    NOT NULL,
  preco               DECIMAL(10,2)  NOT NULL,
  preco_comparativo   DECIMAL(10,2)  NULL,
  badge               VARCHAR(30)    NULL,
  destaque            TINYINT(1)     NOT NULL DEFAULT 0,
  tint                VARCHAR(100)   NOT NULL,
  icon                VARCHAR(100)   NOT NULL,
  descricao           TEXT           NOT NULL,
  criado_em           TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS produto_imagens (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  produto_id  VARCHAR(50)  NOT NULL,
  url         VARCHAR(500) NOT NULL,
  ordem       INT          NOT NULL DEFAULT 0,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
  INDEX idx_produto_imagens_produto (produto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS produto_cores (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  produto_id  VARCHAR(50)  NOT NULL,
  nome        VARCHAR(100) NOT NULL,
  hex         VARCHAR(150) NOT NULL,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
  INDEX idx_produto_cores_produto (produto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS produto_detalhes (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  produto_id  VARCHAR(50)  NOT NULL,
  label       VARCHAR(100) NOT NULL,
  valor       VARCHAR(500) NOT NULL,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
  INDEX idx_produto_detalhes_produto (produto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_usuarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(100) NOT NULL UNIQUE,
  senha_hash  VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Controle de tentativas de login por IP (equivalente ao LoginRateLimiter em memoria do Java;
-- aqui precisa ser em tabela porque cada request PHP e um processo novo, sem estado compartilhado).
-- inicio_janela_epoch e timestamp Unix (escrito e lido só pelo PHP, nunca via NOW() do MySQL) --
-- de propósito, pra não depender do fuso horário configurado no servidor de banco.
CREATE TABLE IF NOT EXISTS login_tentativas (
  ip                    VARCHAR(64) NOT NULL PRIMARY KEY,
  quantidade            INT         NOT NULL DEFAULT 1,
  inicio_janela_epoch   BIGINT      NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
