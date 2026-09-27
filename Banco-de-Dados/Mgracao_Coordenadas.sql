-- Execute uma vez no banco já selecionado na conexão MySQL.
-- No Lince, o backend usa pontosocorro_banco; não importe no banco pontosocorro.
-- Para um banco novo, use Banco.sql em vez desta migração.

ALTER TABLE Estabelecimento_de_saude
    ADD COLUMN Latitude DECIMAL(10,7) NULL,
    ADD COLUMN Longitude DECIMAL(10,7) NULL;

-- Depois de conferir CNES, latitude e longitude para cada unidade, preencha assim:
-- UPDATE Estabelecimento_de_saude
-- SET Latitude = -21.0000000, Longitude = -42.0000000
-- WHERE CNES = '0000000';
-- Nunca execute o exemplo acima sem substituir os três valores.

SELECT CNES, Nome, Tipo, Latitude, Longitude
FROM Estabelecimento_de_saude
ORDER BY Tipo, Nome;
