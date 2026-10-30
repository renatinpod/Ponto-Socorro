ALTER TABLE Municipio
  ADD COLUMN Email VARCHAR(255) NULL;

CREATE TABLE recuperacao_senha_municipio (
  id INT AUTO_INCREMENT PRIMARY KEY,
  idMunicipio INT NOT NULL,
  Token_Hash CHAR(64) NOT NULL,
  Criado_Em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  Expira_Em DATETIME NOT NULL,
  Usado_Em DATETIME NULL,
  INDEX idx_token_municipio (Token_Hash),
  CONSTRAINT fk_recuperacao_municipio
    FOREIGN KEY (idMunicipio) REFERENCES Municipio(idMunicipio)
    ON DELETE CASCADE
);