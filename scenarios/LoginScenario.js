// Padrão: Command + DI — o cenário recebe suas dependências, facilitando reuso e teste
import { check, sleep } from 'k6';

export class LoginScenario {
  constructor(client, metrics, functionalValidator, slaValidator, logger) {
    this._client    = client;
    this._metrics   = metrics;
    this._funcVal   = functionalValidator;
    this._slaVal    = slaValidator;
    this._log       = logger;
  }

  run() {
    const res    = this._client.post();
    const passed = check(res, this._funcVal.toCheckMap());

    check(res, this._slaVal.toCheckMap());
    this._metrics.record(res.timings.duration, passed);

    if (!passed) {
      this._log.error('Login falhou', { status: res.status, body: res.body });
    }

    sleep(1);
  }
}
