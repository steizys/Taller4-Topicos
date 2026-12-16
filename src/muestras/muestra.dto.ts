import { Field, InputType, PartialType } from '@nestjs/graphql';
import { IsArray, IsDateString, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Estado, Propiedad, Sector } from './muestra.model';

/** Datos necesarios para registrar una muestra. */
@InputType()
export class CrearMuestraInput {
  @Field() @IsString() @IsNotEmpty() titulo!: string;
  @Field() @IsString() @IsNotEmpty() descripcion!: string;
  @Field(() => Estado) @IsEnum(Estado) estado!: Estado;
  @Field(() => [Propiedad]) @IsArray() @IsEnum(Propiedad, { each: true }) propiedades!: Propiedad[];
  @Field() @IsDateString() fechaRecoleccion!: string;
  @Field(() => Sector) @IsEnum(Sector) sector!: Sector;
}

/** Datos editables; todos opcionales. */
@InputType()
export class ActualizarMuestraInput extends PartialType(CrearMuestraInput) {} /**El cliente solo envia los datos que desea actualizar */