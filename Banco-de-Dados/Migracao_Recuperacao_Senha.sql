ALTER TABLE Usuario
  ADD COLUMN Email VARCHAR(255) NULL,
  ADD UNIQUE KEY uq_usuario_email (Email);

CREATE TABLE recuperacao_senha (
  id INT AUTO_INCREMENT PRIMARY KEY,
  Carteira_do_SUS VARCHAR(15) NOT NULL,
  Token_Hash CHAR(64) NOT NULL,
  Criado_Em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Expira_Em DATETIME NOT NULL,
  Usado_Em DATETIME NULL,
  INDEX idx_token (Token_Hash),
  INDEX idx_usuario (Carteira_do_SUS)
);