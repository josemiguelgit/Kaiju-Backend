# Kaiju Backend

Asignatura: DSY1105 · Desarrollo de Aplicaciones Móviles · Duoc UC 

## Integrantes

- José Miguel Ibarra Vyhmeister jo.ibarrav@duocuc.cl
- Vicente Markov vi.markov@duocuc.cl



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

## 3. Instalación del entorno

Kaiju-Backend es una aplicación multiplataforma desarrollada con Node.js y Express, compatible con Windows, Linux y macOS. Este instructivo describe el procedimiento de instalación y configuración utilizando Ubuntu 24.04 LTS, sistema operativo empleado durante el desarrollo y despliegue del proyecto en AWS EC2. En otros sistemas operativos, los pasos de instalación de Node.js y PostgreSQL pueden variar.

### 3.1. Actualizar Ubuntu

Actualizar la lista de paquetes disponibles:

```bash
sudo apt update
```

Actualizar los paquetes instalados:

```bash
sudo apt upgrade -y
```

### 3.2. Instalar Git

Ejecutar:

```bash
sudo apt install git -y
```

Verificar:

```bash
git --version
```

Git permitirá descargar el código del repositorio y obtener actualizaciones.

### 3.3. Instalar curl

Ejecutar:

```bash
sudo apt install curl -y
```

Verificar:

```bash
curl --version
```

### 3.4. Instalar Node.js y npm

Se utilizará NVM (*Node Version Manager*) para instalar Node.js.

Primero, instalar NVM siguiendo el instalador oficial:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash
```

Recargar la configuración de la terminal:

```bash
source ~/.bashrc
```

Verificar que NVM esté disponible:

```bash
nvm --version
```

Instalar la versión LTS de Node.js:

```bash
nvm install --lts
```

Configurar esa versión como predeterminada:

```bash
nvm alias default 'lts/*'
```

Verificar las instalaciones:

```bash
node --version
```

```bash
npm --version
```

npm se instala junto con Node.js, por lo que no es necesario instalarlo por separado.

### 3.5. Instalar PostgreSQL

Ejecutar:

```bash
sudo apt install postgresql postgresql-contrib -y
```

Habilitar e iniciar el servicio:

```bash
sudo systemctl enable --now postgresql
```

Verificar su estado:

```bash
sudo systemctl status postgresql
```

El resultado esperado es:

```text
Active: active (running)
```

Presionar `Q` para salir de la pantalla de estado.

Comprobar la versión instalada:

```bash
psql --version
```

Con esto PostgreSQL estará instalado y disponible para configurar la base de datos.

## 4. Descargar el backend

Clonar el repositorio:

```bash
git clone https://github.com/josemiguelgit/Kaiju-Backend.git
```

Ingresar a la carpeta:

```bash
cd Kaiju-Backend
```

Instalar las dependencias del proyecto:

```bash
npm ci
```

Este comando instala las dependencias definidas en `package.json`, utilizando las versiones registradas en `package-lock.json`.

Entre ellas se encuentran Express, pg, bcryptjs, jsonwebtoken y dotenv.

No es necesario instalar estas librerías individualmente.

## 5. Configurar PostgreSQL

### 5.1. Ingresar a PostgreSQL

Ejecutar:

```bash
sudo -u postgres psql
```

### 5.2. Crear el usuario

```sql
CREATE ROLE kaiju_user WITH LOGIN;
```

Asignar una contraseña:

```sql
\password kaiju_user
```

PostgreSQL solicitará ingresar y confirmar la contraseña.

### 5.3. Crear la base de datos

```sql
CREATE DATABASE kaiju_db OWNER kaiju_user;
```

### 5.4. Verificar

Listar las bases de datos:

```sql
\l
```

Listar los usuarios:

```sql
\du
```

Comprobar que existan:

- `kaiju_db`: base de datos.
- `kaiju_user`: usuario PostgreSQL.

Salir:

```sql
\q
```

### 5.5. Crear las tablas

Desde la carpeta `Kaiju-Backend`, ejecutar:

```bash
psql -h 127.0.0.1 -p 5432 -U kaiju_user -d kaiju_db -f src/database/CreacionTablas-Kaiju.sql
```

Ingresar la contraseña configurada para `kaiju_user`.

Este script crea las tablas `roles` y `usuarios`, además de registrar los tres roles del sistema:

- Administrador.
- Encargado de inventario.
- Vendedor.

## 6. Configurar las variables de entorno

Desde la raíz del proyecto, crear el archivo `.env`:

```bash
cp .env.example .env
```

Abrirlo:

```bash
nano .env
```

Configurar:

```dotenv
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=kaiju_db
DB_USER=kaiju_user
DB_PASSWORD=CONTRASEÑA_POSTGRESQL

