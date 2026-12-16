import { SetMetadata } from '@nestjs/common';

export const CLAVE_AUDITORIA = 'auditoria';

/** Marca una operación que modifica datos (punto de corte). */
export const Auditar = (accion: string) => SetMetadata(CLAVE_AUDITORIA, accion);