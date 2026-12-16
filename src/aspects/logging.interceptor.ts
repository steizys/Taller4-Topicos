import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

/** Registra cada operación, su duración y sus errores. */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Peticiones'); /* etiqueta los logs con el contexto de peticiones */

  intercept(contexto: ExecutionContext, siguiente: CallHandler): Observable<unknown> {
    const operacion = `[${contexto.getType<string>()}] ${contexto.getClass().name}.${contexto.getHandler().name}`; /** etiqueta del contexto: tipo (http, graphql), clase (muestraController, resolver), metodo (crear, listar..) */
    const inicio = Date.now();
    this.logger.log(`Inicio ${operacion}`);

    return siguiente.handle().pipe( /*ejecuta la operacion y adjunta los resultados */
      tap({
        next: () => this.logger.log(`Fin ${operacion} (${Date.now() - inicio} ms)`), /*  se ejecuta cuando termina con exito */
        error: (error: Error) => this.logger.error(`Fallo ${operacion}: ${error.message}`, error.stack), /* se ejecuta cuando lanza un error */
      }),
    );
  }
}