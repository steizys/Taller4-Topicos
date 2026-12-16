import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

export enum Estado {
  Quarantined = 'Quarantined',
  Scanning = 'Scanning',
  Cataloged = 'Cataloged',
  Decommissioned = 'Decommissioned',
}
export enum Propiedad {
  Radioactive = 'Radioactive',
  Organic = 'Organic',
  Crystalline = 'Crystalline',
  Volatile = 'Volatile',
}
export enum Sector {
  CraterNorte = 'Cráter Norte',
  SubsueloAlpha = 'Subsuelo Alpha',
  ZonaAbisal = 'Zona Abisal',
}
registerEnumType(Estado, { name: 'Estado' });
registerEnumType(Propiedad, { name: 'Propiedad' });
registerEnumType(Sector, { name: 'Sector' });

/** Muestra geológica o anomalía biológica catalogada. */
@ObjectType()
export class Muestra {
  @Field(() => ID) id!: string;
  @Field() titulo!: string;
  @Field() descripcion!: string;
  @Field(() => Estado) estado!: Estado;
  @Field(() => [Propiedad]) propiedades!: Propiedad[];
  @Field() fechaRecoleccion!: string;
  @Field(() => Sector) sector!: Sector;
}