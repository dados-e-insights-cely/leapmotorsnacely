# Leapmotor + cely · 2026 em influência

Site estático com senha. Senha atual: **leapnacely2026** (linha 4 do `middleware.js`).

## Publicar pela primeira vez
1. No GitHub, organização **dados-e-insights-cely** → **New repository** → nome `leapmotornacely-2026` → **Private** → **Create repository**.
2. Na tela do repositório vazio, clique em **uploading an existing file**. Arraste **os arquivos de dentro desta pasta** (index.html, middleware.js, vercel.json, package.json e a pasta assets), não a pasta de fora → **Commit changes**.
3. Na Vercel: **Add New → Project** → escolha o repositório `leapmotornacely-2026` → **Import**. Em Framework Preset, deixe **Other** → **Deploy**.
4. Espere aparecer **Ready**. Abra o endereço e teste a senha.

## Endereço leapmotor.cely.co (opcional)
1. No provedor do domínio cely.co, crie um CNAME com nome `leapmotor` apontando para `cname.vercel-dns.com`.
2. Na Vercel, no projeto: **Settings → Domains → Add** → `leapmotor.cely.co`.

## Atualizar depois
No GitHub, abra o repositório no branch **main** → **Add file → Upload files** → arraste só os arquivos que mudaram → **Commit changes**. A Vercel publica sozinha em cerca de 1 minuto.

## Trocar a senha
Edite a linha 4 do `middleware.js` e suba só esse arquivo. Todo mundo que já estava logado precisa digitar a senha nova.
