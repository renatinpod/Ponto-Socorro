USE pontosocorro;

INSERT IGNORE INTO equipamentos (nome_equipmento) VALUES ('Clínicas Básicas');

-- PSF I Quinta Residência (CNES 2122537)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Antônio Fernandes Valentim', 'S/N', 'Redentor', '36707116', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2122537', 'Unidade Básica de Saúde', 'PSF I Quinta Residência', 'Segunda a sexta, 07:00 às 16:00', '(32) 3694-4270', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122537', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122537', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';

-- PSF II Bandeirantes (CNES 2122316)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Rafael Gorrado', 'S/N', 'Bandeirantes', '36705168', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2122316', 'Unidade Básica de Saúde', 'PSF II Bandeirantes', 'Segunda a sexta, 07:00 às 16:00', '(32)3441-8014', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122316', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122316', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122316', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122316', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Nebulização';

-- PSF III São Cristóvão (CNES 2122529)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Nilo Colono dos Santos', '144', 'São Cristóvão', '36702074', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2122529', 'Unidade Básica de Saúde', 'PSF III São Cristóvão', 'Segunda a sexta, 07:00 às 16:00', '(32) 3441-1411', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122529', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122529', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122529', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122529', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Nebulização';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122529', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';

-- PSF IV Bela Vista I (CNES 2122561)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('João Teixeira Moura Guimarães', 'S/N', 'Bela Vista', '36703027', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2122561', 'Unidade Básica de Saúde', 'PSF IV Bela Vista I', 'Segunda a sexta, 07:00 às 16:00', '(32)3441-0033', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122561', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122561', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122561', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122561', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Nebulização';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122561', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';

-- PSF V Bela Vista II (CNES 2205653)
-- CORRIGIDO: CNES/Datasus lista 'Sala de Imunização' para esta unidade, não 'Sala de Enfermagem'
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Av. dos Expedicionários', 'S/N', 'Bela Vista', '36703000', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2205653', 'Unidade Básica de Saúde', 'PSF V Bela Vista II', 'Segunda a sexta, 07:00 às 16:00', '(32)3694-4250', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2205653', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2205653', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2205653', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Imunização';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2205653', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Nebulização';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2205653', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2205653', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Eletrocardiógrafo';

-- PSF VI Piacatuba - Tebas (CNES 2122359)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Justiniano Fonseca', '72', 'Piacatuba', '36708800', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2122359', 'Unidade Básica de Saúde', 'PSF VI Piacatuba - Tebas', 'Segunda a sexta, 07:00 às 16:00', '(32)3447-2164', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122359', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122359', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';

-- PSF VII Providência - Abaiba (CNES 2122553)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Praça Principal', 'S/N', 'Dis. Abaíba', '36700088', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2122553', 'Unidade Básica de Saúde', 'PSF VII Providência - Abaiba', 'Segunda a sexta, 07:00 às 16:00', '(32)3694-4200', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122553', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122553', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122553', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Imunização';

-- PSF VIII Rosário (CNES 2179083)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Praça do Rosário', 'S/N', 'Rosário', '36704108', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2179083', 'Unidade Básica de Saúde', 'PSF VIII Rosário', 'Segunda a sexta, 07:00 às 16:00', '(32) 3449-7457', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2179083', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2179083', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2179083', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Imunização';

-- PSF IX Vale do Sol (CNES 3247384)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Sebastião Ferreira Lacerda', '20', 'Eldorado', '36707020', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('3247384', 'Unidade Básica de Saúde', 'PSF IX Vale do Sol', 'Segunda a sexta, 07:00 às 16:00', '(32)3694-4299', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3247384', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3247384', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3247384', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3247384', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';

-- PSF X Três Cruzes (CNES 3328279)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Omar Resende Peres', '55', 'Três Cruzes', '36702026', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('3328279', 'Unidade Básica de Saúde', 'PSF X Três Cruzes', 'Segunda a sexta, 07:00 às 16:00', '(32)3441-9886', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3328279', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3328279', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3328279', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3328279', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';

-- PSF XI Ribeiro Junqueira (CNES 3616452)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Aurélio Pimentel', '20', 'Dis. Ribeiro Junqueira', '36708975', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('3616452', 'Unidade Básica de Saúde', 'PSF XI Ribeiro Junqueira', 'Segunda a sexta, 07:00 às 16:00', '(32)3449-1411', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3616452', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3616452', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3616452', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3616452', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Nebulização';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '3616452', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';

-- PSF XII Alto da Ventania (CNES 5985099)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Av. Marechal Humberto de Alencar Castelo Branco', '1328', 'Alto da Ventania', '36707220', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('5985099', 'Unidade Básica de Saúde', 'PSF XII Alto da Ventania', 'Segunda a sexta, 07:00 às 16:00', '(32)3449-1412', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '5985099', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '5985099', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '5985099', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '5985099', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Nebulização';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '5985099', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '5985099', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Eletrocardiógrafo';

-- PSF XIII Pirineus (CNES 6911331)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Moacir Cunha', 'S/N', 'Pirineus', '36704161', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('6911331', 'Unidade Básica de Saúde', 'PSF XIII Pirineus', 'Segunda a sexta, 07:00 às 16:00', '(32)3694-4258', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '6911331', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Equipamento Odontológico Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '6911331', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '6911331', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '6911331', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Nebulização';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '6911331', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '6911331', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Eletrocardiógrafo';

-- PSF XIV Nova Leopoldina (CNES 7098006)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Av. dos Expedicionários', 'S/N', 'Bela Vista', '36703000', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('7098006', 'Unidade Básica de Saúde', 'PSF XIV Nova Leopoldina', 'Segunda a sexta, 07:00 às 16:00', '(32)3694-4250', LAST_INSERT_ID());
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '7098006', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Clínicas Básicas';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '7098006', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Enfermagem';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '7098006', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Nebulização';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '7098006', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Sala de Curativo';

-- Casa de Caridade Leopoldinense (CNES 2122650)
INSERT INTO Endereco (Rua, Numero, Bairro, CEP, Municipio) VALUES ('Padre Júlio', '138', 'Centro', '36700124', 'Leopoldina');
INSERT INTO Estabelecimento_de_saude (CNES, Tipo, Nome, Horario_de_atendimento, Telefone, idEndereco) VALUES ('2122650', 'Hospital', 'Casa de Caridade Leopoldinense', '24 horas (todos os dias)', '(32)3401-4625', LAST_INSERT_ID());

-- Serviços do hospital
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Atendimento Urologia';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Atendimento Psicossocial Saúde Mental';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Cirurgia Reparadora';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Diagnóstico Anatomia Patológica/Citopatologia';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Diagnóstico por Imagem';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Diagnóstico Métodos Gráficos Dinâmicos';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Farmácia Hospitalar';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Fisioterapia';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Hemoterapia';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Doença Renal Crônica';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Oftalmologia';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Urgência/Emergência';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Endoscopia';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Diagnóstico Laboratório Clínico';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Transplante';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Cirurgia Vascular';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Leito Cirúrgico';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Leito Clínico';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Leito Complementar';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Leito Obstetrico';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Leito Pediátrico';
INSERT INTO estabelecimento_servicos (Estabelecimento_de_saude_CNES, idServico) SELECT '2122650', idServico FROM servicos WHERE nome_servico = 'Leito Diálise';

-- Equipamentos do hospital
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122650', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Diagnóstico por Imagem (Aparelhos)';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122650', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Infraestrutura Geral';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122650', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Métodos Ópticos';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122650', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Métodos Gráficos';
INSERT INTO estabelecimento_equipamentos (Estabelecimento_de_saude_CNES, idEquipamento) SELECT '2122650', idEquipamento FROM equipamentos WHERE nome_equipmento = 'Manutenção da Vida';