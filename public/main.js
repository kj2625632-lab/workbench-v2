/* ============ 路由 ============ */
function render() {
  const r = currentRoute();
  const root = $('#app-root');
  const q = {};
  const [path, query] = r.split('?');
  if (query) new URLSearchParams(query).forEach((v, k) => q[k] = v);
  if (q.tab && ['login', 'register', 'apikey'].includes(q.tab)) STATE.loginTab = q.tab;
  if (!SESSION.captchaCode) newCaptcha();

  let html = '';
  if (path === '/' || path === '/demo') {
    html = viewLanding();
  } else if (path === '/login') {
    html = viewLogin();
  } else if (path.startsWith('/app')) {
    if (!SESSION.authed) html = viewLogin();
    else {
      const sub = path.replace('/app', '').replace(/^\//, '');
      const map = {
        '': viewOverview, chat: viewChat, image: viewImage, video: viewVideo,
        storyboard: viewStoryboard, reverse: viewReverse, tts: viewTts, batch: viewBatch,
        templates: viewTemplates, assets: viewAssets, queue: viewQueue,
        logs: viewLogs, wallet: viewWallet, settings: viewSettings
      };
      html = viewAppShell((map[sub] || view404)());
    }
  } else if (path.startsWith('/admin')) {
    if (!SESSION.authed) html = viewLogin();
    else if (SESSION.role === 'user') html = viewAppShell(view404());
    else {
      const seg = path.split('/')[2] || '';
      const map = {
        '': viewAdminHome, users: viewAdminUsers, orders: viewAdminOrders,
        billing: viewAdminBilling, gateway: viewAdminGateway, leadapi: viewAdminLeadApi,
        logs: viewAdminLogs, audit: viewAdminAudit, pricing: viewAdminBilling
      };
      html = viewAdmin((map[seg] || viewAdminHome)());
    }
  } else if (path === '/api-docs') {
    html = SESSION.authed ? viewAppShell(viewApiDocs()) : `
      <div class="topbar"><button class="btn btn-ghost btn-sm" onclick="go('/')">← 返回首页</button>
      <button class="btn btn-primary btn-sm" onclick="go('/login')">登录</button></div>
      <div class="content">${viewApiDocs()}</div>`;
  } else {
    html = view404();
  }
  root.innerHTML = html;
  if (document.getElementById('cap-canvas')) setTimeout(drawCaptcha, 30);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
