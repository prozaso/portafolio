# Portafolio simple con panel de administración

React + Vite + Tailwind + Supabase. Se publica gratis en Cloudflare Pages.

- Web pública: `/`
- Panel de administración: `/admin` (también hay un enlace discreto "Administrar" al pie)

> Correo administrador ya configurado en `supabase/schema.sql`: **p.rozas.omar@gmail.com**.
> Crea el usuario en Supabase con ese mismo correo o cambia el correo en las 5 políticas del archivo antes de ejecutarlo.

## Datos del proyecto (estado actual)

| Dato | Valor |
| --- | --- |
| Web publicada | https://portafolio-9q9.pages.dev/ |
| Panel de administración | https://portafolio-9q9.pages.dev/admin |
| Repositorio GitHub | https://github.com/prozaso/portafolio (público, rama `main`) |
| Proyecto Cloudflare Pages | `portafolio` |
| Build command (Cloudflare) | `npm run build` |
| Output directory (Cloudflare) | `dist` |
| Variables en Cloudflare Pages | `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (publishable key) |
| Proyecto Supabase | Raiz Solar (organización Skois Org) |
| Project ref / URL | `mnfkxqjgwfdpsuiuruut` · https://mnfkxqjgwfdpsuiuruut.supabase.co |
| Correo administrador | p.rozas.omar@gmail.com |
| Tabla | `public.projects` (RLS activo; `anon` solo lee, `authenticated` lee/escribe) |
| Bucket de imágenes | `portfolio` (público) |
| Archivo local de credenciales | `.env` (no se sube al repo) |

**Qué ya está hecho y verificado**

- Usuario administrador creado en Supabase y registro público desactivado (**Allow new users to sign up** apagado).
- `supabase/schema.sql` ejecutado: tabla, permisos (`grant`), políticas RLS, bucket y políticas de Storage.
- Repositorio GitHub conectado a Cloudflare Pages con despliegue automático en cada push a `main`.
- `public/_redirects` incluido para que `/admin` funcione al entrar directo o recargar en producción.
- Probado en local y en producción: la web lee los proyectos desde Supabase y `/admin` muestra el ingreso.

**Cómo actualizar**

- **Contenido (proyectos e imágenes):** se gestiona desde `/admin`; no requiere volver a desplegar.
- **Textos y datos personales de la web:** edita `src/config.js` (nombre, título, bio, correo y redes). Sigue con los textos de ejemplo "Tu Nombre" y "hola@tudominio.cl".
- **Cambios de código o configuración:** haz commit y push a `main`; Cloudflare Pages reconstruye y publica solo (1–2 minutos).
- **Cambios de esquema o permisos en Supabase:** edita `supabase/schema.sql` y vuelve a ejecutarlo completo en el SQL Editor (es idempotente).
- **Dominio propio (`.cl`):** pendiente; se agrega en Cloudflare Pages → proyecto `portafolio` → **Dominios personalizados**.

## Antes de empezar

- Node.js 20 o superior (`node --version`).
- Una cuenta gratis en https://supabase.com.
- Una cuenta gratis en https://dash.cloudflare.com (solo para publicar).

## 1. Supabase (una sola vez, ~10 minutos)

### 1.1 Crear el proyecto

1. Entra a https://supabase.com/dashboard y pulsa **New project**.
2. Elige organización, nombre y una contraseña para la base de datos (guárdala).
3. Región: si estás en Chile, **South America (São Paulo)** suele dar menor latencia.
4. Espera 1–2 minutos hasta que el proyecto termine de crearse.

### 1.2 Crear tu usuario administrador

1. Menú lateral: **Authentication → Users → Add user → Create new user**.
2. Escribe el correo **p.rozas.omar@gmail.com** y una contraseña.
3. Marca **Auto Confirm User** (si no lo marcas, el usuario queda pendiente y no podrá iniciar sesión).
4. Después ve a **Authentication → Sign In / Providers** (en algunas cuentas aparece como **Providers**) → **Email** y desactiva **Allow new users to sign up**. Guarda.

### 1.3 Ejecutar el esquema SQL

1. Menú lateral: **SQL Editor → New query**.
2. Abre `supabase/schema.sql`, copia **todo** su contenido y pégalo en el editor.
3. Pulsa **Run**. Debe responder `Success. No rows returned`.
4. Puedes volver a ejecutarlo cuando quieras: el script ahora borra y recrea las políticas, así que no falla por "policy already exists".

Esto crea la tabla `projects`, las políticas de seguridad (RLS) y el bucket público `portfolio` para las imágenes.

Si prefieres usar otro correo administrador, reemplaza `p.rozas.omar@gmail.com` en `supabase/schema.sql` (aparece **5 veces** en las políticas) y vuelve a ejecutar el script.

### 1.4 Copiar la Project URL y la clave pública

Supabase cambió los nombres del menú; según la fecha de tu cuenta verás una de estas dos rutas:

**Project URL**
- **Project Settings** (ícono de engranaje abajo a la izquierda) → **Data API** → **Project URL**. Se ve así: `https://xxxxxxxxxxxx.supabase.co`
- En cuentas antiguas: **Project Settings → API → Project URL**.
- Atajo: el botón **Connect** (arriba en el proyecto) también muestra la Project URL.

**Clave pública**
- **Project Settings → API Keys**.
- Si aparece una **Publishable key** (`sb_publishable_...`), esa sirve.
- Si prefieres la clásica **anon public** (`eyJhbGciOi...`), está en **Project Settings → API Keys → Legacy anon, service_role API keys → Reveal/Copy** (o en cuentas antiguas: **Project Settings → API → anon public**).

