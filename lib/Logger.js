// Padrão: Structured Logger — substitui console.error solto por logs com contexto rastreável

export class Logger {
  constructor(context) {
    this._ctx = context;
  }

  _format(level, message, meta = {}) {
    return JSON.stringify({ level, ctx: this._ctx, vu: __VU, iter: __ITER, message, ...meta });
  }

  info(message, meta)  { console.log(this._format('INFO',  message, meta)); }
  warn(message, meta)  { console.warn(this._format('WARN',  message, meta)); }
  error(message, meta) { console.error(this._format('ERROR', message, meta)); }
}
