// Padrão: Command + DI — CRUD completo de /usuarios num único ciclo de iteração
import { check, sleep } from 'k6';
import { UsuariosClient } from '../lib/UsuariosClient.js';
import { DataGenerator }  from '../lib/DataGenerator.js';
import { usuariosMetrics } from '../lib/Metrics.js';
import { Logger }         from '../lib/Logger.js';
import { ENV }            from '../config/env.js';

export class UsuariosScenario {
  constructor() {
    this._client  = new UsuariosClient(ENV.BASE_URL);
    this._metrics = usuariosMetrics;
    this._log     = new Logger('UsuariosScenario');
  }

  run() {
    // ── CREATE ──────────────────────────────────────────────────────────────
    const user    = DataGenerator.user();
    const resPost = this._client.create(user);
    const created = check(resPost, {
      'POST /usuarios — 201':      (r) => r.status === 201,
      'POST /usuarios — _id':      (r) => r.json('_id') !== undefined,
    });
    this._metrics.record(resPost.timings.duration, created);

    if (!created) {
      this._log.warn('Falha ao criar usuário', { status: resPost.status, body: resPost.body });
      sleep(1);
      return;
    }

    const id = resPost.json('_id');

    // ── GET BY ID ────────────────────────────────────────────────────────────
    const resGet = this._client.getById(id);
    check(resGet, {
      'GET /usuarios/:id — 200':   (r) => r.status === 200,
      'GET /usuarios/:id — email': (r) => r.json('email') === user.email,
    });

    // ── UPDATE ───────────────────────────────────────────────────────────────
    const resPut = this._client.update(id, { ...user, nome: `Atualizado ${user.nome}` });
    check(resPut, {
      'PUT /usuarios/:id — 200':   (r) => r.status === 200,
    });

    // ── DELETE ───────────────────────────────────────────────────────────────
    const resDel = this._client.del(id);
    check(resDel, {
      'DELETE /usuarios/:id — 200': (r) => r.status === 200,
    });

    sleep(1);
  }
}
