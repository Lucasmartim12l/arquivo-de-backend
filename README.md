# Backend — Sistema de Agricultura Automatizada (Carrinho Robótico)

Backend em **Node.js + Express + MySQL** para um carrinho robótico de
monitoramento e cuidado autônomo de plantações. Recebe dados de sensores
(umidade, cor, GPS, energia), controla atuadores (bomba de água,
dispenser) e expõe uma API REST para um futuro dashboard/frontend.

## Arquitetura

```
routes → controllers → services → repositories → MySQL
                            └──→ hardwareService (mock/integração futura)
```

- **routes/** — define os endpoints e encaminha para os controllers.
- **controllers/** — valida a requisição HTTP e chama os services. Não
  contém lógica de negócio nem SQL.
- **services/** — regras de negócio e automação (ex.: decidir se deve
  irrigar, orquestrar dispenser, logs).
- **repositories/** — única camada que conversa com o MySQL (queries
  parametrizadas via `mysql2/promise`).
- **hardwareService** — camada de abstração para os comandos físicos
  (`ligarBomba`, `desligarBomba`, `abrirDispenser`, `fecharDispenser`,
  `obterLocalizacao`). Hoje é uma simulação (mock, só loga no console);
  no futuro pode ser substituída por MQTT/HTTP/serial para o
  Arduino/ESP32 real **sem alterar controllers/rotas**.
- **middlewares/errorMiddleware.js** — tratamento global de erros e 404.

## Requisitos

- Node.js 18+
- MySQL 8+ (ou compatível)

## Instalação

```bash
cd backend
npm install
cp .env.example .env
# edite o .env com as credenciais do seu MySQL
```

## Banco de dados

Crie o banco e as tabelas executando o script:

```bash
mysql -u root -p < database/schema.sql
```

O script cria o banco `agricultura_automatizada`, todas as tabelas
(`carrinhos`, `leituras_umidade`, `leituras_cor`, `localizacoes`,
`irrigacoes`, `acionamentos_dispenser`, `energia`, `configuracoes`,
`logs`), chaves primárias/estrangeiras, índices e insere um carrinho
de teste (id = 1) com alguns dados de exemplo.

## Executando

```bash
npm run dev   # com nodemon (reinício automático)
# ou
npm start
```

A API sobe em `http://localhost:3000` (ou na porta definida em `PORT`).

## Variáveis de ambiente (`.env`)

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=agricultura_automatizada
DB_PORT=3306
CORS_ORIGIN=http://localhost:5173
```

`CORS_ORIGIN` aceita uma ou mais origens separadas por vírgula. Use `*`
apenas em desenvolvimento; em produção, restrinja à(s) origem(ns) real(is)
do dashboard.

## Endpoints principais

Todas as respostas seguem o formato:

```json
{ "sucesso": true, "dados": { } }
```

ou, em caso de erro:

```json
{ "sucesso": false, "erro": "mensagem", "detalhes": null }
```

### Carrinhos

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/carrinhos` | Lista todos os carrinhos |
| GET | `/api/carrinhos/:id` | Busca um carrinho |
| GET | `/api/carrinhos/:id/status` | Status completo (umidade, GPS, energia, irrigação, dispenser) — usado pelo dashboard |
| POST | `/api/carrinhos` | Cadastra um carrinho |
| PUT | `/api/carrinhos/:id` | Atualiza dados do carrinho |
| PATCH | `/api/carrinhos/:id/status` | Ativa/desativa/coloca em manutenção |
| DELETE | `/api/carrinhos/:id` | Remove um carrinho |

**POST `/api/carrinhos`**
```json
{ "nome": "Carrinho 01", "descricao": "Horta principal", "umidadeMinima": 30 }
```

### Umidade

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/umidade` | Registra leitura e dispara automação de irrigação |
| GET | `/api/umidade/:carrinhoId` | Última leitura |
| GET | `/api/umidade/:carrinhoId/historico?limite=50` | Histórico |
| PUT | `/api/umidade/:carrinhoId/limite` | Define o limite mínimo de umidade |

**POST `/api/umidade`**
```json
{ "carrinhoId": 1, "umidade": 35.5 }
```
Resposta (quando abaixo do limite, a irrigação é iniciada automaticamente):
```json
{
  "sucesso": true,
  "dados": {
    "leitura": { "id": 3, "carrinho_id": 1, "umidade": "28.00", "abaixo_do_limite": 1 },
    "irrigacaoIniciada": { "id": 1, "status": "em_andamento" },
    "abaixoDoLimite": true,
    "limiteMinimo": 30
  }
}
```

### Irrigação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/irrigacao` | Inicia irrigação manual (`{ "carrinhoId": 1 }`) |
| GET | `/api/irrigacao/:carrinhoId` | Irrigação em andamento (ou null) |
| GET | `/api/irrigacao/:carrinhoId/historico` | Histórico de irrigações |
| POST | `/api/irrigacao/:carrinhoId/iniciar` | Inicia (via param) |
| POST | `/api/irrigacao/:carrinhoId/parar` | Finaliza a irrigação em andamento |

### Dispenser

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/dispenser` | Aciona o dispenser |
| GET | `/api/dispenser/:carrinhoId` | Último acionamento |
| GET | `/api/dispenser/:carrinhoId/historico` | Histórico |
| POST | `/api/dispenser/:carrinhoId/acionar` | Aciona (via param) |

**POST `/api/dispenser`**
```json
{ "carrinhoId": 1, "substancia": "fertilizante", "quantidade": 50, "duracaoSegundos": 5 }
```

### GPS

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/gps` | Registra posição |
| GET | `/api/gps/:carrinhoId` | Última posição |
| GET | `/api/gps/:carrinhoId/historico` | Histórico de deslocamento |

**POST `/api/gps`**
```json
{ "carrinhoId": 1, "latitude": -23.5505, "longitude": -46.6333 }
```

### Sensor de cor

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/cor` | Registra leitura |
| GET | `/api/cor/:carrinhoId` | Última leitura |
| GET | `/api/cor/:carrinhoId/historico` | Histórico |

**POST `/api/cor`**
```json
{ "carrinhoId": 1, "cor": "verde", "valorBruto": "RGB(60,140,60)" }
```

### Energia (placa solar / bateria)

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/energia` | Registra leitura (campos opcionais) |
| GET | `/api/energia/:carrinhoId` | Última leitura |
| GET | `/api/energia/:carrinhoId/historico` | Histórico |

**POST `/api/energia`**
```json
{ "carrinhoId": 1, "tensao": 12.6, "corrente": 0.85, "potencia": 10.71, "nivelBateria": 87 }
```

### Logs

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/logs/:carrinhoId?limite=100` | Histórico de eventos do sistema |

## Lógica de automação da irrigação

Implementada em `src/services/irrigacaoService.js`, disparada a cada
`POST /api/umidade`:

1. Valida os dados recebidos (`utils/validators.js`).
2. Salva a leitura em `leituras_umidade`.
3. Busca o `umidade_minima` configurado para o carrinho.
4. Compara a leitura com o limite.
5. Se estiver abaixo do limite e não houver irrigação em andamento:
   registra o alerta em `logs`, cria um registro em `irrigacoes`,
   chama `hardwareService.ligarBomba()` e atualiza o estado do carrinho.
6. `POST /api/irrigacao/:carrinhoId/parar` finaliza a irrigação, chama
   `hardwareService.desligarBomba()` e calcula a duração automaticamente
   (`TIMESTAMPDIFF` no MySQL).

## Integração futura com o hardware real

`src/services/hardwareService.js` centraliza os comandos:

```js
ligarBomba(carrinhoId)
desligarBomba(carrinhoId)
abrirDispenser(carrinhoId)
fecharDispenser(carrinhoId)
obterLocalizacao(carrinhoId)
```

Hoje cada função apenas loga a ação (mock). Para conectar ao
carrinho físico, basta substituir o corpo dessas funções (ex.: publicar
em um tópico MQTT, chamar um endpoint HTTP do ESP32, escrever em uma
porta serial) — nenhum controller ou rota precisa ser alterado.

## Segurança e boas práticas aplicadas

- Credenciais apenas via `.env` (nunca no código).
- Queries sempre parametrizadas (proteção contra SQL Injection).
- `cors` configurável por variável de ambiente.
- Tratamento de erros centralizado (`errorMiddleware`).
- Validação de payloads antes de qualquer chamada ao banco.
- Códigos HTTP padronizados (200, 201, 400, 404, 500).
- Estrutura preparada para adicionar autenticação JWT no futuro (não
  implementada nesta primeira versão, conforme solicitado).

## Próximos passos sugeridos

- Autenticação JWT para rotas de escrita.
- Endpoint de alertas consolidados para o dashboard.
- Integração real do `hardwareService` com MQTT/ESP32.
- Paginação nos endpoints de histórico.
