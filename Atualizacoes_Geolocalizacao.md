# Geolocalização — atualização para o GitHub

Este pacote contém as alterações ao ZIP `Ponto-Socorro-main (1).zip` compartilhado
em 23/09/2026. Integra mapas, coordenadas das unidades, UBS mais próxima da
residência e do GPS e busca automática do endereço residencial com Geoapify.

## Banco de dados

- Banco novo: crie o esquema em `Banco-de-Dados/Banco.sql`. Nele, `Endereco` e
  `Estabelecimento_de_saude` já contêm Latitude e Longitude.
- Banco Lince já existente: **as duas migrações já foram executadas** nos passos
  registrados. Não execute outra vez; elas contêm `ALTER TABLE` e falham quando
  as colunas já existem. Para outro banco antigo, verifique as colunas antes
  de executar cada arquivo `Migracao_*.sql` uma vez e depois faça backup.
- `Coordenadas_Unidades.sql` associa as 15 unidades pelos respectivos CNES;
  execute somente se as coordenadas não constarem na base de destino.
- Os dados individuais de pacientes e o dump do banco não fazem parte deste
  pacote. Serviços cadastrados na tabela `servicos` só aparecem na UBS após
  existirem vínculos reais na tabela `estabelecimento_servicos`.

## Backend

Configure `PontoSocorro-Backend/.env` a partir de `.env.example` diretamente no
servidor; não coloque valores reais no GitHub. Em `PontoSocorro-Backend`, rode
`npm ci` e inicie/reinicie o serviço pelo método da equipe. A rota autenticada
`GET /api/usuario/perfil/coordenadas` consulta a residência e só salva um ponto
quando a geocodificação corresponde ao número informado. O perfil invalida as
coordenadas salvas após mudança do endereço. A chave Geoapify está apenas no
servidor, via `GEOAPIFY_KEY`.

`OSRM_URL` é opcional; sem ela não há rota calculada pelas ruas dentro do mapa.
O link para rota no Google Maps e a distância em linha reta seguem disponíveis.

## Aplicativo e site

Em `PontoSocorro-App`, execute `npm ci` após copiar os arquivos e configure
`EXPO_PUBLIC_API_URL` para o backend, se precisar alterar o domínio. Para web,
gere nova versão via `npx expo export --platform web` e publique o `dist` com
o procedimento habitual. O ZIP de código não deve conter `dist`.

## Conferência

- Confirme que `GET /api/estabelecimentos?tipo=ubs` retorna 14 unidades com
  coordenadas e que o hospital também tem coordenadas.
- Entre na conta de teste com endereço real consentido, confira rua, número,
  CEP e município; abra recomendações e verifique qual UBS aparece perto de
  casa. Este teste residencial específico ainda depende de validação pela
  equipe; o teste de chamada ao Geoapify com uma busca de cidade retornou 200.
- Mude o endereço no perfil e confirme que a recomendação é recalculada.
- A posição do celular requer permissão de localização e HTTPS. As distâncias
  exibidas são aproximadas, em linha reta, não tempo de deslocamento.
- A tela de detalhe da UBS exibe os serviços retornados pelo banco. Se a UBS
  não tiver vínculo de serviços, a seção não é exibida na versão publicada.

Antes de unir esta atualização ao trabalho do colega, compare os arquivos
que ele já alterou na mesma branch. Uma inclusão no GitHub **não atualiza
automaticamente** o site em produção.
