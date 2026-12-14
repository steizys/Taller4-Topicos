import { Module } from '@nestjs/common';
import { MuestrasController } from './muestra.controller';
import { MuestrasResolver } from './muestra.resolver';
import { MuestrasService } from './muestra.service';

@Module({
  controllers: [MuestrasController],
  providers: [MuestrasService, MuestrasResolver],
})
export class MuestrasModule {}