# Heliox — web corporativa con portafolio y panel de administración

Sitio web de **Heliox** (*Energía · Ingeniería · Electromovilidad*): energía solar, electromovilidad, ingeniería y energía limpia para hogares y empresas. Incluye portafolio de proyectos con galería de imágenes y un panel de administración para publicar contenido sin tocar código.

React + Vite + Tailwind CSS + Three.js (escena 3D) + Supabase. Se publica gratis en Cloudflare Pages.

- Web pública: `/`
- Panel de administración: `/admin` (también hay un enlace discreto "Administrar" al pie)

> El correo administrador se define **una sola vez**, en la función `public.is_admin()` de `supabase/schema.sql`.
> Crea el usuario en Supabase con ese mismo correo (o cambia el correo en la función y vuelve a ejecutar el archivo).
> Recomendación: inicia sesión con un correo distinto al de contacto que se muestra en la web.

## Datos del proyecto (estado actual)

| Dato | Valor |
| --- | --- |
| Proyecto local | `C:\Users\PABLO\Desktop\Proyectos\heliox` |
| Web publicada | https://www.heliox.cl/ (dominio personalizado configurado en Cloudflare Pages; falta delegar los nameservers en NIC Chile para que quede activo) |
| URL de respaldo (Pages) | https://portafolio-9q9.pages.dev/ (hostname histórico del proyecto; sigue funcionando) |
| Panel de administración | https://www.heliox.cl/admin (o https://portafolio-9q9.pages.dev/admin mientras el DNS no esté activo) |
| Repositorio GitHub | https://github.com/prozaso/heliox (público, rama `main`; renombrado desde `prozaso/portafolio`, con descripción, sitio web y temas de Heliox) |
| Proyecto Cloudflare Pages | `heliox` (renombrado desde `portafolio`; su hostname `.pages.dev` histórico es `portafolio-9q9.pages.dev`) |
| Build command (Cloudflare) | `npm run build` |
| Output directory (Cloudflare) | `dist` |
| Variables en Cloudflare Pages | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (publishable/anon) y `SITE_URL=https://www.heliox.cl` |
| Proyecto Supabase | `Heliox` (renombrado desde `Raiz Solar`) |
| Project ref / URL | `mnfkxqjgwfdpsuiuruut` · https://mnfkxqjgwfdpsuiuruut.supabase.co |
| Correo administrador | definido en `public.is_admin()` (`supabase/schema.sql`) |
| Tabla | `public.projects` (RLS activo; `anon` solo lee, `authenticated` lee/escribe; columna `images` jsonb para varias imágenes) |
| Bucket de imágenes | `portfolio` (público, máx. 5 MB por archivo, solo imágenes) |
| Logo | Vectorial: SVG + texto en `src/components/Logo.jsx` con estilos `.logo*` en `src/index.css` (se adapta solo al modo claro/oscuro). Favicon en `public/favicon.svg`; ícono móvil en `public/apple-touch-icon.png`. |
| Imagen para compartir | `public/og-image.png` (1200×630) |
| Archivo local de credenciales | `.env` (no se sube al repo) |

**Qué ya está hecho y verificado**

- Proyecto de Supabase renombrado de `Raiz Solar` a `Heliox` (mismo Project ref `mnfkxqjgwfdpsuiuruut`).
- Usuario administrador creado en Supabase y registro público desactivado (**Allow new users to sign up** apagado).
- `supabase/schema.sql` ejecutado: tabla, columna `images` (con migración de proyectos antiguos), permisos (`grant`), políticas RLS, bucket y políticas de Storage.
- Repositorio GitHub renombrado a `prozaso/heliox` (antes `prozaso/portafolio`), con descripción, sitio web (`https://www.heliox.cl`) y temas actualizados; conectado a Cloudflare Pages con despliegue automático en cada push a `main`.
- Proyecto de Cloudflare Pages renombrado a `heliox` (antes `portafolio`) y `SITE_URL` configurado en `https://www.heliox.cl`. El despliegue con el código de Heliox ya está publicado en https://portafolio-9q9.pages.dev/ (título Heliox, `canonical`, `og:url` y `og:image` apuntando a `https://www.heliox.cl`).
- Dominio `www.heliox.cl` agregado como dominio personalizado en Cloudflare Pages. La zona DNS `heliox.cl` ya está creada en la misma cuenta de Cloudflare (nameservers asignados: `lara.ns.cloudflare.com` y `rodney.ns.cloudflare.com`) con:
  - `CNAME` `www` → `portafolio-9q9.pages.dev` (con proxy de Cloudflare).
  - `AAAA` `@` → `100::` (con proxy; registro de relleno para poder redirigir el dominio raíz).
  - Regla de redirección permanente 301 de `https://heliox.cl/*` → `https://www.heliox.cl/${1}`, conservando la ruta y la cadena de consulta.
  - **SSL/TLS → Usar siempre HTTPS** activado, para que las visitas `http://` pasen primero a HTTPS.
  - **Pendiente (requiere entrar a la cuenta del titular en NIC Chile):** en `clientes.nic.cl` → **Mis dominios** → `heliox.cl` → sección de **Servidores de nombre (DNS)**, reemplazar los servidores actuales por `lara.ns.cloudflare.com` y `rodney.ns.cloudflare.com` (sin marcar "Configurar a NIC Chile como servidor secundario") y pulsar **Actualizar datos de dominio**. El dominio figura a nombre de Erick Valdivieso en NIC Chile; cuando los nameservers se deleguen a Cloudflare, se activan la zona, el certificado HTTPS y el dominio personalizado automáticamente.
