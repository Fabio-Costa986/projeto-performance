// Padrão: Facade + Herança — CRUD de /produtos (requer Bearer token)
import http from 'k6/http';
import { ApiClient } from './ApiClient.js';

export class ProdutosClient extends ApiClient {
  constructor(baseUrl) {
    super();
    this._url = `${baseUrl}/produtos`;
  }

  list(token)           { return http.get(this._url, this._getParams('GET /produtos', token)); }
  getById(id, token)    { return http.get(`${this._url}/${id}`, this._getParams('GET /produtos/:id', token)); }
  create(data, token)   { return http.post(this._url, JSON.stringify(data), this._jsonParams('POST /produtos', token)); }
  update(id, data, tok) { return http.put(`${this._url}/${id}`, JSON.stringify(data), this._jsonParams('PUT /produtos/:id', tok)); }
  del(id, token)        { return http.del(`${this._url}/${id}`, null, this._getParams('DELETE /produtos/:id', token)); }
}
