-- =========================================================
-- Banco de dados: Sistema de Agricultura Automatizada
-- =========================================================
CREATE DATABASE IF NOT EXISTS agricultura_automatizada
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE agricultura_automatizada;

-- ---------------------------------------------------------
-- Tabela: carrinhos
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS carrinhos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao VARCHAR(255) DEFAULT NULL,
  status ENUM('ativo', 'inativo', 'manutencao') NOT NULL DEFAULT 'ativo',
  estado_bomba ENUM('ligada', 'desligada') NOT NULL DEFAULT 'desligada',
  estado_dispenser ENUM('aberto', 'fechado') NOT NULL DEFAULT 'fechado',
  umidade_minima DECIMAL(5,2) NOT NULL DEFAULT 30.00,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Tabela: configuracoes (parâmetros por carrinho)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS configuracoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrinho_id INT NOT NULL,
  chave VARCHAR(100) NOT NULL,
  valor VARCHAR(255) NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_config_carrinho FOREIGN KEY (carrinho_id) REFERENCES carrinhos(id) ON DELETE CASCADE,
  UNIQUE KEY uq_carrinho_chave (carrinho_id, chave)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Tabela: leituras_umidade
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS leituras_umidade (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrinho_id INT NOT NULL,
  umidade DECIMAL(5,2) NOT NULL,
  abaixo_do_limite TINYINT(1) NOT NULL DEFAULT 0,
  registrado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_umidade_carrinho FOREIGN KEY (carrinho_id) REFERENCES carrinhos(id) ON DELETE CASCADE,
  INDEX idx_umidade_carrinho_data (carrinho_id, registrado_em)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Tabela: irrigacoes
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS irrigacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrinho_id INT NOT NULL,
  origem ENUM('automatica', 'manual') NOT NULL DEFAULT 'automatica',
  umidade_no_inicio DECIMAL(5,2) DEFAULT NULL,
  iniciado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finalizado_em DATETIME DEFAULT NULL,
  duracao_segundos INT DEFAULT NULL,
  status ENUM('em_andamento', 'concluida', 'cancelada') NOT NULL DEFAULT 'em_andamento',
  CONSTRAINT fk_irrigacao_carrinho FOREIGN KEY (carrinho_id) REFERENCES carrinhos(id) ON DELETE CASCADE,
  INDEX idx_irrigacao_carrinho_status (carrinho_id, status)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Tabela: acionamentos_dispenser
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS acionamentos_dispenser (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrinho_id INT NOT NULL,
  substancia VARCHAR(100) NOT NULL DEFAULT 'fertilizante',
  quantidade DECIMAL(8,2) DEFAULT NULL,
  duracao_segundos INT DEFAULT NULL,
  origem ENUM('automatica', 'manual') NOT NULL DEFAULT 'manual',
  acionado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_dispenser_carrinho FOREIGN KEY (carrinho_id) REFERENCES carrinhos(id) ON DELETE CASCADE,
  INDEX idx_dispenser_carrinho_data (carrinho_id, acionado_em)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Tabela: localizacoes (histórico de GPS)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS localizacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrinho_id INT NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  registrado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_localizacao_carrinho FOREIGN KEY (carrinho_id) REFERENCES carrinhos(id) ON DELETE CASCADE,
  INDEX idx_localizacao_carrinho_data (carrinho_id, registrado_em)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Tabela: leituras_cor
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS leituras_cor (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrinho_id INT NOT NULL,
  cor VARCHAR(50) NOT NULL,
  valor_bruto VARCHAR(100) DEFAULT NULL,
  registrado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cor_carrinho FOREIGN KEY (carrinho_id) REFERENCES carrinhos(id) ON DELETE CASCADE,
  INDEX idx_cor_carrinho_data (carrinho_id, registrado_em)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Tabela: energia (placa solar / bateria)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS energia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrinho_id INT NOT NULL,
  tensao DECIMAL(6,2) DEFAULT NULL,
  corrente DECIMAL(6,2) DEFAULT NULL,
  potencia DECIMAL(8,2) DEFAULT NULL,
  nivel_bateria DECIMAL(5,2) DEFAULT NULL,
  registrado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_energia_carrinho FOREIGN KEY (carrinho_id) REFERENCES carrinhos(id) ON DELETE CASCADE,
  INDEX idx_energia_carrinho_data (carrinho_id, registrado_em)
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- Tabela: logs (eventos do sistema)
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrinho_id INT DEFAULT NULL,
  tipo VARCHAR(50) NOT NULL,
  mensagem VARCHAR(500) NOT NULL,
  nivel ENUM('info', 'alerta', 'erro') NOT NULL DEFAULT 'info',
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_log_carrinho FOREIGN KEY (carrinho_id) REFERENCES carrinhos(id) ON DELETE CASCADE,
  INDEX idx_log_carrinho_data (carrinho_id, criado_em),
  INDEX idx_log_nivel (nivel)
) ENGINE=InnoDB;

-- =========================================================
-- Dados iniciais para testes
-- =========================================================
INSERT INTO carrinhos (nome, descricao, status, umidade_minima)
VALUES ('Carrinho 01', 'Robô de monitoramento da horta principal', 'ativo', 30.00);

INSERT INTO configuracoes (carrinho_id, chave, valor)
VALUES (1, 'umidade_minima', '30.00'),
       (1, 'intervalo_leitura_segundos', '60');

INSERT INTO leituras_umidade (carrinho_id, umidade, abaixo_do_limite)
VALUES (1, 45.20, 0),
       (1, 28.50, 1);

INSERT INTO localizacoes (carrinho_id, latitude, longitude)
VALUES (1, -23.5505000, -46.6333000),
       (1, -23.5508000, -46.6330000);

INSERT INTO leituras_cor (carrinho_id, cor, valor_bruto)
VALUES (1, 'verde', 'RGB(60,140,60)');

INSERT INTO energia (carrinho_id, tensao, corrente, potencia, nivel_bateria)
VALUES (1, 12.60, 0.85, 10.71, 87.00);

INSERT INTO logs (carrinho_id, tipo, mensagem, nivel)
VALUES (1, 'sistema', 'Carrinho cadastrado e pronto para operação', 'info');
