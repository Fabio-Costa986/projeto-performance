// Padrão: Template Method — classe base que fornece a estrutura de params HTTP
// para todos os clients filhos, eliminando duplicação de headers/tags

export class ApiClient {
  _jsonParams(tagName, token = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = token;
    return { headers, tags: { name: tagName } };
  }

  _getParams(tagName, token = null) {
    const params = { tags: { name: tagName } };
    if (token) params.headers = { 'Authorization': token };
    return params;
  }
}
