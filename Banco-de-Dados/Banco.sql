USE pontosocorro;

CREATE TABLE Endereco (
    idEndereco INT AUTO_INCREMENT PRIMARY KEY,
    Rua VARCHAR(100) NOT NULL,
    Numero VARCHAR(10) NOT NULL,
    Bairro VARCHAR(60) NOT NULL,
    CEP CHAR(8) NOT NULL,
    Municipio VARCHAR(60) NOT NULL,
    Complemento VARCHAR(100),
    Latitude DECIMAL(10,7) NULL,
    Longitude DECIMAL(10,7) NULL
);


CREATE TABLE Usuario (
    Carteira_do_SUS VARCHAR(15) PRIMARY KEY,
    CPF VARCHAR(11) NOT NULL UNIQUE,
    Nome VARCHAR(100) NOT NULL,
    Email VARCHAR(255) NULL UNIQUE,
    Senha VARCHAR(255) NOT NULL,
    Sintoma VARCHAR(150),

    Aceite_Termos_Em DATETIME NULL,
    Versao_Termos VARCHAR(20) NULL,
    Versao_Privacidade VARCHAR(20) NULL,

    idEndereco INT NOT NULL UNIQUE,

    CONSTRAINT fk_usuario_endereco
    FOREIGN KEY (idEndereco) REFERENCES Endereco(idEndereco)
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE Municipio (
    idMunicipio INT AUTO_INCREMENT PRIMARY KEY,
    Codigo_IBGE CHAR(7) NOT NULL UNIQUE,
    Nome VARCHAR(60) NOT NULL,
    UF CHAR(2) NOT NULL,
    CEP_Principal CHAR(8) NOT NULL,
    Email VARCHAR(255) NULL,
    Senha VARCHAR(255) NOT NULL
);



CREATE TABLE recuperacao_senha (
    id INT AUTO_INCREMENT PRIMARY KEY,
    Carteira_do_SUS VARCHAR(15) NOT NULL,
    Token_Hash CHAR(64) NOT NULL,
    Criado_Em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Expira_Em DATETIME NOT NULL,
    Usado_Em DATETIME NULL,

    INDEX idx_token (Token_Hash),
    INDEX idx_usuario (Carteira_do_SUS),

    CONSTRAINT fk_recuperacao_usuario
        FOREIGN KEY (Carteira_do_SUS)
        REFERENCES Usuario(Carteira_do_SUS)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE recuperacao_senha_municipio (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idMunicipio INT NOT NULL,
    Token_Hash CHAR(64) NOT NULL,
    Criado_Em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Expira_Em DATETIME NOT NULL,
    Usado_Em DATETIME NULL,
    INDEX idx_token_municipio (Token_Hash),
    CONSTRAINT fk_recuperacao_municipio
        FOREIGN KEY (idMunicipio) REFERENCES Municipio(idMunicipio)
        ON DELETE CASCADE
);


CREATE TABLE Estabelecimento_de_saude (
    CNES CHAR(7) PRIMARY KEY,
    Tipo VARCHAR(30) NOT NULL,
    Nome VARCHAR(100) NOT NULL,
    Horario_de_atendimento VARCHAR(100),
    Telefone VARCHAR(15),
	Latitude DECIMAL(10,7) NULL,
    Longitude DECIMAL(10,7) NULL,
    idEndereco INT NOT NULL UNIQUE,
    idMunicipio INT NULL,
    CONSTRAINT fk_estabelecimento_municipio
        FOREIGN KEY (idMunicipio) REFERENCES Municipio(idMunicipio)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_estabelecimento_endereco
	FOREIGN KEY (idEndereco) REFERENCES Endereco(idEndereco)
	ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE servicos (
    idServico INT AUTO_INCREMENT PRIMARY KEY,
    nome_servico VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE equipamentos (
    idEquipamento INT AUTO_INCREMENT PRIMARY KEY,
    nome_equipmento VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE usuario_estabelecimento ( 
    id INT AUTO_INCREMENT PRIMARY KEY,
    Usuario_Carteira_do_SUS VARCHAR(15) NOT NULL,
    Estabelecimento_de_saude_CNES CHAR(7) NOT NULL,
    distancia FLOAT,
    CONSTRAINT fk_usuario_estab_usuario
	FOREIGN KEY (Usuario_Carteira_do_SUS) REFERENCES Usuario(Carteira_do_SUS)
	ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_usuario_estab_estabelecimento
	FOREIGN KEY (Estabelecimento_de_saude_CNES) REFERENCES Estabelecimento_de_saude(CNES)
	ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE estabelecimento_servicos (
    Estabelecimento_de_saude_CNES CHAR(7) NOT NULL,
    idServico INT NOT NULL,
    PRIMARY KEY (Estabelecimento_de_saude_CNES, idServico),
    CONSTRAINT fk_estab_servicos_estabelecimento
	FOREIGN KEY (Estabelecimento_de_saude_CNES) REFERENCES Estabelecimento_de_saude(CNES)
	ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_estab_servicos_servico
	FOREIGN KEY (idServico) REFERENCES servicos(idServico)
	ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE estabelecimento_equipamentos (
    Estabelecimento_de_saude_CNES CHAR(7) NOT NULL,
    idEquipamento INT NOT NULL,
    PRIMARY KEY (Estabelecimento_de_saude_CNES, idEquipamento),
    CONSTRAINT fk_estab_equip_estabelecimento
	FOREIGN KEY (Estabelecimento_de_saude_CNES) REFERENCES Estabelecimento_de_saude(CNES)
	ON DELETE CASCADE ON UPDATE CASCADE,    
    CONSTRAINT fk_estab_equip_equipamento
	FOREIGN KEY (idEquipamento) REFERENCES equipamentos(idEquipamento)
	ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE protocolos_triagem (
    id VARCHAR(50) PRIMARY KEY,
    titulo VARCHAR(100) NOT NULL,
    palavras_chave TEXT,
    conteudo LONGTEXT NOT NULL
);


CREATE TABLE avaliacoes (
    idAvaliacao INT AUTO_INCREMENT PRIMARY KEY,
    Usuario_Carteira_do_SUS VARCHAR(15) NULL,
    protocolo_id VARCHAR(50) NOT NULL,
    resultado_cor ENUM('vermelho', 'laranja', 'amarelo', 'verde', 'azul') NOT NULL,
    data_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    versao_protocolo CHAR(64) DEFAULT NULL,
    protocolo_snapshot LONGTEXT DEFAULT NULL,
    encaminhamento VARCHAR(30) DEFAULT NULL,
    token_recomendacao_hash CHAR(64) DEFAULT NULL,

    CONSTRAINT fk_avaliacao_usuario
        FOREIGN KEY (Usuario_Carteira_do_SUS)
        REFERENCES Usuario(Carteira_do_SUS)
        ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT fk_avaliacao_protocolo_auditoria
        FOREIGN KEY (protocolo_id)
        REFERENCES protocolos_triagem(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE avaliacao_respostas (
    idResposta INT AUTO_INCREMENT PRIMARY KEY,
    idAvaliacao INT NOT NULL,
    pergunta_id VARCHAR(50) NOT NULL,
    resposta ENUM('sim', 'nao') NOT NULL,
    ordem INT NOT NULL,

    CONSTRAINT fk_resposta_avaliacao
        FOREIGN KEY (idAvaliacao)
        REFERENCES avaliacoes(idAvaliacao)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE avaliacao_recomendacoes (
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
        ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT uq_avaliacao_recomendacao
        UNIQUE (
            idAvaliacao,
            unidade_cnes,
            criterio_recomendacao
        )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


INSERT INTO servicos (nome_servico) VALUES 
('Atendimento Urologia'),
('Atendimento Psicossocial Saúde Mental'),
('Cirurgia Reparadora'),
('Diagnóstico Anatomia Patológica/Citopatologia'),
('Diagnóstico por Imagem'),
('Diagnóstico Métodos Gráficos Dinâmicos'),
('Farmácia Hospitalar'),
('Fisioterapia'),
('Hemoterapia'),
('Doença Renal Crônica'),
('Oftalmologia'),
('Urgência/Emergência'),
('Endoscopia'),
('Diagnóstico Laboratório Clínico'),
('Transplante'),
('Cirurgia Vascular'),
('Leito Cirúrgico'),
('Leito Clínico'),
('Leito Complementar'),
('Leito Obstetrico'),
('Leito Pediátrico'),
('Leito Diálise');

INSERT INTO equipamentos (nome_equipmento) VALUES 
('Equipamento Odontológico Clínicas Básicas'),
('Sala de Enfermagem'),
('Sala de Nebulização'),
('Sala de Curativo'),
('Sala de Imunização'),
('Eletrocardiógrafo'),
('Diagnóstico por Imagem (Aparelhos)'),
('Infraestrutura Geral'),
('Métodos Ópticos'),
('Métodos Gráficos'),
('Manutenção da Vida');

-- PROTOCOLOS DE TRIAGEM 

INSERT INTO protocolos_triagem (id, titulo, palavras_chave, conteudo) VALUES

('agressao', 'Agressão', 'briga, violência, espancamento, trauma, apanhei', '{"id":"agressao","titulo":"Agressão","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Mecanismo de trauma significativo","Dispneia aguda","Hemorragia maior incontrolável","Alteração súbita da consciência","Déficit neurológico agudo","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Hemorragia menor incontrolável","História de inconsciência","Déficit neurológico novo","Distúrbio de coagulação","História discordante","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Edema","Deformidade","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('alergia', 'Alergia', 'reação alérgica, coceira, urticária, inchaço, alergico', '{"id":"alergia","titulo":"Alergia","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Estridor","Choque","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Edema facial","Edema de língua","História alérgica importante","Frases entrecortadas","Pulso anormal","Alteração súbita da consciência","Sat O2 muito baixa","Dor ou coceira intensas"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sat O2 baixa","Erupção ou vesículas disseminadas","Dor ou coceira moderadas"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Inflamação local","Dor ou coceira leves recentes","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('alteracao-comportamento', 'Alteração do Comportamento', 'confusão mental, agitação, comportamento estranho, desorientação', '{"id":"alteracao-comportamento","titulo":"Alteração do Comportamento","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Hipoglicemia"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Déficit neurológico agudo","História de overdose ou envenenamento","Alto risco de agredir outros","Alto risco de autoagressão"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História de trauma cranioencefálico","História de inconsciência","Déficit neurológico novo","História psiquiátrica importante","Risco moderado de agredir outros","Risco moderado de autoagressão"],"seSim":{"resultado":"amarelo"},"seNao":{"resultado":"verde"}}]}'),

('asma', 'Asma', 'falta de ar, chiado no peito, bronquite, respiração difícil', '{"id":"asma","titulo":"Asma","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Frases entrecortadas","História respiratória significativa","Pulso anormal","Sat O2 muito baixa","Alteração súbita de consciência","PFE muito baixo"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sat O2 baixa","Sem melhora com sua medicação habitual","PFE baixo"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Chieira","Tosse produtiva","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('autoagressao', 'Autoagressão', 'automutilação, tentativa de suicídio, cortes, se machucou', '{"id":"autoagressao","titulo":"Autoagressão","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dispneia aguda","Hemorragia maior incontrolável","Alteração súbita da consciência","Mecanismo de trauma significativo","Alto risco de nova autoagressão","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Hemorragia menor incontrolável","Risco moderado de nova autoagressão","História psiquiátrica importante","História discordante","Distúrbio de coagulação","Agitação psicomotora","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":{"resultado":"verde"}}]}'),

('bebe-chorando', 'Bebê Chorando', 'choro do bebê, criança chorando, bebê inconsolável', '{"id":"bebe-chorando","titulo":"Bebê Chorando","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Não reativo"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Sinais de dor intensa","Resposta à voz ou à dor apenas","Prostração, hipotonia","Púrpura","Erupção cutânea fixa","Criança quente"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sinais de dor moderada","História de inconsciência","História discordante","Inconsolável pelos pais","Choro prolongado ou ininterrupto","Incapaz de se alimentar"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Sinais de dor leve recente","Febril","Comportamento atípico","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('cefaleia', 'Cefaleia', 'dor de cabeça, enxaqueca, dor na cabeça', '{"id":"cefaleia","titulo":"Cefaleia","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa","Convulsionando"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Início abrupto","Alteração súbita da consciência","Déficit neurológico agudo","Perda total da visão aguda","Sinais de meningismo","Erupção cutânea fixa","Púrpura","Criança quente","Adulto muito quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História de trauma cranioencefálico","História de inconsciência","Distúrbio de coagulação","História discordante","Redução recente da acuidade visual","Vômitos persistentes","Déficit neurológico novo","Couro cabeludo temporal dolorido","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Vômitos","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('convulsoes', 'Convulsões', 'ataque epiléptico, epilepsia, crise convulsiva', '{"id":"convulsoes","titulo":"Convulsões","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa","Convulsionando","Hipoglicemia"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Déficit neurológico agudo","Sinais de meningismo","História overdose ou envenenamento","Erupção cutânea fixa","Púrpura","Criança quente","Adulto muito quente"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História de trauma cranioencefálico","História discordante","Déficit neurológico novo","Adulto quente","História de convulsão"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Cefaleia","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('corpo-estranho', 'Corpo Estranho', 'engasgado, objeto na garganta, coisa presa, engoliu algo', '{"id":"corpo-estranho","titulo":"Corpo Estranho","perguntas":[{"id":"p1","criterios":["Obstrução vias aéreas","Estridor","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Hemorragia maior incontrolável","Mecanismo de trauma significativo","Alteração súbita da consciência","Trauma ocular penetrante","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História discordante","Hemorragia menor incontrolável","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Inflamação local","Infecção local","Olho vermelho","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('crianca-irritadica', 'Criança Irritadiça', 'bebê chorão, criança manhosa, irritação infantil, choro constante', '{"id":"crianca-irritadica","titulo":"Criança Irritadiça","perguntas":[{"id":"p1","criterios":["Obstrução vias aéreas","Respiração inadequada","Choque","Hipoglicemia","Não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Sinais de dor intensa","Resposta à voz ou à dor apenas","História de overdose ou envenenamento","Sinais de meningismo","Erupção cutânea fixa","Púrpura","Criança quente"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sinais de dor moderada","Não entretível","Não se alimenta","História discordante","Choro prolongado ou ininterrupto"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Sinais de dor leve recente","Febril","Comportamento atípico","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('crianca-mancando', 'Criança Mancando', 'criança manca, dor na perna, machucou o pé, dificuldade de andar', '{"id":"crianca-mancando","titulo":"Criança Mancando","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Sinais de dor intensa","Comprometimento vascular distal","Erupção cutânea fixa","Púrpura","Criança quente"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sinais de dor moderada","Dor ao movimento articular","História discordante","Distúrbio de coagulação","Articulação quente"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Sinais de dor leve recente","Febril","Deformidade","Inchaço","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('desmaio-adulto', 'Desmaio no Adulto', 'desmaiei, perdi a consciência, síncope, apaguei', '{"id":"desmaio-adulto","titulo":"Desmaio no Adulto","perguntas":[{"id":"p1","criterios":["Obstrução vias aéreas","Respiração inadequada","Choque","Hipoglicemia","Convulsionando"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dor precordial ou cardíaca","História de alergia importante","Dispneia aguda","Pulso anormal","Alteração súbita da consciência","Déficit neurológico agudo","Púrpura","Erupção cutânea fixa","Adulto muito quente","Hipotermia","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História de trauma cranioencefálico","História de inconsciência","História discordante","Déficit neurológico novo","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('diabetes', 'Diabetes', 'glicemia alta, glicemia baixa, açúcar no sangue, diabético', '{"id":"diabetes","titulo":"Diabetes","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa","Hipoglicemia"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Hiperglicemia com cetose","Criança quente","Adulto muito quente","Hipotermia","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Hiperglicemia","Adulto quente","Vômitos persistentes","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Vômitos","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('diarreia-vomitos', 'Diarréia e/ou Vômitos', 'diarreia, vomitando, enjoo, intoxicação alimentar', '{"id":"diarreia-vomitos","titulo":"Diarréia e/ou Vômitos","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Não reage aos pais","Evacuação de sangue vivo ou escurecido","Vômito de sangue","Prostração, hipotonia","Criança quente","Adulto muito quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Fezes pretas ou em groselha","História aguda de vômito de sangue","Sinais de desidratação","Vômitos persistentes","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Vômito","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dispneia-adulto', 'Dispneia em Adulto', 'falta de ar, dificuldade para respirar, sufocando', '{"id":"dispneia-adulto","titulo":"Dispneia em Adulto","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Estridor","Baba-se","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dor precordial ou cardíaca","Sat O2 muito baixa","Frases entrecortadas","Hemoptise","História respiratória significativa","Início agudo após trauma","Pulso anormal","Alteração súbita da consciência","Exaustão","Dor epigástrica","PFE muito baixo"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sat O2 baixa","História de hemoptise","Dor pleurítica","PFE baixo"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Chieira","Tosse produtiva","Trauma torácico","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dispneia-crianca', 'Dispneia em Criança', 'falta de ar na criança, criança sufocando, respiração difícil infantil', '{"id":"dispneia-crianca","titulo":"Dispneia em Criança","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Estridor","Baba-se","Choque","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Sat O2 muito baixa","Esforço respiratório aumentado","Frases entrecortadas","Hemoptise","História respiratória significativa","Início agudo pós-trauma","Resposta à voz ou à dor apenas","Exaustão","PFE muito baixo"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sat O2 baixa","História de hemoptise","História discordante","Dor pleurítica","PFE baixo"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Chieira","Tosse produtiva","Trauma torácico","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('doenca-mental', 'Doença Mental', 'transtorno psiquiátrico, crise psiquiátrica, surto', '{"id":"doenca-mental","titulo":"Doença Mental","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Hipoglicemia"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Alto risco de agredir outros","Alto risco de autoagressão"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História psiquiátrica importante","Risco moderado de agredir outros","Risco moderado de autoagressão","Agitação psicomotora","Comportamento conturbador"],"seSim":{"resultado":"amarelo"},"seNao":{"resultado":"verde"}}]}'),

('dst', 'Doença Sexualmente Transmissível', 'dst, ist, corrimento, doença venérea', '{"id":"dst","titulo":"Doença Sexualmente Transmissível","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração ineficaz","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Erupção cutânea fixa","Púrpura","Adulto muito quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Dor testicular","Erupção ou vesículas disseminadas","Imunossupressão conhecida","Dor ao movimento articular","Articulação quente","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Corrimento","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dor-abdominal-adulto', 'Dor Abdominal em Adulto', 'dor na barriga, dor abdominal, dor no estômago', '{"id":"dor-abdominal-adulto","titulo":"Dor Abdominal em Adulto","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dor irradiada para o dorso","Vômito de sangue","Evacuação de sangue vivo ou escurecido","Sangramento vaginal, > 20 semanas de gravidez","Adulto muito quente","Dor epigástrica","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Gravidez possível","Dor irradiada para ombro","Fezes pretas ou em groselha","História aguda de vômito de sangue","Vômitos persistentes","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Vômitos","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dor-abdominal-crianca', 'Dor Abdominal em Criança', 'dor na barriga da criança, dor abdominal infantil', '{"id":"dor-abdominal-crianca","titulo":"Dor Abdominal em Criança","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Sinais de dor intensa","Vômito de sangue","Evacuação sangue vivo ou escurecido","Criança quente","Púrpura","Erupção cutânea fixa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sinais de dor moderada","Inconsolável pelos pais","Massa abdominal visível","Fezes pretas ou em groselha","História aguda de vômito de sangue","Vômitos persistentes","História discordante"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Sinais de dor leve recente","Vômitos","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dor-cervical', 'Dor Cervical', 'dor no pescoço, torcicolo, dor cervical', '{"id":"dor-cervical","titulo":"Dor Cervical","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Sinais meningismo","Déficit neurológico agudo","Erupção cutânea fixa","Púrpura","Criança quente","Adulto muito quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Trauma direto no pescoço","Déficit neurológico novo","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dor-garganta', 'Dor de Garganta', 'garganta inflamada, dor ao engolir, amigdalite', '{"id":"dor-garganta","titulo":"Dor de Garganta","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Estridor","Baba-se","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Adulto muito quente","Criança quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História de viagem recente","Início súbito","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dor-lombar', 'Dor Lombar', 'dor nas costas, dor na coluna, lombalgia', '{"id":"dor-lombar","titulo":"Dor Lombar","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Déficit neurológico agudo","Mecanismo de trauma significativo","Criança quente","Adulto muito quente","Dor abdominal","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Déficit neurológico novo","Trauma direto no dorso","Incapaz de andar","Adulto quente","Cólicas","História discordante","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dor-testicular', 'Dor Testicular', 'dor no testículo, dor nos testículos, inchaço testicular', '{"id":"dor-testicular","titulo":"Dor Testicular","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Idade < 25 anos","Gangrena de escroto","Adulto muito quente","Criança quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Celulite de escroto","Cólicas","Vômitos persistentes","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Trauma de escroto","Vômitos","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('dor-toracica', 'Dor Torácica', 'dor no peito, dor torácica, aperto no peito', '{"id":"dor-toracica","titulo":"Dor Torácica","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dor precordial ou cardíaca","Dispneia aguda","Pulso anormal","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Dor pleurítica","Vômitos persistentes","História cardíaca importante","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Vômitos","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('embriaguez-aparente', 'Embriaguez Aparente', 'bêbado, embriagado, alcoolizado, porre', '{"id":"embriaguez-aparente","titulo":"Embriaguez Aparente","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa","Convulsionando","Hipoglicemia"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração da consciência não totalmente atribuível ao álcool","Déficit neurológico agudo","História inadequada","Hipotermia"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Alteração do nível da consciência totalmente atribuível ao álcool","Déficit neurológico novo","História de inconsciência","História discordante","História de trauma cranioencefálico"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Trauma recente","Dor leve recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('erupcao-cutanea', 'Erupção Cutânea', 'manchas na pele, alergia na pele, coceira no corpo, brotoeja', '{"id":"erupcao-cutanea","titulo":"Erupção Cutânea","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Estridor","Choque","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Edema facial","Edema de língua","Dispneia aguda","Alteração súbita da consciência","História alérgica importante","Erupção cutânea fixa","Púrpura","Adulto muito quente","Criança quente","Dor ou coceira intensas"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Erupção ou vesículas disseminadas","História discordante","Adulto quente","Dor ou coceira moderadas"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Dor ou coceira leves recentes","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('exposicao-agente-quimico', 'Exposição a Agente Químico', 'contato com produto químico, intoxicação química, queimadura química', '{"id":"exposicao-agente-quimico","titulo":"Exposição a Agente Químico","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Estridor","Respiração inadequada","Choque","Convulsionando","Lesão ocular química aguda"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Mortalidade alta","Edema facial","Edema de língua","Alteração súbita da consciência","Risco de contaminação persistente","Sat O2 muito baixa","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Mortalidade moderada","Erupção ou vesículas disseminadas","História discordante","Sat O2 baixa","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('feridas', 'Feridas', 'corte, machucado, ferimento, cortei-me', '{"id":"feridas","titulo":"Feridas","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Hemorragia maior incontrolável","Comprometimento vascular distal","Alteração súbita da consciência","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História discordante","Hemorragia menor incontrolável","Déficit neurológico novo","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Infecção local","Inflamação local","Evento recente","Dor leve recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('gravidez', 'Gravidez', 'grávida, gestante, gestação, contração', '{"id":"gravidez","titulo":"Gravidez","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque","Apresentação de partes fetais","Prolapso de cordão umbilical","Convulsionando"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Trabalho de parto","Alteração súbita da consciência","História de convulsão","Sangramento vaginal intenso","Sangramento vaginal, > 20 semanas gravidez","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Dor abdominal","Pressão arterial elevada","História de trauma","História discordante","Dor irradiada para ombro","Sangramento vaginal","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Dor leve recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('hemorragia-digestiva', 'Hemorragia Digestiva', 'sangue nas fezes, vômito com sangue, sangramento digestivo', '{"id":"hemorragia-digestiva","titulo":"Hemorragia Digestiva","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Vômito de sangue","Evacuação de sangue vivo ou escurecido","História de hemorragia digestiva importante","Alteração súbita da consciência","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Fezes pretas ou em groselha","História aguda de vômito de sangue","Distúrbio da coagulação","Vômitos persistentes","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Vômitos","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('infeccoes-locais-abcessos', 'Infecções Locais e Abcessos', 'abscesso, infecção na pele, caroço com pus, furúnculo', '{"id":"infeccoes-locais-abcessos","titulo":"Infecções Locais e Abcessos","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Comprometimento vascular distal","Enfisema subcutâneo","Criança quente","Adulto muito quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Dor ao movimento articular","Articulação quente","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Evento recente","Dor leve recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('mal-estar-adulto', 'Mal Estar em Adulto', 'mal estar, indisposição, passando mal, sentindo-se mal', '{"id":"mal-estar-adulto","titulo":"Mal Estar em Adulto","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Hipoglicemia","Convulsionando"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Hemoptise","Pulso anormal","Sinais de meningismo","Déficit neurológico agudo","Risco especial de infecção","Erupção cutânea fixa","Púrpura","Adulto muito quente","Hipotermia","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Início súbito","História de hemoptise","História de viagem recente","Déficit neurológico novo","Imunossupressão conhecida","Distúrbio de coagulação","Erupção ou vesículas disseminadas","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('mal-estar-crianca', 'Mal Estar em Criança', 'criança passando mal, criança indisposta, criança mal', '{"id":"mal-estar-crianca","titulo":"Mal Estar em Criança","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Hipoglicemia","Convulsionando","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Sinais de dor intensa","Resposta à dor ou à voz apenas","Não reage aos pais","Sinais de meningismo","Erupção cutânea fixa","Púrpura","Criança quente","Hipotermia"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sinais de dor moderada","História discordante","Sinais de desidratação","Sem urinar","Não se alimenta"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Sinais de dor leve recente","Febril","Comportamento atípico","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('mordeduras-picadas', 'Mordeduras e Picadas', 'picada de inseto, mordida de animal, picada de aranha, picada de cobra', '{"id":"mordeduras-picadas","titulo":"Mordeduras e Picadas","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Estridor","Respiração ineficaz","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Edema facial","Edema de língua","Frases entrecortadas","Hemorragia maior incontrolável","História alérgica importante","Envenenamento de alta mortalidade","Alteração súbita da consciência","Sat O2 muito baixa","Criança quente","Adulto muito quente","Dor ou coceira intensas"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sat O2 baixa","Hemorragia menor incontrolável","Erupção ou vesículas disseminadas","Envenenamento de moderada mortalidade","Adulto quente","Dor ou coceira moderadas"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Inflamação local","Infecção local","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('overdose-envenenamento', 'Overdose e Envenenamento', 'overdose, envenenamento, intoxicação, tomou veneno', '{"id":"overdose-envenenamento","titulo":"Overdose e Envenenamento","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa","Hipoglicemia","Convulsionando"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Pulso anormal","Mortalidade alta","Alteração súbita da consciência","Alto risco de nova autoagressão","Sat O2 muito baixa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Mortalidade moderada","Risco moderado de nova autoagressão","História psiquiátrica importante","História de inconsciência","Agitação psicomotora","História discordante","Sat O2 baixa"],"seSim":{"resultado":"amarelo"},"seNao":{"resultado":"verde"}}]}'),

('pais-preocupados', 'Pais Preocupados', 'pais preocupados, algo errado com meu filho, criança diferente', '{"id":"pais-preocupados","titulo":"Pais Preocupados","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Sinais de dor intensa","Resposta à dor ou à voz apenas","Não reage aos pais","História de overdose ou envenenamento","Erupção cutânea fixa","Púrpura","Prostração, hipotonia","Criança quente"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sinais de dor moderada","Choro prolongado ou ininterrupto","Inconsolável pelos pais","História discordante","Sinais de desidratação","Sem urinar","Não se alimenta"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Sinais de dor leve recente","Febril","Comportamento atípico","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('palpitacoes', 'Palpitações', 'coração acelerado, coração disparado, palpitação', '{"id":"palpitacoes","titulo":"Palpitações","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dor precordial ou cardíaca","Dispneia aguda","História de overdose ou envenenamento","Pulso anormal","Alteração súbita da consciência","Criança quente","Adulto muito quente"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Palpitação atual","História de inconsciência","História cardíaca importante","Adulto quente"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('problemas-dentarios', 'Problemas Dentários', 'dor de dente, dente quebrado, problema no dente', '{"id":"problemas-dentarios","titulo":"Problemas Dentários","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Hemorragia maior incontrolável","Criança quente","Adulto muito quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Hemorragia menor incontrolável","Avulsão dentária aguda","Distúrbio de coagulação","História discordante","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Edema facial","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('problemas-extremidades', 'Problemas em Extremidades', 'dor no braço, dor na mão, dor no pé, machucou o braço, machucou a perna', '{"id":"problemas-extremidades","titulo":"Problemas em Extremidades","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dispneia aguda","Pele crítica","Comprometimento vascular distal","Hemorragia maior incontrolável","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Dor pleurítica","Deformidade grosseira","Fratura exposta","Hemorragia menor incontrolável","Déficit neurológico novo","Distúrbio de coagulação","História discordante","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Deformidade","Edema","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('problemas-face', 'Problemas em Face', 'machucou o rosto, trauma facial, dor no rosto', '{"id":"problemas-face","titulo":"Problemas em Face","perguntas":[{"id":"p1","criterios":["Obstrução vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Hemorragia maior incontrolável","Criança quente","Adulto muito quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Deformidade grosseira","Distúrbio de coagulação","Redução recente da acuidade visual","Hemorragia menor incontrolável","História de inconsciência","Avulsão dentária aguda","História discordante","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Diplopia","Hematoma de orelha","Sensibilidade na face alterada","Inchaço na face","Olho vermelho","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('problemas-olhos', 'Problemas em Olhos', 'dor no olho, olho vermelho, problema na vista', '{"id":"problemas-olhos","titulo":"Problemas em Olhos","perguntas":[{"id":"p1","criterios":["Obstrução vias aéreas","Respiração inadequada","Choque","Lesão ocular química aguda"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Trauma ocular penetrante","Perda total da visão aguda","Adulto muito quente","Criança quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Redução recente da acuidade visual","História discordante","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Olho vermelho","Sensação de corpo estranho","Diplopia","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('problemas-ouvidos', 'Problemas em Ouvidos', 'dor de ouvido, ouvido entupido, problema no ouvido', '{"id":"problemas-ouvidos","titulo":"Problemas em Ouvidos","perguntas":[{"id":"p1","criterios":["Obstrução vias aéreas","Respiração inadequada","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Hemorragia maior incontrolável","Criança quente","Adulto muito quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Hemorragia menor incontrolável","História de trauma cranioencefálico","Vômitos persistentes","História discordante","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Febril","Perda recente da audição","Hematoma de orelha","Vertigem","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('problemas-urinarios', 'Problemas Urinários', 'dor para urinar, sangue na urina, dificuldade para urinar', '{"id":"problemas-urinarios","titulo":"Problemas Urinários","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Priapismo","Adulto muito quente","Criança quente","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Cólicas","Hematúria franca","Retenção urinária","Vômitos persistentes","Adulto quente","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Vômito","Disúria","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('quedas', 'Quedas', 'caí, machuquei ao cair, tombo, escorreguei', '{"id":"quedas","titulo":"Quedas","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Choque","Criança não reativa","Convulsionando","Hipoglicemia"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Mecanismo de trauma significativo","Pulso anormal","Hemorragia maior incontrolável","Déficit neurológico agudo","Alteração súbita da consciência","Hipotermia","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História de inconsciência","Distúrbio de coagulação","História discordante","Hemorragia menor incontrolável","Déficit neurológico novo","Deformidade grosseira","Fratura exposta","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Deformidade","Inchaço","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('queimaduras', 'Queimaduras', 'me queimei, queimadura, pele queimada', '{"id":"queimaduras","titulo":"Queimaduras","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Estridor","Choque","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Edema facial","Lesão por inalação","Dispneia aguda","Mecanismo de trauma significativo","Alteração súbita da consciência","Sat O2 muito baixa","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Sat O2 baixa","Inalação de fumaça","História discordante","Queimadura elétrica","Queimadura química","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Inflamação local","Infecção local","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('sangramento-vaginal', 'Sangramento Vaginal', 'sangramento vaginal, sangrando, hemorragia vaginal', '{"id":"sangramento-vaginal","titulo":"Sangramento Vaginal","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Alteração súbita da consciência","Sangramento vaginal, > 20 semanas de gravidez","Sangramento vaginal intenso","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Dor abdominal","Dor irradiada para ombro","Trauma vaginal","Distúrbio de coagulação","História discordante","Gravidez possível","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('trauma-cranioencefalico', 'Trauma Cranioencefálico', 'bati a cabeça, pancada na cabeça, trauma na cabeça', '{"id":"trauma-cranioencefalico","titulo":"Trauma Cranioencefálico","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque","Criança não reativa","Convulsionando","Hipoglicemia"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Mecanismo de trauma significativo","Hemorragia maior incontrolável","Alteração súbita da consciência","Déficit neurológico agudo","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["História de inconsciência","Distúrbio de coagulação","História discordante","Hemorragia menor incontrolável","Vômitos persistentes","Déficit neurológico novo","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Hematoma de couro cabeludo","Vômito","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}'),

('trauma-maior', 'Trauma Maior', 'trauma grave, acidente grave, politraumatismo', '{"id":"trauma-maior","titulo":"Trauma Maior","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque","Criança não reativa"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dispneia aguda","Hemorragia maior incontrolável","Alteração súbita da consciência","Déficit neurológico agudo","Mecanismo do trauma significativo","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Hemorragia menor incontrolável","História de inconsciência","Comorbidade importante","Distúrbio de coagulação","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":{"acao":"usar_outro_fluxograma"}}]}'),

('trauma-toracoabdominal', 'Trauma Toracoabdominal', 'trauma no peito, trauma na barriga, machucou o tórax', '{"id":"trauma-toracoabdominal","titulo":"Trauma Toracoabdominal","perguntas":[{"id":"p1","criterios":["Obstrução de vias aéreas","Respiração inadequada","Hemorragia exanguinante","Choque"],"seSim":{"resultado":"vermelho"},"seNao":"p2"},{"id":"p2","criterios":["Dispneia aguda","Hemorragia maior incontrolável","Mecanismo de trauma significativo","Evisceração","Dor intensa"],"seSim":{"resultado":"laranja"},"seNao":"p3"},{"id":"p3","criterios":["Dor pleurítica","Hemorragia menor incontrolável","Distúrbio de coagulação","História discordante","Dor moderada"],"seSim":{"resultado":"amarelo"},"seNao":"p4"},{"id":"p4","criterios":["Inflamação local","Infecção local","Dor leve recente","Evento recente"],"seSim":{"resultado":"verde"},"seNao":{"resultado":"azul"}}]}');