JWT_SECRET=CLAVE_SECRETA_JWT
JWT_EXPIRES_IN=2h

ADMIN_PASSWORD=CONTRASEÑA_ADMINISTRADOR
```

Reemplazar:

- `CONTRASEÑA_POSTGRESQL`: contraseña asignada a `kaiju_user`.
- `CLAVE_SECRETA_JWT`: valor aleatorio, largo y privado para firmar tokens.
- `CONTRASEÑA_ADMINISTRADOR`: contraseña de al menos ocho caracteres para iniciar sesión como administrador.

Para generar una clave JWT aleatoria desde Ubuntu, se puede ejecutar:

```bash
openssl rand -hex 32
```

Copiar el resultado en `JWT_SECRET`.

Guardar el archivo con `Ctrl + O`, confirmar con `Enter` y salir con `Ctrl + X`.

**Importante:** `.env` contiene información privada y no debe publicarse en GitHub.

## 7. Crear el administrador

Con PostgreSQL configurado y las tablas creadas, ejecutar:

```bash
node scripts/crear-admin.js
```

El script registra el administrador inicial:

```text
Nombre: Administrador Kaiju
Correo: admin@kaiju.local
Rol: Administrador
```

La contraseña corresponde al valor configurado en `ADMIN_PASSWORD`.

## 8. Ejecutar el backend

Para desarrollo:

```bash
npm run dev
```

Para ejecución normal:

```bash
npm start
```

Si todo funciona correctamente, aparecerá:

```text
PostgreSQL conectado correctamente
Kaiju Backend ejecutándose en el puerto 3000
```

### 8.1. Verificar el funcionamiento

Mantener abierta la terminal donde se ejecuta Node.js.

Abrir otra terminal y ejecutar:

```bash
curl -i http://127.0.0.1:3000/api/v1/health
```

La respuesta esperada es:

```json
{
  "estado": "OK",
  "servicio": "Kaiju Backend"
}
```

### 8.2. Comprobar un endpoint protegido

Ejecutar:

```bash
curl -i http://127.0.0.1:3000/api/v1/usuarios
```

El resultado esperado, si no se proporciona un token JWT, es:

```text
HTTP/1.1 401 Unauthorized
```

Este resultado confirma que el endpoint existe y que el backend está aplicando la autenticación correspondiente.

## 9. Conexión desde Android

Para conectar Kaiju Android con este backend:

1. Ejecutar el servidor Node.js.
2. Identificar una dirección de red accesible desde el dispositivo Android.
3. Configurar `KAIJU_BACKEND_URL` en el archivo `local.properties` de Android.
4. Compilar y ejecutar la aplicación.

Ejemplo para un backend ejecutándose en una computadora de la misma red:

```properties
KAIJU_BACKEND_URL=http://IP_DEL_SERVIDOR:3000/
```

El servidor debe permitir conexiones entrantes al puerto utilizado.

Para una instancia AWS EC2, debe utilizarse una dirección pública accesible y configurar adecuadamente su grupo de seguridad.

**Seguridad:** el backend puede utilizar HTTP con cuentas ficticias en un entorno académico de pruebas. Para transmitir credenciales reales se debe configurar HTTPS.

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