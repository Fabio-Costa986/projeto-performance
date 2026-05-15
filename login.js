import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

import { ENV, LOAD_PROFILE, THRESHOLDS } from './config/env.js';
import { LoginClient }                   from './lib/LoginClient.js';
import { loginMetrics }                  from './lib/Metrics.js';
import { loginFunctionalValidator,
         loginSlaValidator }             from './lib/Validator.js';
import { Logger }                        from './lib/Logger.js';
import { LoginScenario }                 from './scenarios/LoginScenario.js';

// Composição das dependências no init context (uma vez por VU)
const scenario = new LoginScenario(
  new LoginClient(ENV.BASE_URL, { email: ENV.EMAIL, password: ENV.PASSWORD }),
  loginMetrics,
  loginFunctionalValidator,
  loginSlaValidator,
  new Logger('LoginScenario'),
);

export const options = {
  stages:     LOAD_PROFILE,
  thresholds: THRESHOLDS,
};

export default function () {
  scenario.run();
}

export function handleSummary(data) {
  return {
    stdout:         textSummary(data, { indent: '  ', enableColors: true }),
    'summary.json': JSON.stringify(data, null, 2),
    'report.html':  htmlReport(data, { title: 'ServeRest — Teste de Performance: POST /login' }),
  };
}
