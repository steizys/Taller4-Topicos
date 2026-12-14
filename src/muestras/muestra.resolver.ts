import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Auditar } from '../aspects/auditar.decorator';
import { ActualizarMuestraInput, CrearMuestraInput } from './muestra.dto';
import { Muestra } from './muestra.model';
import { MuestrasService } from './muestra.service';

/** API GraphQL de muestras. */
@Resolver(() => Muestra)
export class MuestrasResolver {
  constructor(private readonly servicio: MuestrasService) {}

  @Query(() => [Muestra]) muestras() { return this.servicio.listar(); }

  @Query(() => Muestra)
  muestra(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string) {
    return this.servicio.buscar(id);
  }

  @Mutation(() => Muestra) @Auditar('CREAR')
  crearMuestra(@Args('datos') datos: CrearMuestraInput) { return this.servicio.crear(datos); }

  @Mutation(() => Muestra) @Auditar('EDITAR')
  actualizarMuestra(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('cambios') cambios: ActualizarMuestraInput,
  ) {
    return this.servicio.actualizar(id, cambios);
  }

  @Mutation(() => Muestra) @Auditar('ELIMINAR')
  eliminarMuestra(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string) {
    return this.servicio.eliminar(id);
  }
}