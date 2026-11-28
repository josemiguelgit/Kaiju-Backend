# Kaiju Backend

Backend REST desarrollado para **Kaiju**, una aplicación Android destinada a la gestión de inventario de una tienda de ropa.

El sistema permite autenticar usuarios, administrar sus cuentas y controlar el acceso según sus roles. Está desarrollado con Node.js y Express, utiliza PostgreSQL para almacenar la información y JWT para la autenticación.

## 1. Tecnologías utilizadas

- **Node.js:** entorno de ejecución de JavaScript.
- **Express:** framework para desarrollar la API REST.
- **PostgreSQL:** base de datos relacional.
- **pg:** conexión entre Node.js y PostgreSQL.
- **JWT (jsonwebtoken):** autenticación mediante tokens.
- **bcryptjs:** almacenamiento seguro de contraseñas mediante hash.
- **dotenv:** configuración mediante variables de entorno.
- **CORS:** configuración de acceso entre aplicaciones.
- **Nodemon:** reinicio automático del servidor durante el desarrollo.

## 2. Arquitectura del proyecto

El backend está organizado en capas para separar responsabilidades y facilitar su mantenimiento.

```text
Kaiju-Backend/
├── scripts/
│   └── crear-admin.js
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controller/
│   │   ├── auth.controller.js
│   │   └── usuario.controller.js
│   ├── database/
│   │   └── CreacionTablas-Kaiju.sql
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── model/
│   │   └── usuario.model.js
│   ├── repository/
│   │   ├── auth.repository.js
│   │   └── usuario.repository.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── usuario.routes.js
│   ├── service/
│   │   ├── app-error.js
│   │   ├── auth.service.js
│   │   └── usuario.service.js
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

### Responsabilidades

| Capa | Función |
|---|---|
| Routes | Define los endpoints HTTP. |
| Controller | Recibe las solicitudes y devuelve respuestas. |
| Service | Implementa las reglas de negocio y validaciones. |
| Repository | Ejecuta las consultas SQL a PostgreSQL. |
| Model | Define la representación de datos. |
| Middleware | Verifica los tokens JWT y permisos. |
| Config | Configura la conexión con PostgreSQL. |

## 3. Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js y npm.
- PostgreSQL.
- Git.
- Una base de datos PostgreSQL y un usuario con permisos sobre ella.

El proyecto puede ejecutarse localmente o desplegarse en un servidor Ubuntu.

## 4. Instalación

### 4.1. Clonar el repositorio

```bash
git clone https://github.com/josemiguelgit/Kaiju-Backend.git
cd Kaiju-Backend
```

### 4.2. Instalar las dependencias

```bash
npm install
```

### 4.3. Configurar las variables de entorno

Crear el archivo `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

Configurar las variables:

```dotenv
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=kaiju_db
DB_USER=kaiju_user
DB_PASSWORD=TU_PASSWORD_POSTGRESQL

JWT_SECRET=TU_CLAVE_SECRETA_JWT
JWT_EXPIRES_IN=2h

ADMIN_PASSWORD=TU_PASSWORD_ADMINISTRADOR
```

`ADMIN_PASSWORD` se utiliza únicamente para crear el administrador inicial mediante el script correspondiente.

**Seguridad:** el archivo `.env` contiene credenciales y no debe publicarse en GitHub.

## 5. Configuración de PostgreSQL

Crear la base de datos `kaiju_db` y el usuario PostgreSQL `kaiju_user`, otorgándole los permisos necesarios para crear y administrar las tablas.

Luego ejecutar el script SQL:

```bash
psql -h localhost -U kaiju_user -d kaiju_db -f src/database/CreacionTablas-Kaiju.sql
```

El script prepara las tablas:

- `roles`: almacena los roles disponibles.
- `usuarios`: almacena los usuarios, correos, contraseñas cifradas mediante hash, roles y estados de activación.

### Roles disponibles

- Administrador.
- Encargado de inventario.
- Vendedor.

## 6. Crear el administrador inicial

Después de configurar PostgreSQL y completar `ADMIN_PASSWORD` en `.env`, ejecutar:

```bash
node scripts/crear-admin.js
```

Este script crea la cuenta inicial:

```text
Correo: admin@kaiju.local
Rol: Administrador
```

