# Keep-alive de Supabase

El plan gratuito de Supabase **pausa el proyecto tras ~7 días sin actividad**, y cuando eso pasa la galería de la web deja de cargar. Este pequeño Worker de Cloudflare (gratis) consulta la base de datos los lunes y jueves para que eso no ocurra.

Es independiente de la web: no se compila con ella ni afecta el despliegue de Cloudflare Pages.

## Instalación (una sola vez, ~3 minutos)

Desde esta carpeta (`keepalive/`):

```bash
npx wrangler login
npx wrangler deploy
npx wrangler secret put SUPABASE_URL        # pega la Project URL de Supabase
npx wrangler secret put SUPABASE_ANON_KEY   # pega la misma clave pública que usa la web
```

`wrangler login` abre el navegador para autorizar tu cuenta de Cloudflare. Los secretos quedan guardados en Cloudflare, no en este repositorio.

## Probarlo

```bash
npx wrangler dev --test-scheduled
# en otra terminal:
curl "http://localhost:8787/__scheduled"
```

Debe imprimir `Ping a Supabase correcto (200).`. Para `wrangler dev` crea un archivo `.dev.vars` (está en `.gitignore`) con:

```
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=tu-clave-publica
```

## Ver que sigue funcionando

Cloudflare → Workers & Pages → `heliox-keepalive` → pestaña **Logs** / **Observability**. Cada lunes y jueves debe aparecer una ejecución correcta.

## Si Supabase ya está pausado

El Worker no puede reactivar un proyecto pausado: entra al dashboard de Supabase y pulsa **Restore**.
