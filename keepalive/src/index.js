// Worker de Cloudflare con Cron Trigger: hace una consulta liviana a Supabase dos veces por semana
// para que el plan gratuito no pause el proyecto por inactividad.
//
// Variables (se guardan como secretos con `npx wrangler secret put`, no van en el repositorio):
//   SUPABASE_URL        https://xxxxxxxxxxxx.supabase.co
//   SUPABASE_ANON_KEY   la misma clave pública (publishable / anon) que usa la web

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(ping(env))
  },
}

async function ping(env) {
  const base = env.SUPABASE_URL?.replace(/\/+$/, '')
  if (!base || !env.SUPABASE_ANON_KEY) {
    throw new Error('Faltan SUPABASE_URL o SUPABASE_ANON_KEY. Defínelos con `npx wrangler secret put`.')
  }

  const res = await fetch(`${base}/rest/v1/projects?select=id&limit=1`, {
    headers: { apikey: env.SUPABASE_ANON_KEY },
  })
  if (!res.ok) throw new Error(`Supabase respondió ${res.status} ${res.statusText}`)

  console.log(`Ping a Supabase correcto (${res.status}).`)
}