- Home de Heliox: **navbar sticky siempre visible**; hero con **escena 3D interactiva** (paneles solares, aerogenerador, sol, anillo orbital y partículas) que ocupa todo el fondo del hero sin recuadro ni bordes visibles y se inclina siguiendo el mouse; Three.js con carga diferida; secciones de servicios (Solar, Electromovilidad, Ingeniería, Energía limpia), portafolio desde Supabase con galería y sección de contacto.
- **Marca vectorial Heliox**: símbolo "H" con destello cobre y wordmark HELIOX con la X bicolor; versión clara/oscura automática y versión `reverse` para fondos oscuros (hero, pie de página, 404).
- **Modo claro/oscuro seleccionable** con un botón en la barra superior (y en `/admin`). La primera vez sigue el modo del sistema y después recuerda la elección; un script en `index.html` evita el destello del tema equivocado. En modo claro la web declara `color-scheme: only light` para que Brave/Chrome no inviertan por su cuenta los colores diseñados a mano.
- Panel `/admin`: crear, editar y eliminar proyectos; cada proyecto exige **mínimo 1 imagen y no tiene límite máximo** (se pueden seleccionar varias a la vez y agregar más tandas; se comprimen a WebP y se generan versión completa de 1600 px + miniatura de 800 px; se pueden quitar antes de guardar y las eliminadas se borran de Storage). En la web pública se muestran como carrusel con flechas, contador y puntos (los puntos se ocultan si hay más de 8 imágenes).
- Página 404 propia con `noindex`, `public/robots.txt`, cabeceras de seguridad y caché en `public/_headers` y `public/_redirects` para que `/admin` funcione al entrar directo o recargar en producción.
- `keepalive/` incluye el Worker `heliox-keepalive`, ya desplegado en Cloudflare (`https://heliox-keepalive.p-rozas-omar.workers.dev`, cuenta `9cf47becfe4d02bfcb07b27b89317e01`) con sus secretos `SUPABASE_URL` y `SUPABASE_ANON_KEY` cargados y el cron `0 14 * * 1,4` (lunes y jueves 14:00 UTC) activo, para evitar que Supabase pause el proyecto por inactividad. Prueba local del handler programado: `Ping a Supabase correcto (200).`
- Probado en local: build de producción, portada, escena 3D con movimiento según el mouse, proyectos desde Supabase, `/admin` y diseño móvil.

**Cómo actualizar**

- **Contenido (proyectos e imágenes):** se gestiona desde `/admin`; no requiere volver a desplegar. Cada proyecto debe tener al menos 1 imagen; no hay límite máximo.
- **Textos y datos de la web:** edita `src/config.js` (nombre, slogan, título, bio, correo, redes, WhatsApp y los 4 servicios). Ya está configurado con los datos de Heliox; ajusta el correo o los textos que quieras.
- **Logo:** es vectorial. El símbolo y el texto están en `src/components/Logo.jsx` y los colores en las clases `.logo*` de `src/index.css` (incluida la variante de modo oscuro y `logo-reverse`). El favicon es `public/favicon.svg`; si cambias el logo, actualiza también `public/apple-touch-icon.png` y `public/og-image.png`.
- **Cambios de código o configuración:** haz commit y push a `main` (repositorio `prozaso/heliox`); Cloudflare Pages reconstruye y publica solo (1–2 minutos).
- **Cambios de esquema o permisos en Supabase:** edita `supabase/schema.sql` y vuelve a ejecutarlo completo en el SQL Editor (es idempotente; incluye la columna `images` y la migración de proyectos con una sola imagen).
- **Dominio propio (`www.heliox.cl`):** ya está agregado en Cloudflare Pages → proyecto `heliox` → **Dominios personalizados**, y `SITE_URL` vale `https://www.heliox.cl`. En Cloudflare ya existen el CNAME de `www` y la redirección 301 de `heliox.cl` a `www.heliox.cl`. **Falta un solo paso:** delegar `heliox.cl` a Cloudflare cambiando sus servidores de nombres en NIC Chile a `lara.ns.cloudflare.com` y `rodney.ns.cloudflare.com` (ver detalle en "Datos del proyecto").

