// Padrão: Command + DI + State — fluxo E2E: login → produto → carrinho → cancelar compra
// Usa cancelar-compra (não concluir) para restaurar estoque e viabilizar load prolongado
import { check, sleep } from 'k6';
import { LoginClient }     from '../lib/LoginClient.js';
import { ProdutosClient }  from '../lib/ProdutosClient.js';
import { CarrinhosClient } from '../lib/CarrinhosClient.js';
import { DataGenerator }   from '../lib/DataGenerator.js';
import { carrinhosMetrics } from '../lib/Metrics.js';
import { Logger }          from '../lib/Logger.js';
import { ENV }             from '../config/env.js';

export class FluxoCompleto {
  constructor() {
    this._loginClient     = new LoginClient(ENV.BASE_URL, { email: ENV.EMAIL, password: ENV.PASSWORD });
    this._produtosClient  = new ProdutosClient(ENV.BASE_URL);
    this._carrinhosClient = new CarrinhosClient(ENV.BASE_URL);
    this._metrics         = carrinhosMetrics;
    this._log             = new Logger('FluxoCompleto');
    this._token           = null; // cacheado por VU
  }

  _ensureToken() {
    if (this._token) return this._token;
    const res   = this._loginClient.post();
    this._token = res.status === 200 ? res.json('authorization') : null;
    if (!this._token) this._log.error('Token não obtido', { status: res.status });
    return this._token;
  }

  run() {
    const token = this._ensureToken();
    if (!token) { sleep(1); return; }

    // ── 1. Criar produto ─────────────────────────────────────────────────────
    const product  = DataGenerator.product();
    const resProd  = this._produtosClient.create(product, token);
    const prodOk   = check(resProd, {
      'Fluxo — produto criado (201)':  (r) => r.status === 201,
      'Fluxo — produto retorna _id':   (r) => r.json('_id') !== undefined,
    });

    if (!prodOk) {
      this._log.warn('Fluxo abortado: falha ao criar produto', { status: resProd.status });
      sleep(1);
      return;
    }

    const produtoId = resProd.json('_id');

    // ── 2. Adicionar ao carrinho ─────────────────────────────────────────────
    const cart     = { produtos: [{ idProduto: produtoId, quantidade: 1 }] };
    const resCart  = this._carrinhosClient.create(cart, token);
    const cartOk   = check(resCart, {
      'Fluxo — carrinho criado (201)': (r) => r.status === 201,
    });
    this._metrics.record(resCart.timings.duration, cartOk);

    if (!cartOk) {
      this._log.warn('Falha ao criar carrinho', { status: resCart.status, body: resCart.body });
      // tenta limpar o produto antes de sair
      this._produtosClient.del(produtoId, token);
      sleep(1);
      return;
    }

    // ── 3. Cancelar compra (restaura estoque) ────────────────────────────────
    const resCancel = this._carrinhosClient.cancelPurchase(token);
    check(resCancel, {
      'Fluxo — compra cancelada (200)': (r) => r.status === 200,
    });

    // ── 4. Limpar produto criado ─────────────────────────────────────────────
    this._produtosClient.del(produtoId, token);

    sleep(1);
  }
}
