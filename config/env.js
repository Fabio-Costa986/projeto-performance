// Padrão: Configuration Object — fonte única da verdade para toda a suite

export const ENV = {
  BASE_URL:  __ENV.BASE_URL        || 'https://serverest.dev',
  EMAIL:     __ENV.LOGIN_EMAIL     || 'fulano@qa.com',
  PASSWORD:  __ENV.LOGIN_PASSWORD  || 'teste',
};

// Perfil de carga para o teste de login isolado (login.js)
export const LOAD_PROFILE = [
  { duration: '30s', target: 10 },
  { duration: '1m',  target: 10 },
  { duration: '30s', target: 50 },
  { duration: '1m',  target: 50 },
  { duration: '30s', target: 0  },
];

// Thresholds para o teste isolado de login
export const THRESHOLDS = {
  http_req_duration: ['p(95)<2000'],
  http_req_failed:   ['rate<0.01'],
  login_fail_rate:   ['rate<0.05'],
  login_duration:    ['p(99)<3000'],
};

// Thresholds para a suite completa (todos os recursos)
export const SUITE_THRESHOLDS = {
  // ── HTTP global ───────────────────────────────────────────────────────────
  http_req_duration:   ['p(95)<2000'],
  http_req_failed:     ['rate<0.02'],
  // ── Login ─────────────────────────────────────────────────────────────────
  login_fail_rate:     ['rate<0.05'],
  login_duration:      ['p(99)<3000'],
  // ── Usuários ──────────────────────────────────────────────────────────────
  usuarios_fail_rate:  ['rate<0.05'],
  usuarios_duration:   ['p(95)<1500'],
  // ── Produtos ──────────────────────────────────────────────────────────────
  produtos_fail_rate:  ['rate<0.05'],
  produtos_duration:   ['p(95)<1500'],
  // ── Carrinhos / Fluxo E2E ─────────────────────────────────────────────────
  carrinhos_fail_rate: ['rate<0.05'],
  carrinhos_duration:  ['p(95)<2000'],
};