## Antes de empezar

- Node.js 20 o superior (`node --version`).
- Una cuenta gratis en https://supabase.com.
- Una cuenta gratis en https://dash.cloudflare.com (solo para publicar).

## 1. Supabase (una sola vez, ~10 minutos)

> El proyecto de Supabase (`mnfkxqjgwfdpsuiuruut`) ya está creado y configurado. Esta sección sirve para recrearlo desde cero o entender qué hay que ejecutar si algo cambia.

### 1.1 Crear el proyecto

1. Entra a https://supabase.com/dashboard y pulsa **New project**.
2. Elige organización, nombre y una contraseña para la base de datos (guárdala).
3. Región: si estás en Chile, **South America (São Paulo)** suele dar menor latencia.
4. Espera 1–2 minutos hasta que el proyecto termine de crearse.

### 1.2 Crear tu usuario administrador

1. Menú lateral: **Authentication → Users → Add user → Create new user**.
2. Escribe el correo administrador (el mismo que está en `public.is_admin()` de `supabase/schema.sql`) y una contraseña larga y única.
3. Marca **Auto Confirm User** (si no lo marcas, el usuario queda pendiente y no podrá iniciar sesión).
4. Después ve a **Authentication → Sign In / Providers** (en algunas cuentas aparece como **Providers**) → **Email** y desactiva **Allow new users to sign up**. Guarda.

### 1.3 Ejecutar el esquema SQL

1. Menú lateral: **SQL Editor → New query**.
2. Abre `supabase/schema.sql`, copia **todo** su contenido y pégalo en el editor.
3. Pulsa **Run**. Debe responder `Success. No rows returned`.
4. Puedes volver a ejecutarlo cuando quieras: el script borra y recrea las políticas, así que no falla por "policy already exists".

Esto crea (o actualiza) la tabla `projects` con la columna `images` para varias imágenes por proyecto, las políticas de seguridad (RLS) y el bucket público `portfolio` para las imágenes (máx. 5 MB y solo WebP/JPEG/PNG). Si ya tenías proyectos antiguos con una sola imagen (`image_path` / `image_url`), el script los migra automáticamente al arreglo `images`.

Si prefieres usar otro correo administrador, reemplaza `p.rozas.omar@gmail.com` en `supabase/schema.sql` (aparece **1 vez**, dentro de la función `public.is_admin()`) y vuelve a ejecutar el script.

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
SITE_URL=https://www.heliox.cl
```

El archivo `.env` está en `.gitignore`: no se sube a GitHub. En este equipo `.env` ya existe con los datos del proyecto `mnfkxqjgwfdpsuiuruut`.

## 2. Ejecutar en local

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (normalmente http://localhost:5173/).

- `/` muestra la web de Heliox: hero 3D interactivo, servicios, proyectos publicados y contacto. La escena 3D reacciona al mover el mouse por la ventana.
- `/admin` muestra el panel: inicia sesión con el correo y contraseña del paso 1.2 y publica un proyecto de prueba. Debes agregar **al menos 1 imagen**; puedes seleccionar varias a la vez y sumar más tandas sin límite.
- El botón de sol/luna en la barra superior cambia entre modo claro y oscuro.
- Si acabas de crear o cambiar `.env` y no lo toma, detén el servidor (`Ctrl + C`) y ejecuta `npm run dev` de nuevo.

Personaliza los textos en `src/config.js`: nombre, slogan, título, biografía, correo, redes, WhatsApp y los 4 servicios. El logo vectorial está en `src/components/Logo.jsx` y `src/index.css`.

Para probar la versión de producción:

```bash
npm run build
npm run preview
```

## 3. Publicar en Cloudflare Pages

> **Estado actual:** el repositorio `prozaso/heliox` ya está conectado al proyecto `heliox` de Cloudflare Pages (rama `main`, comando `npm run build`, salida `dist`, hostname histórico `portafolio-9q9.pages.dev`) con las variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `SITE_URL=https://www.heliox.cl`. Cada push a `main` publica solo en https://portafolio-9q9.pages.dev/. El dominio personalizado `www.heliox.cl` ya está agregado al proyecto; en Cloudflare ya están creados el CNAME de `www` y la redirección desde `heliox.cl`. Solo falta cambiar los nameservers de `heliox.cl` en NIC Chile a `lara.ns.cloudflare.com` y `rodney.ns.cloudflare.com`.

