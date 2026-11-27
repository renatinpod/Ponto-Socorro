
-- Migracao complementar da auditoria do PontoSocorro.
-- Aplicar depois da migracao de auditoria anterior.

-- Permite avaliacoes anonimas.
ALTER TABLE avaliacoes
    MODIFY COLUMN Usuario_Carteira_do_SUS VARCHAR(15) NULL;

-- Permite vincular recomendacoes de maneira segura.
-- Armazena somente o hash do token.
ALTER TABLE avaliacoes
    ADD COLUMN token_recomendacao_hash CHAR(64) DEFAULT NULL;

-- Armazena as unidades recomendadas.
CREATE TABLE IF NOT EXISTS avaliacao_recomendacoes (
    idRecomendacao INT AUTO_INCREMENT PRIMARY KEY,

    idAvaliacao INT NOT NULL,

    unidade_cnes CHAR(7) NOT NULL,

    unidade_nome VARCHAR(100) NOT NULL,

    criterio_recomendacao ENUM(
        'localizacao_atual',
        'referencia_residencial',
        'encaminhamento_hospitalar'
    ) NOT NULL,

    data_hora DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_recomendacao_avaliacao
        FOREIGN KEY (idAvaliacao)
        REFERENCES avaliacoes(idAvaliacao)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT uq_avaliacao_recomendacao
        UNIQUE (
            idAvaliacao,
            unidade_cnes,
            criterio_recomendacao
        )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
