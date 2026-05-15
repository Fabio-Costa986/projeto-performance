// Entry point da suite completa — orquestra todos os cenários via k6 multi-scenario
// Cada função exportada (exec) é executada pelo conjunto de VUs do cenário correspondente
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';
import { htmlReport }  from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

import { ENV, SUITE_THRESHOLDS }                   from './config/env.js';
import { LoginClient }                             from './lib/LoginClient.js';
import { loginMetrics }                            from './lib/Metrics.js';
import { loginFunctionalValidator,
         loginSlaValidator }                       from './lib/Validator.js';
import { Logger }                                  from './lib/Logger.js';
import { LoginScenario }                           from './scenarios/LoginScenario.js';
import { UsuariosScenario }                        from './scenarios/UsuariosScenario.js';
import { ProdutosScenario }                        from './scenarios/ProdutosScenario.js';
import { FluxoCompleto }                           from './scenarios/FluxoCompleto.js';

// ── Composição de dependências no init context (uma vez por VU) ───────────────
const loginScenario    = new LoginScenario(
  new LoginClient(ENV.BASE_URL, { email: ENV.EMAIL, password: ENV.PASSWORD }),
  loginMetrics,
  loginFunctionalValidator,
  loginSlaValidator,
  new Logger('LoginScenario'),
);
const usuariosScenario = new UsuariosScenario();
const produtosScenario = new ProdutosScenario();
const fluxoCompleto    = new FluxoCompleto();

// ── Configuração dos cenários paralelos ──────────────────────────────────────
export const options = {
  scenarios: {
    // Cenário 1 — Login com ramping (testa picos de autenticação)
    s01_login: {
      executor:          'ramping-vus',
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m',  target: 10 },
        { duration: '30s', target: 30 },
        { duration: '1m',  target: 30 },
        { duration: '30s', target: 0  },
      ],
      exec:              'loginTest',
      gracefulRampDown:  '10s',
    },
    // Cenário 2 — CRUD de usuários com carga constante
    s02_usuarios: {
      executor: 'constant-vus',
      vus:      5,
      duration: '3m30s',
      exec:     'usuariosTest',
    },
    // Cenário 3 — CRUD de produtos (requer auth admin)
    s03_produtos: {
      executor: 'constant-vus',
      vus:      3,
      duration: '3m30s',
      exec:     'produtosTest',
    },
    // Cenário 4 — Fluxo E2E: login → produto → carrinho → cancelar
    s04_fluxo_completo: {
      executor: 'constant-vus',
      vus:      3,
      duration: '3m30s',
      exec:     'fluxoCompletoTest',
    },
  },
  thresholds: SUITE_THRESHOLDS,
};

// ── Funções exec dos cenários ─────────────────────────────────────────────────
export function loginTest()         { loginScenario.run(); }
export function usuariosTest()      { usuariosScenario.run(); }
export function produtosTest()      { produtosScenario.run(); }
export function fluxoCompletoTest() { fluxoCompleto.run(); }

// ── Relatórios pós-teste ──────────────────────────────────────────────────────
export function handleSummary(data) {
  return {
    stdout:               textSummary(data, { indent: '  ', enableColors: true }),
    'suite-summary.json': JSON.stringify(data, null, 2),
    'suite-report.html':  htmlReport(data, { title: 'ServeRest — Suite de Performance Completa' }),
  };
}
