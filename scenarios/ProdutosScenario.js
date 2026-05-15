// Padrão: Command + DI + State — CRUD de /produtos com token cacheado por VU
import { check, sleep } from 'k6';
import { LoginClient }    from '../lib/LoginClient.js';
import { ProdutosClient } from '../lib/ProdutosClient.js';
import { DataGenerator }  from '../lib/DataGenerator.js';
import { produtosMetrics } from '../lib/Metrics.js';
import { Logger }         from '../lib/Logger.js';
import { ENV }            from '../config/env.js';

export class ProdutosScenario {
  constructor() {
    this._loginClient = new LoginClient(ENV.BASE_URL, { email: ENV.EMAIL, password: ENV.PASSWORD });
    this._client      = new ProdutosClient(ENV.BASE_URL);
    this._metrics     = produtosMetrics;
    this._log         = new Logger('ProdutosScenario');
    this._token       = null; // cacheado por VU — login ocorre apenas na 1ª iteração
  }

  _ensureToken() {
    if (this._token) return this._token;
    const res    = this._loginClient.post();
    this._token  = res.status === 200 ? res.json('authorization') : null;
    if (!this._token) this._log.error('Token não obtido', { status: res.status });
    return this._token;
  }

  run() {
    const token = this._ensureToken();
    if (!token) { sleep(1); return; }

    // ── CREATE ──────────────────────────────────────────────────────────────
    const product = DataGenerator.product();
    const resPost = this._client.create(product, token);
    const created = check(resPost, {
      'POST /produtos — 201':    (r) => r.status === 201,
      'POST /produtos — _id':    (r) => r.json('_id') !== undefined,
    });
    this._metrics.record(resPost.timings.duration, created);

    if (!created) {
      this._log.warn('Falha ao criar produto', { status: resPost.status, body: resPost.body });
      sleep(1);
      return;
    }

    const id = resPost.json('_id');

    // ── GET BY ID ────────────────────────────────────────────────────────────
    const resGet = this._client.getById(id, token);
    check(resGet, {
      'GET /produtos/:id — 200':  (r) => r.status === 200,
      'GET /produtos/:id — nome': (r) => r.json('nome') === product.nome,
    });

    // ── UPDATE ───────────────────────────────────────────────────────────────
    const resPut = this._client.update(id, { ...product, preco: product.preco + 1 }, token);
    check(resPut, {
      'PUT /produtos/:id — 200':  (r) => r.status === 200,
    });

    // ── DELETE ───────────────────────────────────────────────────────────────
    const resDel = this._client.del(id, token);
    check(resDel, {
      'DELETE /produtos/:id — 200': (r) => r.status === 200,
    });

    sleep(1);
  }
}
