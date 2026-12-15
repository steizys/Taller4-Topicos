import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GraphQLModule } from '@nestjs/graphql';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuditoriaInterceptor } from './aspects/auditoria.interceptor';
import { LoggingInterceptor } from './aspects/logging.interceptor';
import { MuestrasModule } from './muestras/muesta.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
  GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      graphiql: true,
    }),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'Taller4-Topicos',
    }),
    MuestrasModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
  { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  { provide: APP_INTERCEPTOR, useClass: AuditoriaInterceptor },
],
})
export class AppModule {}
