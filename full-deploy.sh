#!/bin/bash
# COMPLETE deploy: SPA static + Next API + pages
echo '=== Downloading ALL files ==='
cd /opt/wb
B=https://raw.githubusercontent.com/kj2625632-lab/workbench-v2/main

# SPA static files (served at site root)
mkdir -p public
for f in index.html views.js main.js data.js ui.js admin.js; do
  curl -sL $B/public/$f -o public/$f
done
# also copy SPA to project root for Next public if structure differs
for f in index.html views.js main.js data.js ui.js admin.js; do
  cp -f public/$f ./$f 2>/dev/null || true
done

# Frontend pages
curl -sL $B/app/layout.tsx -o app/layout.tsx
curl -sL $B/app/page.tsx -o app/page.tsx
for d in image chat video storyboard reverse assets tts; do mkdir -p app/$d; curl -sL $B/app/$d/page.tsx -o app/$d/page.tsx; done

# Admin pages
mkdir -p app/admin/users app/admin/orders app/admin/pricing app/admin/api
curl -sL $B/app/admin/layout.tsx -o app/admin/layout.tsx
curl -sL $B/app/admin/page.tsx -o app/admin/page.tsx
curl -sL $B/app/admin/users/page.tsx -o app/admin/users/page.tsx
curl -sL $B/app/admin/orders/page.tsx -o app/admin/orders/page.tsx
curl -sL $B/app/admin/pricing/page.tsx -o app/admin/pricing/page.tsx
curl -sL $B/app/admin/api/page.tsx -o app/admin/api/page.tsx

# Components
mkdir -p components
curl -sL $B/components/client-shell.tsx -o components/client-shell.tsx
curl -sL $B/components/auth-guard.tsx -o components/auth-guard.tsx 2>/dev/null || true

# API routes
for d in chat generate generate/batch reverse storyboard/parse video/generate models tts admin/deploy; do
  mkdir -p app/api/$d
  curl -sL $B/app/api/$d/route.ts -o app/api/$d/route.ts
done

# lib
mkdir -p lib
curl -sL $B/lib/api-config.ts -o lib/api-config.ts

echo '=== SPA files ==='
ls -la public/*.js public/*.html 2>/dev/null | head -20

echo '=== Building ==='
npx next build 2>&1 | tail -25
echo '=== Restarting ==='
fuser -k 3000/tcp 2>/dev/null
sleep 2
nohup node node_modules/next/dist/bin/next start -p 3000 > /tmp/wb.log 2>&1 &
sleep 5
echo '=== Testing ==='
echo -n 'SPA views.js: '; curl -s -o /dev/null -w '%{http_code} %{size_download}' http://localhost:3000/views.js
echo ''
echo -n 'SPA index: '; curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/
echo ''
echo -n 'API models: '; curl -s http://localhost:3000/api/models | head -c 80
echo ''
echo -n 'TTS route: '; curl -s -o /dev/null -w '%{http_code}' -X POST http://localhost:3000/api/tts -H 'Content-Type: application/json' -d '{}'
echo ''
echo -n 'Chat page: '; curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/chat
echo ''
echo -n 'Image page: '; curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/image
echo ''
echo -n 'TTS page: '; curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/tts
echo ''
echo 'COMPLETE_DEPLOY_DONE'
echo 'Frontend: https://superbaokuan.com'
echo 'Admin: https://superbaokuan.com/admin'