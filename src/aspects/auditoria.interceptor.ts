import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { CLAVE_AUDITORIA } from './auditar.decorator';

/** Deja constancia de los cambios en operaciones marcadas con @Auditar. */
@Injectable()
export class AuditoriaInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Auditoria'); /**etiqueta los mensaje de consola como auditoria */

  constructor(private readonly reflector: Reflector) {} /* lee los metadatos guardados por decoradores */

  intercept(contexto: ExecutionContext, siguiente: CallHandler): Observable<unknown> { /*metodo que se ejecuta cada que llega una peticion donde ap;ique el interceptor*/
    const accion = this.reflector.get<string>(CLAVE_AUDITORIA, contexto.getHandler()); /** ve si existe la metadata asociada a clave auditoia (la definida en el decorador) */
    if (!accion) return siguiente.handle();

    return siguiente.handle().pipe( /* hay accion de auditoria */
      tap((muestra: { id: string }) => this.logger.log(`${accion} muestra ${muestra.id}`)),
    );
  }
}