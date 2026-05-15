// Padrão: Factory Method — geração centralizada de payloads de teste com dados únicos por VU/iter

export class DataGenerator {
  static _uid() {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  }

  static user() {
    const uid = DataGenerator._uid();
    return {
      nome:          `User k6 ${uid}`,
      email:         `user_${uid}@k6test.com`,
      password:      'K6Test@2024',
      administrador: 'true',
    };
  }

  static product() {
    const uid = DataGenerator._uid();
    return {
      nome:       `Produto k6 ${uid}`,
      preco:      Math.floor(Math.random() * 490) + 10,
      descricao:  `Descricao auto-gerada ${uid}`,
      quantidade: Math.floor(Math.random() * 45) + 5,
    };
  }
}
