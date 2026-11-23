
-- Migracao da estrutura de avaliacoes para auditoria
-- Executar somente em bancos que ainda nao receberam esta migracao.
-- O banco de producao do LINCE ja foi atualizado.

ALTER TABLE avaliacoes
    ADD COLUMN versao_protocolo CHAR(64) DEFAULT NULL,
    ADD COLUMN protocolo_snapshot LONGTEXT DEFAULT NULL,
    ADD COLUMN encaminhamento VARCHAR(30) DEFAULT NULL;

-- A chave estrangeira anterior precisa ser identificada
-- antes de aplicar esta parte da migracao.
-- A estrutura final esperada utiliza:
--
-- CONSTRAINT fk_avaliacao_protocolo_auditoria
-- FOREIGN KEY (protocolo_id)
-- REFERENCES protocolos_triagem (id)
-- ON UPDATE CASCADE;
