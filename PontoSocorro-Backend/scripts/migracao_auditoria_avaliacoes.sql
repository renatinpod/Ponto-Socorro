
-- Migracao de auditoria das avaliacoes
-- Aplicar apenas em bancos com a estrutura original.
-- NAO executar novamente no LINCE: ja foi aplicado.

ALTER TABLE avaliacoes
    ADD COLUMN versao_protocolo CHAR(64) DEFAULT NULL,
    ADD COLUMN protocolo_snapshot LONGTEXT DEFAULT NULL,
    ADD COLUMN encaminhamento VARCHAR(30) DEFAULT NULL;

ALTER TABLE avaliacoes
    DROP FOREIGN KEY fk_avaliacao_protocolo;

ALTER TABLE avaliacoes
    ADD CONSTRAINT fk_avaliacao_protocolo_auditoria
    FOREIGN KEY (protocolo_id)
    REFERENCES protocolos_triagem(id)
    ON UPDATE CASCADE;
