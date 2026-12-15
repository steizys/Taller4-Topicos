# Sistema de Catálogo de Muestras Planetarias

Servidor desarrollado en **NestJS** que expone una **API REST**, una **API GraphQL** y una **interfaz web** para gestionar muestras geológicas y anomalías biológicas halladas en distintos sectores de un planeta.

Implementa **Programación Orientada a Aspectos (AOP)** para registro de logs y auditoría de operaciones, documentación **JSDoc**, principios de **Clean Code** y flujo de trabajo **GitFlow**.

---

## Requisitos previos

- **Node.js** v20.19+ o v22+
- **npm** v10+

---

## Instalación y ejecución

1. Clonar el repositorio e instalar dependencias:

```bash
git clone https://github.com/steizys/Taller4-Topicos.git
cd Taller4-Topicos
npm install
```

2. Iniciar el servidor en modo desarrollo:

```bash
npm run start:dev
```

3. Otros scripts disponibles:

```bash
npm run build      # Compila el proyecto en dist/
npm run start:prod # Ejecuta la versión compilada
npm run lint       # Ejecuta oxlint sobre src/ y test/
npm test           # Ejecuta pruebas unitarias
npm run test:e2e   # Ejecuta pruebas end-to-end
```

---

## Rutas principales del servidor

Por defecto el servidor escucha en `http://localhost:3000` (configurable mediante la variable de entorno `PORT`).

| Recurso | URL | Descripción |
| :--- | :--- | :--- |
| Interfaz web | `http://localhost:3000/` | Cliente web para operar el catálogo vía REST o GraphQL |
| API REST | `http://localhost:3000/muestras` | Endpoints CRUD de muestras |
| API GraphQL / GraphiQL | `http://localhost:3000/graphql` | Endpoint GraphQL y consola interactiva GraphiQL |

---

## Programación Orientada a Aspectos (AOP) y Logs

Los aspectos transversales están implementados en `src/aspects/` mediante **NestJS Interceptors** y **Custom Decorators**, registrados de forma global en `AppModule` (`APP_INTERCEPTOR`):

- **`LoggingInterceptor`** (`src/aspects/logging.interceptor.ts`): Intercepta todas las peticiones HTTP y operaciones GraphQL. Registra en consola (`Logger('Peticiones')`) el inicio, el tiempo de ejecución en milisegundos al finalizar y cualquier error ocurrido.
- **`@Auditar(accion)`** (`src/aspects/auditar.decorator.ts`): Decorador personalizado (`SetMetadata`) que define los puntos de corte (`CREAR`, `EDITAR`, `ELIMINAR`) en el controlador y en el resolver.
- **`AuditoriaInterceptor`** (`src/aspects/auditoria.interceptor.ts`): Lee los metadatos de `@Auditar` mediante `Reflector` y registra en consola (`Logger('Auditoria')`) la acción ejecutada junto al `id` de la muestra afectada.

---

## Estructura del proyecto

```text
├── data/
│   └── muestras.json                # Persistencia local en JSON
├── public/                          # Interfaz web estática (HTML, CSS, JS)
└── src/
    ├── aspects/                     # Decoradores e interceptores (AOP)
    ├── muestras/                    # Módulo, modelo, DTOs, servicio, controlador y resolver
    ├── app.module.ts                # Módulo raíz y registro global de GraphQL y AOP
    └── main.ts                      # Arranque del servidor, ValidationPipe y estáticos
```

---

## Flujo de trabajo (GitFlow)

- `main`: Rama principal con código estable y listo para evaluación.
- `develop`: Rama de integración continua donde convergen las funcionalidades.
- `feature/*`: Ramas individuales para cada funcionalidad (`feature/base`, `feature/interfaz-web`, `feature/documentacion`).
- `release/*`: Rama de estabilización previa al despliegue final hacia `main` y `develop`.