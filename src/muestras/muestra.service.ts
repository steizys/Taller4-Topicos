import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { ActualizarMuestraInput, CrearMuestraInput } from './muestra.dto';
import { Muestra } from './muestra.model';

/** Gestiona el catálogo de muestras guardado en un archivo JSON. */
@Injectable()
export class MuestrasService {
  private readonly ruta = join(process.cwd(), 'data', 'muestras.json');
  private cola: Promise<unknown> = Promise.resolve();

  /*lee el archivo json y devuelve un array */
  listar(): Promise<Muestra[]> {
    return this.leer();
  }

  /** @throws NotFoundException si el identificador no existe. */
  /**busca la muestra por su id */
  async buscar(id: string): Promise<Muestra> {
    const muestras = await this.leer();
    return muestras[this.posicionDe(muestras, id)];
  }

  /* crea una nueva muestra, le agrega un nuevo id random y lo añade a la lista */
  crear(datos: CrearMuestraInput): Promise<Muestra> {
    return this.enTurno(async () => {
      const muestras = await this.leer();
      const muestra: Muestra = { id: randomUUID(), ...datos };
      await this.guardar([...muestras, muestra]);
      return muestra;
    });
  }

  /* actualiza los datos de una muestra */
  actualizar(id: string, cambios: ActualizarMuestraInput): Promise<Muestra> {
    return this.enTurno(async () => {
      const muestras = await this.leer();
      const posicion = this.posicionDe(muestras, id);
      const definidos = Object.fromEntries(
        Object.entries(cambios).filter(([, valor]) => valor != null),
      );
      muestras[posicion] = { ...muestras[posicion], ...definidos };
      await this.guardar(muestras);
      return muestras[posicion];
    });
  }
    /* elimina una muestra del catálogo por su id*/
  eliminar(id: string): Promise<Muestra> {
    return this.enTurno(async () => {
      const muestras = await this.leer();
      const [eliminada] = muestras.splice(this.posicionDe(muestras, id), 1);
      await this.guardar(muestras);
      return eliminada;
    });
  }

  private posicionDe(muestras: Muestra[], id: string): number {
    const posicion = muestras.findIndex((muestra) => muestra.id === id);
    if (posicion === -1) throw new NotFoundException(`No existe la muestra ${id}`);
    return posicion;
  }

  /*lee el archivo json y devuelve un array, si no existe devuelve un array vacío */
  private async leer(): Promise<Muestra[]> {
    try {
      return JSON.parse(await readFile(this.ruta, 'utf8'));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    }
  }
  /* guarda el array de muestras en el archivo json */
  private async guardar(muestras: Muestra[]): Promise<void> {
    await mkdir(dirname(this.ruta), { recursive: true });
    await writeFile(`${this.ruta}.tmp`, JSON.stringify(muestras, null, 2));
    await rename(`${this.ruta}.tmp`, this.ruta);
  }

  /** Crea una cola de promesas para que se ejecuten de forma secuencial y no se atropellen entre si */
  private enTurno<T>(operacion: () => Promise<T>): Promise<T> {
    const resultado = this.cola.then(operacion);
    this.cola = resultado.catch(() => undefined);
    return resultado;
  }
}