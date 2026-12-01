# Ponto Socorro: Sistema de orientação e localização de unidades de saúde

**Desenvolvedores:**
- Renato Pimentel Ladeira Gomes
- Guilherme Souza Rodrigues
- Yasmin Aparecida de Paiva Valentim

**Orientador:** Luis Augusto Mattos Mendes  
**Coorientadora:** Gabriella Castro Barbosa Costa  
**Data da Apresentação Final:** 16/11/2026

---

## 1. Estrutura de pastas do repositório

```
Ponto-Socorro/
├── README.md
├── texto-final/
│   ├── texto-final.docx
│   └── texto-final.pdf
├── FIGURAS/
│   ├── figura-01.png
│   └── ...
├── sistema/
│   ├── Banco-de-Dados/
│   ├── PontoSocorro-Backend/
│   └── PontoSocorro-App/
├── video/
│   └── link-youtube.md
└── documentos/
    ├── termo-transferencia-direitos.pdf
    ├── termo-autorizacao-uso-imagem.pdf
    └── termo-autorizacao-entrega-versao-final.pdf
```

## 2. Definição e explicação de cada pasta

| Pasta | O que é | Conteúdo |
|---|---|---|
| `README.md` | Arquivo de instruções | Cabeçalho do trabalho, estrutura de pastas e instruções de instalação |
| `texto-final/` | Versão final do trabalho, com as correções aceitas pelo orientador e pela coorientadora | Texto em DOCX e em PDF |
| `FIGURAS/` | Imagens do texto em alta definição | Uma imagem por figura, nomeada conforme a numeração no texto (`figura-03.png` é a Figura 3) |
| `sistema/` | Código-fonte completo do Ponto Socorro | As três subpastas abaixo |
| `sistema/Banco-de-Dados/` | Scripts SQL do MariaDB | `Banco.sql` (estrutura das tabelas), `Unidades.sql` (unidades de saúde de Leopoldina), `palavrasChave.sql`, `Coordenadas_unidades.sql` e as migrações |
| `sistema/PontoSocorro-Backend/` | API em Node.js/Express | `server.js`, `scripts/`, `src/` (controllers, routes, middlewares, services e config) e `.env.example` |
| `sistema/PontoSocorro-App/` | Aplicativo em React Native/Expo, usado no celular e na web | Telas em `app/` (incluindo o painel do município em `app/municipio/`) e componentes, contexts e utils em `src/` |
| `video/` | Vídeo de divulgação | Arquivo com o link do vídeo no YouTube |
| `documentos/` | Termos assinados e digitalizados | Os três termos exigidos pelo item XIV |

**Executável e instalador:** não se aplicam. O sistema roda como aplicação web, publicada em pontosocorro.linceonline.com.br, e como app Expo.
