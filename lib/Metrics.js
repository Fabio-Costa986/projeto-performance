// Padrão: Collector — encapsula os três tipos de métrica do k6 numa única interface
// Instâncias criadas no init context (module-level), obrigação do k6
import { Trend, Rate, Counter } from 'k6/metrics';

export class ResourceMetrics {
  constructor(name) {
    this.duration = new Trend(`${name}_duration`, true);
    this.failRate = new Rate(`${name}_fail_rate`);
    this.count    = new Counter(`${name}_count`);
  }

  record(timingMs, passed) {
    this.count.add(1);
    this.duration.add(timingMs);
    this.failRate.add(!passed);
  }
}

export const loginMetrics    = new ResourceMetrics('login');
export const usuariosMetrics = new ResourceMetrics('usuarios');
export const produtosMetrics = new ResourceMetrics('produtos');
export const carrinhosMetrics = new ResourceMetrics('carrinhos');
