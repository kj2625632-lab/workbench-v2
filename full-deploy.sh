#!/bin/bash
# COMPLETE deploy: SPA static (Caddy /opt/preview) + Next API + pages
echo '=== Downloading ALL files ==='
cd /opt/wb
B=https://raw.githubusercontent.com/kj2625632-lab/workbench-v2/main

# SPA static files
mkdir -p public
for f in index.html views.js main.js data.js ui.js admin.js; do
  curl -sL $B/public/$f -o public/$f
done

# Caddy serves static from /opt/preview — must copy there
mkdir -p /opt/preview
cp -f public/index.html public/views.js public/main.js public/data.js public/ui.js public/admin.js /opt/preview/

# Frontend pages (Next)
curl -sL $B/app/layout.tsx -o app/layout.tsx
curl -sL $B/app/page.tsx -o app/page.tsx
for d in image chat video storyboard reverse assets tts; do mkdir -p app/$d; curl -sL $B/app/$d/page.tsx -o app/$d/page.tsx; done

# API routes
for d in chat generate generate/batch reverse storyboard/parse video/generate models tts admin/deploy admin/settings payment/create payment/notify; do
  mkdir -p app/api/$d
  curl -sL $B/app/api/$d/route.ts -o app/api/$d/route.ts
done

# lib
mkdir -p lib
curl -sL $B/lib/api-config.ts -o lib/api-config.ts

echo '=== SPA files in /opt/preview ==='
ls -la /opt/preview/*.js /opt/preview/*.html 2>/dev/null
echo -n 'viewTts count: '; grep -c viewTts /opt/preview/views.js 2>/dev/null

echo '=== Building ==='
npx next build 2>&1 | tail -15
echo '=== Restarting ==='
fuser -k 3000/tcp 2>/dev/null
sleep 2
nohup node node_modules/next/dist/bin/next start -p 3000 > /tmp/wb.log 2>&1 &
sleep 5
echo '=== Testing ==='
echo -n 'SPA views.js: '; curl -s -o /dev/null -w '%{http_code} %{size_download}' http://localhost:3000/views.js
echo ''
echo -n 'preview views: '; curl -s -o /dev/null -w '%{http_code} %{size_download}' --resolve superbaokuan.com:80:127.0.0.1 http://superbaokuan.com/views.js
echo ''
echo -n 'API models: '; curl -s http://localhost:3000/api/models | head -c 80
echo ''
echo -n 'TTS route: '; curl -s -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/tts -H 'Content-Type: application/json' -d '{"text":"hi"}'
echo ''
echo 'COMPLETE_DEPLOY_DONE'
echo 'Frontend: https://superbaokuan.com'