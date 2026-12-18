// Proteção por senha (Vercel Routing Middleware).
// Para trocar a senha, edite a linha abaixo e suba só este arquivo no GitHub.
const PASSWORD = 'leapnacely2026';
export const config = { matcher: ['/((?!assets/cely).*)'] };

const COOKIE = 'leap_auth';
async function token(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cely-leap-2026:' + pw));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const next = () => new Response(null, { headers: { 'x-middleware-next': '1' } });

function page(err) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Leapmotor + cely · 2026 em influência</title>
<style>
@font-face{font-family:'Fira Sans';src:url(https://cdn.jsdelivr.net/npm/@fontsource/fira-sans@5/files/fira-sans-latin-300-normal.woff2) format('woff2');font-weight:300}
@font-face{font-family:'Fira Sans';src:url(https://cdn.jsdelivr.net/npm/@fontsource/fira-sans@5/files/fira-sans-latin-500-normal.woff2) format('woff2');font-weight:500}
@font-face{font-family:'Archivo';src:url(https://cdn.jsdelivr.net/npm/@fontsource-variable/archivo@5/files/archivo-latin-wdth-normal.woff2) format('woff2');font-weight:100 900;font-stretch:62% 125%}
*{box-sizing:border-box;margin:0}body{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0E0E10;font-family:'Fira Sans',system-ui,sans-serif;padding:16px}
.box{background:#fff;border-radius:22px;padding:32px;width:100%;max-width:390px;box-shadow:0 20px 60px rgba(0,0,0,.4)}
.brand{display:flex;align-items:center;gap:14px;margin-bottom:26px}.brand img{height:34px}.brand span{color:#9DA1AC;font-weight:500}
.leap{font-family:'Archivo',sans-serif;font-stretch:125%;font-weight:600;letter-spacing:.24em;font-size:12px;color:#0E0E10;display:flex;align-items:center;gap:8px}
.leap i{width:15px;height:15px;background:#0E0E10;clip-path:polygon(30% 0,100% 0,100% 70%,70% 100%,0 100%,0 30%)}
h1{font-family:'Archivo',sans-serif;font-stretch:125%;text-transform:uppercase;font-size:20px;font-weight:700;color:#0E0E10;line-height:1.1}
p{font-size:14px;color:#5B5F6E;margin:8px 0 20px;font-weight:300}
input{width:100%;font:400 15px 'Fira Sans';padding:12px 14px;border:1px solid #E4E4E1;border-radius:12px;margin-bottom:12px}
button{width:100%;font:500 15px 'Fira Sans';padding:12px;border:0;border-radius:12px;background:#0E0E10;color:#fff;cursor:pointer}button:hover{background:#6637C5}
.err{color:#D64550;font-size:13px;font-weight:500;margin:-4px 0 12px}
</style></head><body><form class="box" method="POST" action="/login">
<div class="brand"><img src="/assets/cely-roxo.svg" alt="cely"><span>×</span><span class="leap"><i></i>LEAPMOTOR</span></div>
<h1>2026 em influência</h1><p>Conteúdo confidencial. Digite a senha para entrar.</p>
${err ? '<div class="err">Senha incorreta. Tente novamente.</div>' : ''}
<input type="password" name="senha" placeholder="Senha" autocomplete="current-password" autofocus required>
<button type="submit">Entrar</button></form></body></html>`;
}
const html = (body, status = 401, extra = {}) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...extra } });

export default async function middleware(req) {
  const pw = PASSWORD;
  const url = new URL(req.url);
  if (!pw) return html('Senha não configurada.', 503);
  const good = await token(pw);
  if (url.pathname === '/login' && req.method === 'POST') {
    const form = await req.formData();
    if (String(form.get('senha') || '') === pw) {
      return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': `${COOKIE}=${good}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000` } });
    }
    return html(page(true));
  }
  if (url.pathname === '/logout') {
    return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0` } });
  }
  const cookie = (req.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='));
  if (cookie && cookie.slice(COOKIE.length + 1) === good) return next();
  return html(page(false));
}
