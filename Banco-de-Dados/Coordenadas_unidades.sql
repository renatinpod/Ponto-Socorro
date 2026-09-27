-- Execute depois de Unidades.sql e depois da migração, se o banco já existia.
-- Coordenadas transcritas da lista enviada pela equipe em 23/09/2026.
-- Confira cada ponto na entrada real da unidade antes de usar em campo.
-- Execute com pontosocorro_banco selecionado no Lince; este script não muda de banco.

START TRANSACTION;

UPDATE Estabelecimento_de_saude SET Latitude = -21.536085, Longitude = -42.650080 WHERE CNES = '2122537'; -- PSF I Quinta Residência
UPDATE Estabelecimento_de_saude SET Latitude = -21.523049, Longitude = -42.650160 WHERE CNES = '2122316'; -- PSF II Bandeirantes
UPDATE Estabelecimento_de_saude SET Latitude = -21.523030, Longitude = -42.632837 WHERE CNES = '2122529'; -- PSF III São Cristóvão
UPDATE Estabelecimento_de_saude SET Latitude = -21.520455, Longitude = -42.634066 WHERE CNES = '2122561'; -- PSF IV Bela Vista I
UPDATE Estabelecimento_de_saude SET Latitude = -21.524412, Longitude = -42.634999 WHERE CNES = '2205653'; -- PSF V Bela Vista II
UPDATE Estabelecimento_de_saude SET Latitude = -21.487093, Longitude = -42.786503 WHERE CNES = '2122359'; -- PSF VI Piacatuba - Tebas
UPDATE Estabelecimento_de_saude SET Latitude = -21.595433, Longitude = -42.488884 WHERE CNES = '2122553'; -- PSF VII Providência - Abaiba
UPDATE Estabelecimento_de_saude SET Latitude = -21.526735, Longitude = -42.644105 WHERE CNES = '2179083'; -- PSF VIII Rosário
UPDATE Estabelecimento_de_saude SET Latitude = -21.530326, Longitude = -42.650342 WHERE CNES = '3247384'; -- PSF IX Vale do Sol
UPDATE Estabelecimento_de_saude SET Latitude = -21.526822, Longitude = -42.621432 WHERE CNES = '3328279'; -- PSF X Três Cruzes
UPDATE Estabelecimento_de_saude SET Latitude = -21.450330, Longitude = -42.512500 WHERE CNES = '3616452'; -- PSF XI Ribeiro Junqueira
UPDATE Estabelecimento_de_saude SET Latitude = -21.537401, Longitude = -42.644534 WHERE CNES = '5985099'; -- PSF XII Alto da Ventania
UPDATE Estabelecimento_de_saude SET Latitude = -21.525379, Longitude = -42.638542 WHERE CNES = '6911331'; -- PSF XIII Pirineus
UPDATE Estabelecimento_de_saude SET Latitude = -21.525018, Longitude = -42.634972 WHERE CNES = '7098006'; -- PSF XIV Nova Leopoldina
UPDATE Estabelecimento_de_saude SET Latitude = -21.532943, Longitude = -42.640154 WHERE CNES = '2122650'; -- Casa de Caridade Leopoldinense

COMMIT;

SELECT CNES, Nome, Latitude, Longitude
FROM Estabelecimento_de_saude
WHERE Latitude IS NULL OR Longitude IS NULL
ORDER BY Nome;