La contraseña corresponde al valor configurado en `ADMIN_PASSWORD`.

El script comprueba si la cuenta ya existe para evitar duplicarla.

## 7. Ejecutar el backend

### Modo desarrollo

```bash
npm run dev
```

Utiliza Nodemon para reiniciar el servidor cuando se modifican sus archivos.

### Modo normal

```bash
npm start
```

Si la conexión funciona correctamente, aparecerán mensajes similares a:

```text
PostgreSQL conectado correctamente
Kaiju Backend ejecutándose en el puerto 3000
```

La API estará disponible localmente en:

```text
http://localhost:3000
```

## 8. Endpoints de la API

### Autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/v1/auth/login` | Autentica un usuario y devuelve un JWT. |

### Administración de usuarios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/v1/usuarios` | Lista los usuarios registrados. |
| GET | `/api/v1/usuarios/:id` | Obtiene un usuario por ID. |
| POST | `/api/v1/usuarios` | Registra un usuario. |
| PUT | `/api/v1/usuarios/:id` | Actualiza sus datos. |
| DELETE | `/api/v1/usuarios/:id` | Desactiva un usuario. |
| PATCH | `/api/v1/usuarios/:id/activar` | Reactiva un usuario. |

Los endpoints de administración requieren un JWT válido y el rol Administrador.

### Estado del servicio

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/v1/health` | Comprueba el estado HTTP del servicio. |

## 9. Autenticación y autorización

El backend utiliza JWT para identificar a los usuarios autenticados.

Al iniciar sesión correctamente, el servidor devuelve un token que debe enviarse en las solicitudes protegidas:

```http
Authorization: Bearer TOKEN_JWT
```

El middleware verifica el token y los permisos correspondientes.

Las contraseñas se almacenan mediante hashes generados con bcryptjs, en lugar de guardarse en texto plano.

## 10. Validaciones implementadas

El backend verifica:

- Que el correo electrónico tenga un formato válido.
- Que el nombre del usuario no esté vacío y respete la longitud permitida.
- Que la contraseña tenga al menos ocho caracteres y no supere 72 bytes.
- Que el correo electrónico no esté registrado previamente.
- Que el rol seleccionado exista en PostgreSQL.
- Que los identificadores de usuario sean enteros positivos.
- Que las solicitudes protegidas incluyan un JWT válido.
- Que solamente los administradores puedan administrar usuarios.
- Que un administrador no pueda desactivar su propia cuenta.
- Que un administrador no pueda quitarse su propio rol administrativo.

## 11. Ejemplos de respuestas HTTP

| Código | Significado |
|---|---|
| 200 | Solicitud procesada correctamente. |
| 201 | Usuario creado correctamente. |
| 400 | Datos de entrada inválidos. |
| 401 | Credenciales incorrectas o autenticación ausente. |
| 403 | El usuario no tiene permisos suficientes. |
| 404 | Recurso no encontrado. |
| 409 | Conflicto, como un correo ya registrado. |
| 500 | Error interno del servidor. |

## 12. Integración con Android

Este backend se utiliza desde la aplicación [Kaiju Android](https://github.com/VicMarkov/Kaiju).

La comunicación se realiza mediante Retrofit y Gson.

El flujo de autenticación consiste en:

1. El usuario introduce su correo y contraseña en Android.
2. Retrofit envía las credenciales al endpoint de autenticación.
3. Express valida la información consultando PostgreSQL.
4. El backend devuelve los datos del usuario y un JWT.
5. Android utiliza el usuario autenticado para identificar su rol.

El backend también proporciona los endpoints necesarios para implementar el CRUD administrativo de usuarios desde la aplicación.

## 13. Consideraciones de seguridad

- No publicar archivos `.env`.
- No almacenar contraseñas en texto plano en PostgreSQL.
- Utilizar cuentas ficticias para pruebas académicas.
- No publicar tokens JWT ni contraseñas en capturas o documentación.
- Utilizar HTTPS antes de emplear credenciales reales en un entorno de producción.

## 14. Repositorios

- **Android:** https://github.com/VicMarkov/Kaiju
- **Backend:** https://github.com/josemiguelgit/Kaiju-Backend

El backend contiene exclusivamente el código del servidor, las consultas a PostgreSQL, los scripts de configuración y la documentación necesaria para ejecutarlo.