// Padrão: Facade — isola o k6/http atrás de uma interface de domínio
import http from 'k6/http';
import { ApiClient } from './ApiClient.js';

export class LoginClient extends ApiClient {
  constructor(baseUrl, credentials) {
    super();
    this._url     = `${baseUrl}/login`;
    this._payload = JSON.stringify(credentials);
  }

  post() {
    return http.post(this._url, this._payload, this._jsonParams('POST /login'));
  }
}