> **Importante:** usa solo la clave **anon public** o **publishable**. Nunca uses `service_role` ni `secret`: esas se saltan las políticas de seguridad.
> La Project URL y la clave pública son públicas por diseño; la seguridad la dan las políticas RLS.

### 1.5 Crear el archivo `.env`

En la carpeta del proyecto, copia `.env.example` y renómbralo a `.env`:

- **PowerShell (Windows):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **Git Bash / macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

Edita `.env` y pega tus datos reales (sin comillas, sin espacios alrededor del `=` y sin `/` al final de la URL):

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...o-sb_publishable_...
```

El archivo `.env` está en `.gitignore`: no se sube a GitHub.

## 2. Ejecutar en local

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (normalmente http://localhost:5173/).

- `/` muestra tu portafolio.
- `/admin` muestra el panel: inicia sesión con el correo y contraseña del paso 1.2 y publica un proyecto de prueba (título + imagen).
- Si acabas de crear o cambiar `.env` y no lo toma, detén el servidor (`Ctrl + C`) y ejecuta `npm run dev` de nuevo.

Personaliza tus datos en `src/config.js`: nombre, título, biografía, correo de contacto y enlaces de redes.

## 3. Publicar en Cloudflare Pages

1. Sube el proyecto a un repositorio de GitHub. Verifica que `.env` **no** aparezca en el repo (está en `.gitignore`).
2. En Cloudflare entra a **Workers & Pages → Crear aplicación → Desde repositorio Git**.
   - Si aparece el asistente nuevo de Workers, pulsa el enlace **«Continúa en Pages»** (flujo heredado de Pages) o entra directo a `https://dash.cloudflare.com/<id-de-tu-cuenta>/pages/new/provider/github`.
   - Autoriza GitHub si lo pide (puedes dar acceso solo al repositorio del portafolio) y elige el repositorio.
3. En **Configurar compilaciones e implementaciones** completa:
   - Nombre del proyecto: `portafolio` (la URL quedará como `https://<nombre>.pages.dev`)
   - Rama de producción: `main`
   - Comando de compilación: `npm run build`
   - Directorio de salida: `dist`
   - Directorio raíz: déjalo vacío.
4. Despliega **Variables de entorno (avanzado) → Agregar variable** y crea estas dos:
   - `VITE_SUPABASE_URL` = tu Project URL
   - `VITE_SUPABASE_ANON_KEY` = tu anon/publishable key
5. Pulsa **Guardar e implementar** y espera a que la implementación termine (1–2 minutos).
6. Cuando quieras usar tu dominio `.cl`, agrégalo en la pestaña **Dominios personalizados** del proyecto en Pages.

El archivo `public/_redirects` ya está incluido para que `/admin` funcione también al entrar directo o recargar la página en Cloudflare Pages. No lo borres.

Los proyectos que publiques desde `/admin` se guardan en Supabase: no necesitas volver a desplegar para actualizar el contenido.

## 4. Solución de problemas

| Qué ves | Causa probable | Cómo arreglarlo |
| --- | --- | --- |
| "Falta conectar Supabase. Revisa el archivo .env" | No existe `.env`, los nombres de las variables están mal escritos o el servidor no se reinició. | Verifica que `.env` esté en la raíz del proyecto y se llame exactamente `.env`, con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Reinicia `npm run dev`. |
| "No se pudieron cargar los proyectos." | No ejecutaste `schema.sql` en ese proyecto de Supabase, la URL/clave es de otro proyecto, el proyecto está pausado o faltan permisos (`permission denied for table projects`). | Ejecuta `supabase/schema.sql` completo en el SQL Editor del proyecto correcto (incluye los `grant` necesarios). Si está pausado, pulsa **Restore** en el dashboard de Supabase. |
| En `/admin`: "Correo o contraseña incorrectos." | El usuario no existe, no está confirmado o la contraseña no coincide. | Revisa **Authentication → Users**; crea el usuario con **Auto Confirm User** o restablece su contraseña. |
| "No se pudo guardar. ¿Tu sesión sigue activa?" | El correo con el que iniciaste sesión no coincide con el correo de las políticas de `schema.sql`. | Usa el correo correcto o actualiza el correo en `supabase/schema.sql` (5 veces) y vuelve a ejecutar el script. |
| "No se pudo subir la imagen." | Falta el bucket `portfolio` o la política de subida. | Vuelve a ejecutar `supabase/schema.sql` completo (es seguro repetirlo). |
| "No se pudo eliminar." | Faltan políticas de borrado en Storage o en `projects`. | Vuelve a ejecutar `supabase/schema.sql` completo. |
| Error de política "already exists" en SQL Editor | Ejecutaste una versión antigua del script. | Usa el `supabase/schema.sql` actual, que elimina cada política antes de crearla. |
| El puerto 5173 está ocupado | Ya hay otro proceso usándolo. | Vite usará automáticamente el siguiente puerto; revisa la URL que imprime la terminal. |

## Importante: el plan gratuito de Supabase pausa proyectos inactivos

Si el proyecto no recibe actividad durante ~7 días, Supabase lo pausa y el portafolio deja de cargar
hasta que lo reactives a mano desde el dashboard (**Restore**). Si la web recibe visitas regulares
esto rara vez pasa; si no, programa un ping semanal (por ejemplo, un GitHub Action con cron que haga
una consulta a la API) o pasa al plan Pro.