Pasos para recrearlo desde cero o en otra cuenta:

1. Sube el proyecto a un repositorio de GitHub. Verifica que `.env` **no** aparezca en el repo (está en `.gitignore`).
2. En Cloudflare entra a **Workers & Pages → Crear aplicación → Desde repositorio Git**.
   - Si aparece el asistente nuevo de Workers, pulsa el enlace **«Continúa en Pages»** (flujo heredado de Pages) o entra directo a `https://dash.cloudflare.com/<id-de-tu-cuenta>/pages/new/provider/github`.
   - Autoriza GitHub si lo pide y elige el repositorio.
3. En **Configurar compilaciones e implementaciones** completa:
   - Nombre del proyecto: el que elijas (por ejemplo `heliox`); la URL quedará como `https://<nombre>.pages.dev`
   - Rama de producción: `main`
   - Comando de compilación: `npm run build`
   - Directorio de salida: `dist`
   - Directorio raíz: déjalo vacío.
4. Despliega **Variables de entorno (avanzado) → Agregar variable** y crea estas tres:
   - `VITE_SUPABASE_URL` = tu Project URL
   - `VITE_SUPABASE_ANON_KEY` = tu anon/publishable key
   - `SITE_URL` = `https://www.heliox.cl`
5. Pulsa **Guardar e implementar** y espera a que la implementación termine (1–2 minutos).
6. En **Dominios personalizados** agrega `www.heliox.cl`. Luego apunta el DNS a Cloudflare Pages: la forma recomendada es crear la zona `heliox.cl` en Cloudflare y delegar el dominio desde NIC Chile cambiando sus servidores de nombres a los dos que asigne Cloudflare (hoy `lara.ns.cloudflare.com` y `rodney.ns.cloudflare.com`), con un `CNAME` `www` → `<proyecto>.pages.dev` y una regla de redirección 301 de `heliox.cl` a `www.heliox.cl`. También funciona un `CNAME` `www` → `<proyecto>.pages.dev` creado directamente en el proveedor DNS. Después pulsa **Revisa los registros DNS** en Cloudflare Pages.

El archivo `public/_redirects` ya está incluido para que `/admin` funcione también al entrar directo o recargar la página en Cloudflare Pages. No lo borres.

Los proyectos que publiques desde `/admin` se guardan en Supabase: no necesitas volver a desplegar para actualizar el contenido.

## 4. Solución de problemas

| Qué ves | Causa probable | Cómo arreglarlo |
| --- | --- | --- |
| "Falta conectar Supabase. Revisa el archivo .env" | No existe `.env`, los nombres de las variables están mal escritos o el servidor no se reinició. | Verifica que `.env` esté en la raíz del proyecto y se llame exactamente `.env`, con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Reinicia `npm run dev`. |
| La galería dice "Estamos actualizando nuestra galería." (en local verás además un aviso rojo) | No ejecutaste `schema.sql` en ese proyecto de Supabase, la URL/clave es de otro proyecto, el proyecto está pausado o faltan permisos (`permission denied for table projects`). | Ejecuta `supabase/schema.sql` completo en el SQL Editor del proyecto correcto (incluye los `grant` necesarios). Si está pausado, pulsa **Restore** en el dashboard de Supabase. |
| En `/admin`: "Correo o contraseña incorrectos." | El usuario no existe, no está confirmado o la contraseña no coincide. | Revisa **Authentication → Users**; crea el usuario con **Auto Confirm User** o restablece su contraseña. |
| "No se pudo guardar. ¿Tu sesión sigue activa?" | La sesión expiró, el correo no coincide con las políticas de `schema.sql` o falta la columna `images` (esquema antiguo). | Inicia sesión de nuevo, usa el correo correcto o vuelve a ejecutar `supabase/schema.sql` completo. |
| "Agrega al menos una imagen del proyecto." | Intentaste publicar o guardar sin imágenes. | Selecciona al menos una imagen; el mínimo es 1 y no hay máximo. |
| "No se pudo subir una de las imágenes." | Falta el bucket `portfolio`, la política de subida o el archivo no es una imagen válida para el navegador. | Vuelve a ejecutar `supabase/schema.sql` completo y usa archivos JPG, PNG o WebP. |
| "No se pudo eliminar." | Faltan políticas de borrado en Storage o en `projects`. | Vuelve a ejecutar `supabase/schema.sql` completo. |
| El navegador oscurece las secciones blancas en modo claro | Modo oscuro forzado de Brave/Chrome sobre una versión antigua en caché. | La web declara `color-scheme: only light` en modo claro y tiene su propio botón de modo oscuro; recarga con `Ctrl + F5` o desactiva el modo oscuro forzado del navegador. |
| Error de política "already exists" en SQL Editor | Ejecutaste una versión antigua del script. | Usa el `supabase/schema.sql` actual, que elimina cada política antes de crearla. |
| El puerto 5173 está ocupado | Ya hay otro proceso usándolo. | Vite usará automáticamente el siguiente puerto; revisa la URL que imprime la terminal. |

