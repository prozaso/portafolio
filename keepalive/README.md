# Keep-alive de Supabase

El plan gratuito de Supabase **pausa el proyecto tras ~7 días sin actividad**, y cuando eso pasa la galería de la web deja de cargar. Este pequeño Worker de Cloudflare (gratis) consulta la base de datos los lunes y jueves para que eso no ocurra.

Es independiente de la web: no se compila con ella ni afecta el despliegue de Cloudflare Pages.

## Estado actual: ya desplegado

El Worker **`heliox-keepalive`** ya está publicado en la cuenta de Cloudflare (`9cf47becfe4d02bfcb07b27b89317e01`):

- URL: `https://heliox-keepalive.p-rozas-omar.workers.dev`
- Cron: `0 14 * * 1,4` (lunes y jueves a las 14:00 UTC)
- Secretos cargados en Cloudflare: `SUPABASE_URL` y `SUPABASE_ANON_KEY` (no están en el repositorio)
- Handler programado probado en local contra Supabase: `Ping a Supabase correcto (200).`

No hace falta volver a desplegarlo salvo que cambie el código del Worker, el proyecto de Supabase o la cuenta de Cloudflare.

## Reinstalar o actualizar

Desde esta carpeta (`keepalive/`):

```bash
npx wrangler login
npx wrangler deploy
npx wrangler secret put SUPABASE_URL        # pega la Project URL de Supabase
npx wrangler secret put SUPABASE_ANON_KEY   # pega la misma clave pública que usa la web
```

`wrangler login` abre el navegador para autorizar tu cuenta de Cloudflare. Los secretos quedan guardados en Cloudflare, no en este repositorio. Si solo cambiaste el código, basta con `npx wrangler deploy`; si rotas la clave pública de Supabase, vuelve a ejecutar `npx wrangler secret put SUPABASE_ANON_KEY`.

## Probarlo en local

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

Cloudflare → Workers & Pages → `heliox-keepalive` → **Observabilidad** / **Registros** (o la pestaña **Implementaciones**). Cada lunes y jueves debe aparecer una ejecución correcta. El resumen del Worker muestra `Triggers: 1` con el cron `0 14 * * 1,4`.

## Si Supabase ya está pausado

El Worker no puede reactivar un proyecto pausado: entra al dashboard de Supabase y pulsa **Restore**.
