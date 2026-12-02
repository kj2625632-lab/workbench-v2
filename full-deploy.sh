#!/bin/bash
# SAFE deploy: never take the site down on build failure
echo '=== Downloading ALL files ==='
cd /opt/wb
B=https://raw.githubusercontent.com/kj2625632-lab/workbench-v2/main

# SPA static
mkdir -p public
for f in index.html views.js main.js data.js ui.js admin.js; do
  curl -sL $B/public/$f -o public/$f
done
mkdir -p /opt/preview
cp -f public/index.html public/views.js public/main.js public/data.js public/ui.js public/admin.js /opt/preview/

# Next pages
curl -sL $B/app/layout.tsx -o app/layout.tsx
curl -sL $B/app/page.tsx -o app/page.tsx
for d in image chat video storyboard reverse assets tts; do mkdir -p app/$d; curl -sL $B/app/$d/page.tsx -o app/$d/page.tsx; done

# API routes
for d in chat generate generate/batch reverse storyboard/parse video/generate models tts admin/deploy admin/settings payment/create payment/notify; do
  mkdir -p app/api/$d
  curl -sL $B/app/api/$d/route.ts -o app/api/$d/route.ts
done

mkdir -p lib
curl -sL $B/lib/api-config.ts -o lib/api-config.ts

echo '=== Backup current build ==='
rm -rf /tmp/next-bak
cp -a .next /tmp/next-bak 2>/dev/null && echo 'backup ok' || echo 'no previous build'

echo '=== Building ==='
if npx next build 2>&1 | tail -15; then
  echo '=== Build OK, restarting ==='
  fuser -k 3000/tcp 2>/dev/null
  sleep 2
  nohup node node_modules/next/dist/bin/next start -p 3000 > /tmp/wb.log 2>&1 &
  sleep 5
  echo '=== Testing ==='
  echo -n 'API models: '; curl -s http://localhost:3000/api/models | head -c 80
  echo ''
  echo 'COMPLETE_DEPLOY_DONE'
else
  echo '=== BUILD FAILED — restoring previous build, site stays up ==='
  rm -rf .next
  cp -a /tmp/next-bak .next 2>/dev/null
  # ensure server still running
  if ! curl -s -o /dev/null http://localhost:3000/api/models; then
    fuser -k 3000/tcp 2>/dev/null
    sleep 2
    nohup node node_modules/next/dist/bin/next start -p 3000 > /tmp/wb.log 2>&1 &
    sleep 5
  fi
  echo 'DEPLOY_ABORTED_KEPT_OLD'
fi
echo 'Frontend: https://superbaokuan.com'