USE pontosocorro;

CREATE TABLE Municipio (
    idMunicipio INT AUTO_INCREMENT PRIMARY KEY,
    Codigo_IBGE CHAR(7) NOT NULL UNIQUE,
    Nome VARCHAR(60) NOT NULL,
    UF CHAR(2) NOT NULL,
    CEP_Principal CHAR(8) NOT NULL,
    Senha VARCHAR(255) NOT NULL
);

ALTER TABLE Estabelecimento_de_saude
    ADD COLUMN idMunicipio INT NULL,
    ADD CONSTRAINT fk_estabelecimento_municipio
        FOREIGN KEY (idMunicipio) REFERENCES Municipio(idMunicipio)
        ON DELETE RESTRICT ON UPDATE CASCADE;