## Importante: el plan gratuito de Supabase pausa proyectos inactivos

Si el proyecto no recibe actividad durante ~7 días, Supabase lo pausa y el portafolio deja de cargar
hasta que lo reactives a mano desde el dashboard (**Restore**). Para evitarlo ya está desplegado el Worker
`heliox-keepalive` (gratis) en la cuenta de Cloudflare, que consulta la base de datos los lunes y jueves
a las 14:00 UTC (`0 14 * * 1,4`); los detalles para reinstalarlo o revisarlo están en `keepalive/README.md`.
Si Supabase falla, los visitantes ven un texto neutro ("Estamos actualizando nuestra galería.") en vez de un error.

## Mantenimiento

- **Dominio `www.heliox.cl`:** la variable de entorno `SITE_URL` en Cloudflare Pages vale `https://www.heliox.cl` (y es también el valor por defecto en `vite.config.js`), así que `og:image`, `og:url` y `canonical` de `index.html` apuntan solos a ese dominio. Si algún día cambias de dominio, actualiza `SITE_URL` en Cloudflare Pages y vuelve a desplegar.
- **DNS de `heliox.cl`:** la zona `heliox.cl` está en Cloudflare con nameservers `lara.ns.cloudflare.com` y `rodney.ns.cloudflare.com`. Falta delegarla en NIC Chile (cuenta del titular) cambiando los servidores de nombre por esos dos. Una vez activa la zona, Cloudflare sirve `www.heliox.cl` mediante el `CNAME` `www` → `portafolio-9q9.pages.dev` y redirige `heliox.cl` → `https://www.heliox.cl` con una regla 301. Si alguna vez cambias el hostname `.pages.dev` o el dominio, actualiza el `CNAME` y la regla de redirección en la zona `heliox.cl`.
- **Vista previa al compartir (WhatsApp, redes):** usa `public/og-image.png` (1200×630). Si la cambias, WhatsApp puede seguir mostrando la anterior unos días por su caché.
- **WhatsApp:** en `src/config.js` completa `whatsapp` con el número y el código de país, sin "+" ni espacios (por ejemplo `'56912345678'`). Mientras esté vacío, el botón no se muestra.
- **Cabeceras de seguridad y caché:** `public/_headers` (Cloudflare Pages). El panel `/admin` lleva `noindex`.
- **Imágenes:** cada foto nueva se guarda en dos tamaños (1600 px y 800 px) y el navegador elige el adecuado; los proyectos antiguos siguen funcionando con una sola versión. El bucket solo acepta imágenes de hasta 5 MB (se aplica al ejecutar `supabase/schema.sql`).
- **Correo administrador:** está en `public.is_admin()` de `supabase/schema.sql`. Si lo cambias, vuelve a ejecutar el archivo completo.
- **Direcciones inexistentes:** muestran una página 404 propia (con `noindex`).
- **Modo oscuro:** los colores son variables en `src/index.css`; los del modo oscuro están en `:root[data-theme='dark']`. Para ajustar un color de la web, cambia la variable en vez de las clases de cada componente. El logo toma sus colores de `.logo`, `.logo-reverse` y `:root[data-theme='dark'] .logo`.
