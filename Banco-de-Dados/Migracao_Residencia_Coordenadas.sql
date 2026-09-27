-- Execute UMA vez no banco existente, depois do backup.
-- Confira antes com: SHOW COLUMNS FROM Endereco LIKE 'Latitude';
-- Se as colunas já existirem, não execute novamente.
ALTER TABLE Endereco
    ADD COLUMN Latitude DECIMAL(10,7) NULL,
    ADD COLUMN Longitude DECIMAL(10,7) NULL;
