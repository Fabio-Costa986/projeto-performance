// Padrão: Strategy — cada check é uma estratégia independente e plugável

export class ResponseValidator {
  constructor(checks) {
    this._checks = checks;
  }

  // Retorna o formato que o check() do k6 espera: { 'label': (r) => bool }
  toCheckMap() {
    return Object.fromEntries(
      this._checks.map(({ label, assert }) => [label, assert])
    );
  }
}

export const loginFunctionalValidator = new ResponseValidator([
  { label: 'status é 200',          assert: (r) => r.status === 200 },
  { label: 'retorna authorization',  assert: (r) => r.json('authorization') !== undefined },
  { label: 'mensagem de sucesso',    assert: (r) => r.json('message') === 'Login realizado com sucesso' },
]);

export const loginSlaValidator = new ResponseValidator([
  { label: 'tempo de resposta < 2s', assert: (r) => r.timings.duration < 2000 },
]);
