import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { Auditar } from '../aspects/auditar.decorator';
import { ActualizarMuestraInput, CrearMuestraInput } from './muestra.dto';
import { MuestrasService } from './muestra.service';

/** API REST de muestras. */
@Controller('muestras')
export class MuestrasController {
  constructor(private readonly servicio: MuestrasService) {}

  @Get() listar() { return this.servicio.listar(); }

  @Get(':id') buscar(@Param('id', ParseUUIDPipe) id: string) { return this.servicio.buscar(id); }

  @Post() @Auditar('CREAR')
  crear(@Body() datos: CrearMuestraInput) { return this.servicio.crear(datos); }

  @Patch(':id') @Auditar('EDITAR')
  actualizar(@Param('id', ParseUUIDPipe) id: string, @Body() cambios: ActualizarMuestraInput) {
    return this.servicio.actualizar(id, cambios);
  }

  @Delete(':id') @Auditar('ELIMINAR')
  eliminar(@Param('id', ParseUUIDPipe) id: string) { return this.servicio.eliminar(id); }
}