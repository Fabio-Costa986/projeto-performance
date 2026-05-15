// Padrão: Facade + Herança — operações de /carrinhos (requer Bearer token)
import http from 'k6/http';
import { ApiClient } from './ApiClient.js';

export class CarrinhosClient extends ApiClient {
  constructor(baseUrl) {
    super();
    this._url = `${baseUrl}/carrinhos`;
  }

  list(token)            { return http.get(this._url, this._getParams('GET /carrinhos', token)); }
  getById(id, token)     { return http.get(`${this._url}/${id}`, this._getParams('GET /carrinhos/:id', token)); }
  create(cart, token)    { return http.post(this._url, JSON.stringify(cart), this._jsonParams('POST /carrinhos', token)); }
  // Conclui compra: debita estoque e remove carrinho do usuário autenticado
  concludePurchase(token) { return http.del(`${this._url}/concluir-compra`, null, this._getParams('DELETE /carrinhos/concluir-compra', token)); }
  // Cancela compra: restaura estoque e remove carrinho (usado em load tests para não esgotar estoque)
  cancelPurchase(token)   { return http.del(`${this._url}/cancelar-compra`, null, this._getParams('DELETE /carrinhos/cancelar-compra', token)); }
}
