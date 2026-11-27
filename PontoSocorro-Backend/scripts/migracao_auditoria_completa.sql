
-- Migracao complementar da auditoria do PontoSocorro
-- Aplicar depois da migracao de auditoria anterior.

-- Permite registrar avaliacoes de usuarios anonimos.
ALTER TABLE avaliacoes
    MODIFY COLUMN Usuario_Carteira_do_SUS VARCHAR(15) NULL;

-- Armazena as unidades recomendadas em cada avaliacao.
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
