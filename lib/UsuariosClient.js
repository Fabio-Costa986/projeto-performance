// Padrão: Facade + Herança — CRUD de /usuarios com interface de domínio limpa
import http from 'k6/http';
import { ApiClient } from './ApiClient.js';

export class UsuariosClient extends ApiClient {
  constructor(baseUrl) {
    super();
    this._url = `${baseUrl}/usuarios`;
  }

  list()        { return http.get(this._url, this._getParams('GET /usuarios')); }
  getById(id)   { return http.get(`${this._url}/${id}`, this._getParams('GET /usuarios/:id')); }
  create(data)  { return http.post(this._url, JSON.stringify(data), this._jsonParams('POST /usuarios')); }
  update(id, d) { return http.put(`${this._url}/${id}`, JSON.stringify(d), this._jsonParams('PUT /usuarios/:id')); }
  del(id)       { return http.del(`${this._url}/${id}`, null, this._getParams('DELETE /usuarios/:id')); }
}
