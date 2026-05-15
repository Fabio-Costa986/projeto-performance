# ServeRest — Suite de Performance com k6

Suite de testes de performance para a API [ServeRest](https://serverest.dev), construída com [k6](https://k6.io) e arquitetura orientada a objetos.

---

## Pré-requisitos

- [k6](https://k6.io/docs/get-started/installation/) v0.46+
- Acesso à internet (a API ServeRest roda em `https://serverest.dev`)

---

## Estrutura do Projeto

```
k6/
├── config/
│   └── env.js                  # Configuração central: URLs, credenciais, thresholds e perfis de carga
├── lib/
│   ├── ApiClient.js            # Classe base (Template Method) — helpers _jsonParams / _getParams
│   ├── LoginClient.js          # Facade para POST /login
│   ├── UsuariosClient.js       # Facade para CRUD /usuarios
│   ├── ProdutosClient.js       # Facade para CRUD /produtos (requer auth)
│   ├── CarrinhosClient.js      # Facade para operações em /carrinhos (requer auth)
│   ├── DataGenerator.js        # Factory Method — payloads únicos por iteração
│   ├── Metrics.js              # Collector — encapsula Trend, Rate e Counter do k6
│   ├── Validator.js            # Strategy — checks plugáveis por endpoint
│   └── Logger.js               # Structured Logger com contexto de VU e iteração
├── scenarios/
│   ├── LoginScenario.js        # Teste de carga no endpoint de autenticação
│   ├── UsuariosScenario.js     # CRUD completo de usuários por iteração
│   ├── ProdutosScenario.js     # CRUD completo de produtos (token cacheado por VU)
│   └── FluxoCompleto.js        # E2E: login → produto → carrinho → cancelar compra
├── login.js                    # Entry point: teste isolado de login com ramping
├── suite.js                    # Entry point: todos os cenários em paralelo
├── report.html                 # Relatório HTML gerado após execução do login.js
└── suite-report.html           # Relatório HTML gerado após execução do suite.js
```

---

## Como Executar

### Teste isolado de login

```bash
k6 run login.js
```

### Teste isolado de login com N usuários fixos

```bash
k6 run --vus 20 --duration 1m login.js
```

### Suite completa (4 cenários em paralelo)

```bash
k6 run suite.js
```

### Sobrescrevendo credenciais via variável de ambiente

```bash
k6 run -e LOGIN_EMAIL=admin@qa.com -e LOGIN_PASSWORD=senha suite.js
```

### Sobrescrevendo a URL base (ex.: ambiente local)

```bash
k6 run -e BASE_URL=http://localhost:3000 suite.js
```

---

## Cenários da Suite (`suite.js`)

| Cenário | Executor | Carga | Endpoint |
|---|---|---|---|
| `s01_login` | `ramping-vus` | 0 → 10 → 30 → 0 VUs em 3m30s | `POST /login` |
| `s02_usuarios` | `constant-vus` | 5 VUs × 3m30s | CRUD `/usuarios` |
| `s03_produtos` | `constant-vus` | 3 VUs × 3m30s | CRUD `/produtos` |
| `s04_fluxo_completo` | `constant-vus` | 3 VUs × 3m30s | E2E carrinho |

---

## Thresholds (SLAs)

| Métrica | Critério |
|---|---|
| `http_req_duration` p(95) | < 2 000 ms |
| `http_req_failed` | < 2% |
| `login_fail_rate` | < 5% |
| `login_duration` p(99) | < 3 000 ms |
| `usuarios_fail_rate` | < 5% |
| `usuarios_duration` p(95) | < 1 500 ms |
| `produtos_fail_rate` | < 5% |
| `produtos_duration` p(95) | < 1 500 ms |
| `carrinhos_fail_rate` | < 5% |
| `carrinhos_duration` p(95) | < 2 000 ms |

---

## Padrões de Projeto Aplicados

| Padrão | Onde | Benefício |
|---|---|---|
| **Template Method** | `ApiClient` → todos os clients | Elimina duplicação de headers e tags HTTP |
| **Facade** | `LoginClient`, `UsuariosClient`, etc. | Isola o `k6/http` atrás de interfaces de domínio |
| **Factory Method** | `DataGenerator` | Dados únicos por iteração, sem colisão entre VUs |
| **Strategy** | `ResponseValidator` | Checks plugáveis e independentes por endpoint |
| **Collector** | `ResourceMetrics` | Uma chamada `record()` para `Trend`, `Rate` e `Counter` |
| **Command + DI** | Todos os `Scenario` | Dependências injetadas; `run()` encapsula o ciclo completo |
| **State por VU** | `ProdutosScenario`, `FluxoCompleto` | Token de auth cacheado; login ocorre apenas na 1ª iteração por VU |

---

## Relatórios

Após cada execução são gerados automaticamente:

| Arquivo | Conteúdo |
|---|---|
| `report.html` | Relatório visual do `login.js` |
| `summary.json` | Dados brutos do `login.js` em JSON |
| `suite-report.html` | Relatório visual do `suite.js` |
| `suite-summary.json` | Dados brutos do `suite.js` em JSON |

---

## Endpoints Cobertos

| Método | Endpoint | Cenário |
|---|---|---|
| `POST` | `/login` | `LoginScenario` |
| `GET` | `/usuarios` | — |
| `POST` | `/usuarios` | `UsuariosScenario` |
| `GET` | `/usuarios/:id` | `UsuariosScenario` |
| `PUT` | `/usuarios/:id` | `UsuariosScenario` |
| `DELETE` | `/usuarios/:id` | `UsuariosScenario` |
| `GET` | `/produtos` | — |
| `POST` | `/produtos` | `ProdutosScenario`, `FluxoCompleto` |
| `GET` | `/produtos/:id` | `ProdutosScenario` |
| `PUT` | `/produtos/:id` | `ProdutosScenario` |
| `DELETE` | `/produtos/:id` | `ProdutosScenario`, `FluxoCompleto` |
| `GET` | `/carrinhos` | — |
| `POST` | `/carrinhos` | `FluxoCompleto` |
| `DELETE` | `/carrinhos/cancelar-compra` | `FluxoCompleto` |
| `DELETE` | `/carrinhos/concluir-compra` | `CarrinhosClient` (disponível) |
