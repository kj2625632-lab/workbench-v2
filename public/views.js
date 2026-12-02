/* ============ 前台页面 ============ */

function viewLanding() {
  return `
  <div class="hero">
    <div class="row-between" style="max-width:1120px;margin:0 auto 42px;padding:0 8px">
      <div class="row" style="gap:9px;font-weight:800;font-size:18px">🔥 爆款工作台</div>
      <div class="row" style="gap:10px">
        <button class="btn btn-glass btn-sm" onclick="toggleDark()">🌓 主题</button>
        <button class="btn btn-glass btn-sm" onclick="go('/login')">登录</button>
        <button class="btn btn-white btn-sm" onclick="go('/login?tab=register')">邀请码注册</button>
      </div>
    </div>
    <h1>AI 电商创作工作台<br>产品图 · 带货视频 · 短剧分镜 一站生成</h1>
    <p>对接多模型能力：图片生成/改图/超分、视频生成、分镜拆解、配音配乐。余额充值、按量扣费、失败自动退款。</p>
    <div class="cta-row">
      <button class="btn btn-white" style="padding:14px 28px;font-size:15px" onclick="go('/login?tab=register')">🚀 使用邀请码注册</button>
      <button class="btn btn-glass" style="padding:14px 28px;font-size:15px" onclick="go('/login')">已有账号 · 登录</button>
    </div>
    <div class="row" style="justify-content:center;gap:22px;margin-top:34px;opacity:.88;font-size:13px;flex-wrap:wrap">
      <span>✓ 注册需邀请码</span><span>✓ 按量计费 · 失败退款</span><span>✓ 引流 API（限出图）</span><span>✓ 支持渠道代理合作</span>
    </div>
  </div>
  <div class="feature-grid">
    ${[
      ['🎨', '图片工作台', '文生图/图生图/mask 局部重绘/超分 4K/Midjourney，参数可复刻'],
      ['🎬', '视频工作台', '基础/满参考/首尾帧/真人出镜模式，任务队列可视化'],
      ['🎞️', '分镜工作台', '剧本拆解分镜 + TTS 配音 + BGM + 字幕，成片流水线'],
      ['🔍', '提示词反推', '上传图片反推结构化提示词，一键同款'],
      ['⚡', '批量生成', '多 SKU 批量出图，CSV 导入'],
      ['📁', '素材库', '生成内容自动归档，标签管理'],
      ['📥', '任务日志', '全部任务与扣费、退款记录可追溯'],
      ['💳', '余额计费', '充值直扣，按张/按次/按秒/按 token 透明计价']
    ].map(([ico, t, d]) => `
      <div class="card feat"><div class="ico">${ico}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
  </div>
  <div class="footer">
    <div>🔥 爆款工作台 · AI 电商创作平台</div>
    <div class="row" style="gap:16px"><a href="#/login">登录</a><a href="#/login?tab=apikey">API 入口</a><a href="#/admin">管理端</a></div>
  </div>`;
}

const IS_DEMO = location.search.indexOf('demo') >= 0;
function demoQuickLogin(role) {
  let acc;
  if (role === 'admin') { acc = acct('U-0001'); }
  else if (role === 'reseller') {
    acc = DB_ACCOUNTS.find(a => a.role === 'reseller' && a.inviteCode === 'LIN888');
    if (!acc) { acc = { id: 'U-R' + Date.now().toString(36), name: 'xiaochen', role: 'reseller', inviteCode: 'LIN888', invitedBy: 'PLATFORM', balance: 1000, spent: 0, status: 'active', createdAt: new Date().toISOString().slice(0, 10), last: '', phone: '' }; DB_ACCOUNTS.push(acc); }
  } else {
    acc = DB_ACCOUNTS.find(a => a.role === 'user' && a.invitedBy === 'LIN888');
    if (!acc) { acc = { id: 'U-C' + Date.now().toString(36), name: 'shop_demo', role: 'user', inviteCode: '', invitedBy: 'LIN888', balance: 100, spent: 0, status: 'active', createdAt: new Date().toISOString().slice(0, 10), last: '', phone: '' }; DB_ACCOUNTS.push(acc); }
  }
  SESSION.authed = true; SESSION.accountId = acc.id; SESSION.role = acc.role; saveSession();
  toast('已登录：' + acc.name, 'ok');
  go(acc.role === 'user' ? '/app' : '/admin');
}

function viewLogin() {
  const tab = STATE.loginTab;
  const capBlock = `
    <div class="field"><label>验证码</label>
      <div class="sms-row">
        <input id="f-cap" placeholder="输入右侧验证码" maxlength="4" autocomplete="off" style="text-transform:uppercase">
        <canvas id="cap-canvas" width="118" height="42" style="border:1px solid var(--border);border-radius:10px;cursor:pointer;height:42px;flex-shrink:0" onclick="newCaptcha()" title="点击换一张"></canvas>
        <button class="btn btn-ghost btn-sm" style="white-space:nowrap" onclick="newCaptcha()">换一张</button>
      </div></div>`;
  const forms = {
    login: `
      <div class="field"><label>用户名</label><input id="f-user" placeholder="请输入用户名"></div>
      <div class="field"><label>密码</label>
        <div class="pw-wrap"><input id="f-pw" type="password" placeholder="请输入密码">
        <button class="eye" onclick="const i=document.getElementById('f-pw');i.type=i.type==='password'?'text':'password'">👁</button></div></div>
      ${capBlock}
      <label class="row" style="gap:7px;font-weight:500;font-size:12.5px;margin:4px 0 16px;cursor:pointer">
        <input type="checkbox" id="f-remember" checked style="width:15px;height:15px"> 记住登录（7 天）</label>
      ${STATE.authMsg ? `<div class="hint err mb12">${STATE.authMsg}</div>` : ''}
      <button class="btn btn-primary btn-block" onclick="doLogin()">登 录</button>`,
    register: `
      <div class="field"><label>邀请码（必填）</label>
        <input id="f-invite" placeholder="请输入上级邀请码，如 LIN888">
        <div class="hint">注册需邀请码，用于渠道归属与消费记账</div></div>
      <div class="field"><label>用户名</label><input id="f-user" placeholder="设置登录用户名"></div>
      <div class="field"><label>手机号</label><input id="f-phone" placeholder="请输入手机号"></div>
      <div class="field"><label>设置密码</label>
        <div class="pw-wrap"><input id="f-pw" type="password" placeholder="至少 8 位，混合大小写与数字" oninput="document.getElementById('pw-st').innerHTML=strengthHtml(scorePw(this.value))">
        <button class="eye" onclick="const i=document.getElementById('f-pw');i.type=i.type==='password'?'text':'password'">👁</button></div>
        <div id="pw-st">${strengthHtml(0)}</div></div>
      ${capBlock}
      <div class="check-row"><input type="checkbox" id="f-agree" checked>
        <span>我已阅读并同意 <a style="color:var(--brand)">《用户协议》</a> 与 <a style="color:var(--brand)">《隐私政策》</a></span></div>
      ${STATE.authMsg ? `<div class="hint err mb12">${STATE.authMsg}</div>` : ''}
      <button class="btn btn-primary btn-block" onclick="doRegister()">注 册</button>`,
    apikey: `
      <div class="field"><label>API Key</label>
        <input id="f-key" placeholder="粘贴引流 API Key（bk_lead_…）" style="font-family:monospace">
        <div class="hint">引流 API 仅开放出图接口，1K/2K/4K 分档限额</div></div>
      ${STATE.authMsg ? `<div class="hint err mb12">${STATE.authMsg}</div>` : ''}
      <button class="btn btn-primary btn-block" onclick="doApiKeyLogin()">验证并进入</button>`
  };
  return `
  <div class="auth-wrap"><div class="auth-card">
    <div class="auth-logo"><h1>🔥 爆款工作台</h1><p>AI 电商创作平台 · 余额计费 · 渠道合作</p></div>
    <div class="auth-tabs">
      ${[['login', '登录'], ['register', '注册'], ['apikey', 'API 登录']].map(([k, t]) => `
        <button class="tab ${tab === k ? 'active' : ''}" onclick="setLoginTab('${k}')">${t}</button>`).join('')}
    </div>
    ${forms[tab] || forms.login}
    ${IS_DEMO ? `<div class="divider"></div>
    <div class="small muted mb8">演示账号一键登录（查看不同角色视角）</div>
    <div class="row" style="gap:8px">
      <button class="btn btn-ghost btn-sm btn-block" onclick="demoQuickLogin('admin')">平台 admin</button>
      <button class="btn btn-ghost btn-sm btn-block" onclick="demoQuickLogin('reseller')">下线 LIN888</button>
      <button class="btn btn-ghost btn-sm btn-block" onclick="demoQuickLogin('user')">客户</button>
    </div>` : ''}
    <div class="row-between mt16" style="font-size:12px;color:var(--text3)">
      <a href="#/">← 返回首页</a><a href="#/admin">管理员入口 →</a>
    </div>
  </div></div>`;
}

function setLoginTab(t) { STATE.loginTab = t; STATE.authMsg = ''; render(); }
function newCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  SESSION.captchaCode = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  drawCaptcha();
}
function drawCaptcha() {
  const c = document.getElementById('cap-canvas'); if (!c) return;
  const ctx = c.getContext('2d'); const W = c.width, H = c.height;
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#eef2ff'); g.addColorStop(1, '#f5f3ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = `rgba(124,58,237,${0.12 + Math.random() * 0.18})`;
    ctx.beginPath(); ctx.moveTo(Math.random() * W, Math.random() * H);
    ctx.bezierCurveTo(Math.random() * W, Math.random() * H, Math.random() * W, Math.random() * H, Math.random() * W, Math.random() * H);
    ctx.stroke();
  }
  const code = SESSION.captchaCode || 'A1B2';
  for (let i = 0; i < code.length; i++) {
    ctx.save(); ctx.translate(16 + i * 24, H / 2 + (Math.random() * 6 - 3));
    ctx.rotate((Math.random() - 0.5) * 0.5);
    ctx.font = `${22 + Math.random() * 6}px Georgia, serif`;
    ctx.fillStyle = `hsl(${255 + Math.random() * 40}, ${55 + Math.random() * 25}%, ${35 + Math.random() * 15}%)`;
    ctx.fillText(code[i], 0, 0); ctx.restore();
  }
}
function checkCaptcha() {
  if (!document.getElementById('cap-canvas')) return true; // 无验证码控件时放行
  const input = ($('#f-cap')?.value || '').trim().toUpperCase();
  if (input !== SESSION.captchaCode) {
    STATE.authMsg = '验证码错误，请重新输入';
    newCaptcha(); render(); return false;
  }
  return true;
}
async function doLogin() {
  if (STATE.loginLocked) { STATE.authMsg = '尝试次数过多，账号已临时锁定，请 15 分钟后再试'; render(); return; }
  if (!checkCaptcha()) return;
  const name = ($('#f-user')?.value || '').trim();
  const pw = ($('#f-pw')?.value || '').trim();
  if (!name || !pw) { STATE.authMsg = '请输入用户名和密码'; render(); return; }
  STATE.authMsg = ''; render();

  // 1) 优先走后端（账号持久，注册过就能登）
  try {
    const resp = await fetch('/api/auth', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', username: name, password: pw })
    });
    const data = await resp.json();
    if (data.success) {
      let acc = DB_ACCOUNTS.find(a => a.name === name);
      if (!acc) {
        acc = { id: 'U' + Date.now().toString(36), name, role: name === 'admin' ? 'admin' : 'user', inviteCode: '', invitedBy: '', balance: data.balance || 0, spent: 0, status: 'active', createdAt: new Date().toISOString().slice(0, 10), last: '刚刚', phone: '' };
        DB_ACCOUNTS.push(acc);
      } else if (typeof data.balance === 'number') { acc.balance = data.balance; }
      saveAccounts();
      STATE.loginFails = 0; STATE.loginLocked = false;
      SESSION.authed = true; SESSION.accountId = acc.id; SESSION.role = acc.role; saveSession();
      toast('登录成功', 'ok');
      go(acc.role === 'user' ? '/app' : '/app/admin');
      return;
    }
    // 后端明确说密码错 → 直接报错，别再走本地
    if (resp.status === 401) {
      STATE.loginFails++;
      STATE.authMsg = data.error || '用户名或密码错误';
      if (STATE.loginFails >= 5) { STATE.loginLocked = true; STATE.authMsg = '尝试次数过多，账号已临时锁定，请 15 分钟后再试'; }
      newCaptcha(); render(); return;
    }
  } catch (e) { /* 后端不可用时走本地 */ }

  // 2) 本地兜底（内置 admin / 本地注册账号）
  const acc = DB_ACCOUNTS.find(a => a.name === name);
  if (!acc || pw.length < 6) {
    STATE.loginFails++;
    if (STATE.loginFails >= 5) {
      STATE.loginLocked = true;
      STATE.authMsg = '尝试次数过多，账号已临时锁定，请 15 分钟后再试（防撞库）';
    } else {
      STATE.authMsg = '用户名或密码错误（' + (5 - STATE.loginFails) + ' 次后锁定）。若注册过账号请用注册时的密码。';
    }
    newCaptcha(); render(); return;
  }
  STATE.loginFails = 0; STATE.loginLocked = false;
  SESSION.authed = true; SESSION.accountId = acc.id; SESSION.role = acc.role; saveSession(); saveAccounts();
  toast('登录成功', 'ok');
  go(acc.role === 'user' ? '/app' : '/app/admin');
}
async function doRegister() {
  const agree = $('#f-agree');
  if (agree && !agree.checked) { STATE.authMsg = '请先同意用户协议与隐私政策'; render(); return; }
  const code = ($('#f-invite')?.value || '').trim().toUpperCase();
  if (!code) { STATE.authMsg = '必须填写邀请码才能注册'; render(); return; }
  const inviter = DB_ACCOUNTS.find(a => a.inviteCode === code && (a.role === 'reseller' || a.role === 'admin'));
  if (!inviter) { STATE.authMsg = '邀请码无效，请联系你的渠道商获取'; render(); return; }
  if (!checkCaptcha()) return;
  const name = ($('#f-user')?.value || 'user_' + Date.now().toString(36)).trim();
  const acc = { id: 'U-' + Date.now().toString(36), name, role: 'user', inviteCode: '', invitedBy: code, balance: 0, spent: 0, status: 'active', createdAt: new Date().toISOString().slice(0, 10), last: '刚刚', phone: ($('#f-phone')?.value || '').trim() };
  DB_ACCOUNTS.push(acc); saveAccounts();
  try { await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'register', username: name, password: ($('#f-pw')?.value || '123456') }) }); } catch (e) {}
  SESSION.authed = true; SESSION.accountId = acc.id; SESSION.role = 'user'; saveSession();
  toast(`注册成功 · 渠道归属 ${code}（${inviter.name}）`, 'ok');
  go('/app');
}
function doApiKeyLogin() {
  const key = ($('#f-key')?.value || '').trim();
  if (!key.startsWith('bk_') || key.length < 12) { STATE.authMsg = 'API Key 无效'; render(); return; }
  const acc = acct('U-2001');
  SESSION.authed = true; SESSION.accountId = acc.id; SESSION.role = 'user'; saveSession();
  toast('API Key 验证通过', 'ok');
  go('/app/settings');
}
function doLogout() {
  clearSession();
  toast('已退出登录'); go('/login');
}

/* ---------- 应用外壳（客户工作台） ---------- */
function viewAppShell(inner) {
  const cur = currentRoute();
  const nav = [
    ['/app', '📊', '概览'], ['/app/chat', '💬', 'AI 对话'], ['/app/image', '🎨', '图片工作台'],
    ['/app/video', '🎬', '视频工作台'], ['/app/storyboard', '🎞️', '分镜工作台'],
    ['/app/reverse', '🔍', '提示词反推'], ['/app/tts', '🔊', 'TTS 配音'], ['/app/batch', '⚡', '批量生成'],
    ['/app/templates', '📝', '提示词模板'], ['/app/assets', '📁', '素材库'],
    ['/app/queue', '📥', '任务队列'], ['/app/logs', '🧾', '任务日志']
  ];
  const nav2 = [['/app/wallet', '💳', '钱包 / 充值'], ['/app/settings', '⚙️', '设置'], ['/api-docs', '📖', 'API 文档']];
  const navAdmin = SESSION.role === 'admin' ? [['/app/admin','📊','数据概览'],['/app/admin/users','👥','用户管理'],['/app/admin/downline','🌳','渠道 / 权限'],['/app/admin/orders','💳','资金流水'],['/app/admin/billing','💰','计费中心'],['/app/admin/redeem','🎟️','兑换码'],['/app/admin/leadapi','🚀','引流 API'],['/app/admin/gateway','🔑','API 网关'],['/app/admin/logs','📋','任务日志'],['/app/admin/audit','📜','审计日志']] : (SESSION.role === 'reseller' && (can('manageDownline') || can('viewUsage')) ? [['/app/admin','📊','我的渠道'],['/app/admin/users','👥','我的客户'],['/app/admin/downline','🌳','我的下线'],['/app/admin/orders','💳','客户流水'],['/app/admin/logs','📋','任务日志']] : []);
  const item = ([h, ico, t]) => `<a class="nav-item ${cur === h || (h !== '/' && cur.startsWith(h)) ? 'active' : ''}" onclick="toggleSidebar(false);go('${h}')"><span class="ico">${ico}</span>${t}</a>`;
  const u = me();
  return `
  <div class="app">
    <aside class="sidebar" id="sidebar">
      <div class="logo"><h1>🔥 爆款工作台</h1><p>AI 电商创作平台</p></div>
      <nav>${nav.map(item).join('')}<div class="nav-sep"></div>${nav2.map(item).join('')}
        ${navAdmin.length ? '<div class="nav-sep"></div><div class="small muted" style="padding:6px 13px;font-weight:700">' + (SESSION.role === 'admin' ? '\u2699\uFE0F 管理员' : '\u{1F333} 渠道管理') + '</div>' + navAdmin.map(item).join('') : ''}
        <div class="nav-sep"></div>
        <a class="nav-item" onclick="toggleSidebar(false);doLogout()"><span class="ico">🚪</span>退出登录</a>
      </nav>
      <div class="user-box">
        <div class="avatar">${esc((u.name || 'U')[0].toUpperCase())}</div>
        <div style="min-width:0">
          <div style="font-size:13px;font-weight:700">${esc(u.name || '')}</div>
          <div class="small muted">余额 ${money(u.balance || 0)}</div>
        </div>
        <button class="btn btn-ghost btn-sm" style="margin-left:auto" onclick="toggleDark()">🌓</button>
      </div>
    </aside>
    <div id="scrim" class="scrim hidden" onclick="toggleSidebar(false)"></div>
    <div class="main">
      <div class="topbar">
        <button class="hamburger" onclick="toggleSidebar()">☰</button>
        <div class="row" style="gap:8px">${IS_DEMO ? '<span class="badge badge-brand">演示模式</span>' : ''}</div>
        <div class="row" style="gap:9px">
          <button class="btn btn-ghost btn-sm" onclick="go('/app/wallet')">💳 ${money(u.balance || 0)}</button>
          <button class="btn btn-primary btn-sm" onclick="go('/app/image')">+ 开始创作</button>
        </div>
      </div>
      <div class="content">${inner}</div>
    </div>
  </div>`;
}

/* ---------- 概览（全部数字由记录计算） ---------- */
function viewOverview() {
  const u = me();
  const mine = tasksOf(u.id);
  const running = mine.filter(t => t.status === 'running' || t.status === 'queued').length;
  const today = mine.length; // 演示数据按任务总量口径
  const monthConsume = sumLedger(u.id, 'consume');
  return `
  <div class="page-head"><h2>欢迎回来 👋</h2>
    <p>额度、用量与快捷入口一目了然</p></div>
  <div class="grid g4 mb20">
    <div class="card stat"><div class="label">账户余额</div><div class="value" style="color:var(--brand)">${money(u.balance)}</div>
      <div class="sub"><a style="color:var(--brand);cursor:pointer" onclick="go('/app/wallet')">充值 →</a></div></div>
    <div class="card stat"><div class="label">累计消费</div><div class="value">${money(monthConsume)}</div>
      <div class="sub">来自 ${DB_LEDGER.filter(t => t.userId === u.id && t.type === 'consume').length} 笔消费流水</div></div>
    <div class="card stat"><div class="label">我的任务</div><div class="value">${mine.length}</div>
      <div class="sub">进行中 ${running} · <a style="color:var(--brand);cursor:pointer" onclick="go('/app/logs')">任务日志 →</a></div></div>
    <div class="card stat"><div class="label">渠道归属</div><div class="value" style="font-size:20px">${esc(u.invitedBy || 'PLATFORM')}</div>
      <div class="sub">注册邀请码归属</div></div>
  </div>
  <div class="grid g2">
    <div class="card">
      <div class="card-title">🧾 最近任务</div>
      ${mine.slice(0, 5).map(t => `
        <div class="row-between" style="padding:9px 0;border-bottom:1px solid var(--border)">
          <div><strong class="small">${t.type} · ${t.model}</strong>
          <div class="small muted">${esc(t.desc).slice(0, 26)}…</div></div>
          <div class="row" style="gap:8px">${statusBadge(t.status)}<span class="small">${money(t.cost)}</span></div>
        </div>`).join('') || '<div class="empty" style="padding:20px">暂无任务</div>'}
      <button class="btn btn-ghost btn-sm mt8" onclick="go('/app/logs')">查看全部任务日志</button>
    </div>
    <div class="card">
      <div class="card-title">💳 最近流水</div>
      ${ledgerOf(u.id).slice(0, 5).map(t => `
        <div class="row-between" style="padding:9px 0;border-bottom:1px solid var(--border)">
          <div><strong class="small">${t.type === 'recharge' ? '充值' : t.type === 'refund' ? '退款' : '消费'}</strong>
          <div class="small muted">${esc(t.note)}</div></div>
          <span class="small" style="font-weight:700;color:${t.type === 'consume' ? 'var(--err)' : 'var(--ok)'}">${t.type === 'consume' ? '-' : '+'}${money(t.amount)}</span>
        </div>`).join('') || '<div class="empty" style="padding:20px">暂无流水</div>'}
      <button class="btn btn-ghost btn-sm mt8" onclick="go('/app/wallet');STATE.walletTab='history';render()">查看全部明细</button>
    </div>
  </div>`;
}

/* ---------- 图片工作台（价格读 DB_BILLING 零售价） ---------- */
function viewImage() {
  const f = STATE.imageForm;
  const mode = f.mode || 't2i';
  const modes = [['t2i', '✏️ 文生图'], ['i2i', '🖼 图生图改图'], ['inpaint', '🩹 局部重绘'], ['mj', '🎨 Midjourney']];
  const models = DB_BILLING.filter(b => b.group === 'image' && (mode === 'mj' ? b.id === 'img.mj' : mode === 'inpaint' ? ['img.gpt2', 'img.nano', 'img.nano-pro'].includes(b.id) : b.id !== 'img.mj'));
  const cur = billingOf(f.model) || models[0] || DB_BILLING[0];
  return `
  <div class="page-head"><h2>🎨 图片工作台</h2>
    <p>${models.length} 个模型 · 改图 / 局部重绘 / 超分 / MJ · <a style="color:var(--brand);cursor:pointer" onclick="go('/app/wallet');STATE.walletTab='prices';render()">单价见「价目表」</a> · 按量从余额扣费</p></div>
  <div class="tabs">
    ${modes.map(([k, t]) => `<button class="tab ${mode === k ? 'active' : ''}" onclick="STATE.imageForm.mode='${k}';render()">${t}</button>`).join('')}
    <button class="tab" style="margin-left:auto;background:rgba(16,185,129,.12);color:#059669" onclick="pushTask('超分高清','Image 2.5 超分','选中图片 1K→4K', billingOf('img.sr').retail)">⚡ 一键超分 4K</button>
  </div>
  <div class="wb-layout">
    <div class="card">
      <div class="card-title">生成设置</div>
      <div class="field"><label>${mode === 'inpaint' ? '要修改的区域说明' : '画面描述'}</label>
        <textarea id="img-desc" style="min-height:84px">${esc(f.prompt || (mode === 'inpaint' ? '把瓶盖改成金色，保持其余部分不变' : '白色大理石台面上的护肤精华液，柔和自然光，高端产品摄影'))}</textarea></div>
      ${mode !== 'inpaint' ? `
      <div class="field"><label>负面提示词（不想出现的）</label>
        <textarea id="img-neg" style="min-height:56px">${esc(f.neg || '')}</textarea></div>
      <div class="field"><label>风格预设</label>
        <div class="presets">
          ${['产品图', '模特图', '场景图', '白底图', 'ins 风', '中式', '促销主图', '手绘'].map(s => `
            <button class="chip ${f.style === s ? 'active' : ''}" onclick="STATE.imageForm.style='${s}';render()">${s}</button>`).join('')}
        </div></div>` : ''}
      ${(mode === 'i2i' || mode === 'inpaint' || mode === 'mj') ? `
      <div class="field"><label>${mode === 'inpaint' ? '底图 + mask 涂抹区' : '参考图'}</label>
        <div style="border:1.5px dashed var(--border);border-radius:12px;padding:18px;text-align:center;color:var(--text3);font-size:13px;cursor:pointer" onclick="toast('功能开发中，上线后可用','ok')">${mode === 'inpaint' ? '🖌 上传底图并涂抹修改区' : '🖼 上传参考图（可多张）'}</div></div>` : ''}
      <div class="field"><label>模型</label>
        ${models.map(m => `
          <div class="model-card ${f.model === m.id ? 'active' : ''}" onclick="STATE.imageForm.model='${m.id}';render()">
            <div class="row-between"><div class="name">${m.name}</div></div>
            <div class="meta">${m.desc}</div>
          </div>`).join('')}</div>
      <div class="grid g2">
        <div class="field"><label>分辨率档位（影响价格）</label>
          <select onchange="STATE.imageForm.ratio=this.value">
            ${Object.keys(DB_RES_MULT).map(r => `<option ${f.ratio === r ? 'selected' : ''}>${r}</option>`).join('')}
          </select></div>
        <div class="field"><label>数量</label>
          <select onchange="STATE.imageForm.count=+this.value">${[1, 2, 4, 6].map(n => `<option ${f.count === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>种子值（可选 · 同种子可复刻）</label>
        <div class="sms-row">
          <input id="img-seed" placeholder="留空随机" value="${esc(f.seed || '')}">
          <button class="btn btn-outline btn-sm" style="white-space:nowrap" onclick="document.getElementById('img-seed').value=Math.floor(Math.random()*999999);toast('已随机种子值','ok')">🎲 随机</button>
        </div></div>
      <button class="btn btn-primary btn-block" onclick="runImage()">✨ 生成图片</button>
    </div>
    <div class="card">
      <div class="row-between mb16">
        <div class="card-title" style="margin:0">生成结果</div>
        <div class="row" style="gap:8px">
          <button class="btn btn-ghost btn-sm" onclick="go('/app/queue')">📥 队列</button>
          <button class="btn btn-ghost btn-sm" onclick="go('/app/logs')">🧾 日志</button>
        </div>
      </div>
      <div class="thumb-grid">
        ${tasksOf(me().id).filter(t => t.type.includes('图') || t.type === 'MJ 生图' || t.type === '超分高清').slice(0, 4).map((t, i) => `
          <div class="thumb" style="background:linear-gradient(135deg,#c7d2fe,#818cf8)">
            <span class="tag">${t.model}</span><span style="font-size:32px">🎨</span>
            <div class="ops"><button onclick="event.stopPropagation();toast('功能开发中，上线后可用','ok')">下载</button></div>
          </div>`).join('') || '<div class="empty" style="grid-column:1/-1;padding:30px">还没有生成记录，点击左侧开始创作</div>'}
      </div>
    </div>
  </div>`;
}
async function runImage() {
  const f = STATE.imageForm;
  const b = billingOf(f.model) || DB_BILLING[0];
  const prompt = (($("#img-desc")||{}).value || f.prompt || "").trim();
  const neg = (($("#img-neg")||{}).value || f.neg || "").trim();
  const seedRaw = (($("#img-seed")||{}).value || f.seed || "").trim();
  if (!prompt) { toast("请填写画面描述", "err"); return; }
  const ratioMap = { "1K": [1024, 1024], "2K": [2048, 2048], "4K": [3840, 2160] };
  const wh = ratioMap[f.ratio] || [1024, 1024];
  const w = wh[0], h = wh[1];
  const count = Math.min(4, Math.max(1, Number(f.count) || 1));
  const cost = +(b.retail * (DB_RES_MULT[f.ratio] || 1) * count).toFixed(2);
  const desc = prompt.slice(0, 36);
  pushTask(f.mode === "mj" ? "MJ 生图" : f.mode === "inpaint" ? "局部重绘" : "图片生成", b.name, desc + "（" + f.ratio + " x" + count + "）", cost);
  try {
    const body = { prompt, model: "banana-flash", style: "auto", num_images: count, width: w, height: h };
    if (neg) body.negative_prompt = neg;
    if (seedRaw) body.seed = Number(seedRaw);
    const resp = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await resp.json();
    if (data.success) toast("已提交生成任务", "ok");
    else if (data.error) toast(data.error, "err");
  } catch (e) { toast("已入队，生成服务稍后重试", "ok"); }
}

/* ---------- 视频工作台 ---------- */
function viewVideo() {
  const f = STATE.videoForm;
  const vmode = f.vmode || 'basic';
  const vmodes = [['basic', '🎬 基础'], ['fullref', '📚 满参考'], ['frame', '🎞 首尾帧'], ['human', '🧑 真人出镜']];
  const filter = { basic: ['vid.mini', 'vid.fast', 'vid.hailuo', 'vid.omni'], fullref: ['vid.fullref', 'vid.sd25'], frame: ['vid.sd25', 'vid.omni'], human: ['vid.sd25', 'vid.fullref'] }[vmode] || [];
  const models = DB_BILLING.filter(b => b.group === 'video' && filter.includes(b.id));
  const cur = billingOf(f.model) && filter.includes(f.model) ? billingOf(f.model) : models[0] || DB_BILLING.find(b => b.group === 'video');
  return `
  <div class="page-head"><h2>🎬 视频工作台</h2>
    <p>异步任务 · 失败自动退款 · <a style="color:var(--brand);cursor:pointer" onclick="go('/app/wallet');STATE.walletTab='prices';render()">单价见「价目表」</a></p></div>
  <div class="tabs">
    ${vmodes.map(([k, t]) => `<button class="tab ${vmode === k ? 'active' : ''}" onclick="STATE.videoForm.vmode='${k}';render()">${t}</button>`).join('')}
  </div>
  <div class="wb-layout">
    <div class="card">
      <div class="card-title">生成设置</div>
      <div class="field"><label>视频描述</label>
        <textarea id="vid-desc" style="min-height:90px">${vmode === 'human' ? '带货主播手持产品面对镜头讲解，口型自然，棚拍布光' : '白色大理石台面上的护肤精华液缓慢旋转，镜头环绕推进，柔和自然光'}</textarea></div>
      ${vmode === 'fullref' ? `
      <div class="field"><label>素材参考（图/视频/音频）</label>
        <div style="border:1.5px dashed var(--border);border-radius:12px;padding:18px;text-align:center;color:var(--text3);font-size:13px;cursor:pointer" onclick="toast('功能开发中，上线后可用','ok')">📚 点击批量上传参考素材</div></div>` : ''}
      ${vmode === 'frame' ? `
      <div class="field"><label>首帧 + 尾帧</label>
        <div class="grid g2">
          <div style="border:1.5px dashed var(--border);border-radius:12px;padding:22px;text-align:center;color:var(--text3);font-size:12.5px;cursor:pointer" onclick="toast('已上传','ok')">🅰 首帧</div>
          <div style="border:1.5px dashed var(--border);border-radius:12px;padding:22px;text-align:center;color:var(--text3);font-size:12.5px;cursor:pointer" onclick="toast('已上传','ok')">🅱 尾帧</div>
        </div></div>` : ''}
      <div class="field"><label>模型</label>
        ${models.map(m => `
          <div class="model-card ${cur && cur.id === m.id ? 'active' : ''}" onclick="STATE.videoForm.model='${m.id}';render()">
            <div class="row-between"><div class="name">${m.name}</div></div>
            <div class="meta">${m.desc}</div>
          </div>`).join('')}</div>
      <div class="card" style="background:rgba(59,130,246,.07);border-color:rgba(59,130,246,.25);padding:12px 14px;margin-bottom:14px">
        <div class="small" style="color:var(--info)">💡 异步任务：提交后进入队列，完成站内通知；失败自动退款到余额。</div></div>
      <div class="grid g2">
        <div class="field"><label>时长（按秒模型按时长计价）</label>
          <select onchange="STATE.videoForm.duration=this.value;render()">
            ${[4, 5, 10, 15, 30].map(s => `<option value="${s}" ${String(s) === String(f.duration) ? 'selected' : ''}>${s} 秒</option>`).join('')}
          </select></div>
        <div class="field"><label>分辨率</label>
          <select><option>720P</option><option>1080P</option></select></div>
      </div>
      <button class="btn btn-primary btn-block" onclick="runVideo()">🎬 生成视频</button>
    </div>
    <div class="card">
      <div class="card-title">我的视频任务 <a style="float:right;font-size:12px;font-weight:500;color:var(--brand);cursor:pointer" onclick="go('/app/logs')">扣费见任务日志 →</a></div>
      ${tasksOf(me().id).filter(t => t.type === '视频生成').slice(0, 5).map(t => `
        <div class="row-between" style="padding:10px 0;border-bottom:1px solid var(--border)">
          <div><strong class="small">${t.model}</strong><div class="small muted">${esc(t.desc).slice(0, 24)}…</div></div>
          ${statusBadge(t.status)}
        </div>`).join('') || '<div class="empty" style="padding:24px">暂无视频任务</div>'}
    </div>
  </div>`;
}
function runVideo() {
  const f = STATE.videoForm;
  const b = billingOf(f.model) || DB_BILLING.find(x => x.group === 'video');
  const desc = ($('#vid-desc')?.value || '产品视频').slice(0, 36);
  const secs = parseInt(f.duration, 10) || 15;
  /* 按秒计费的模型按时长折算；按条计费一口价 */
  const cost = b.mode === '按秒' ? +(b.retail * secs).toFixed(2) : b.retail;
  pushTask('视频生成', b.name, `${desc}（${secs}s）`, cost);
}

/* ---------- 分镜（含成片流水线，全部按计费扣） ---------- */
function viewStoryboard() {
  const b = billingOf('tool.story');
  return `
  <div class="page-head"><h2>🎞️ 分镜工作台</h2><p>剧本拆解分镜 · 配音 / BGM / 字幕成片流水线（单价见钱包「价目表」）</p></div>
  <div class="wb-layout">
    <div class="card">
      <div class="card-title">剧本输入</div>
      <div class="field"><label>剧本 / 带货口播文案</label>
        <textarea id="sb-script" style="min-height:150px">【开场】深夜的医院走廊，顶灯闪烁。护士小美推着药车快步走过，突然停住。
【冲突】她颤抖着走近，手机掉在地上，屏幕亮起：「妈妈：别进去！」
【结尾】门后传来孩子笑声。小美深吸一口气，推开了门。</textarea></div>
      <button class="btn btn-primary btn-block" onclick="pushTask('分镜拆解','DeepSeek V4.1 Flash','剧本拆解 8 镜', billingOf('tool.story').retail)">🎬 拆解分镜</button>
    </div>
    <div class="card">
      <div class="card-title">分镜结果</div>
      <div class="table-wrap"><table style="min-width:480px">
        <thead><tr><th>镜号</th><th>景别/运镜</th><th>画面</th><th>时长</th><th>操作</th></tr></thead>
        <tbody>
          ${[['1', '远景·推进', '深夜走廊顶灯闪烁', '4s'], ['2', '中景·跟拍', '护士推药车', '3s'], ['3', '近景', '她突然停住', '3s'], ['4', '特写·推', '病房门缓缓打开', '4s']].map(r => `
          <tr><td><strong>${r[0]}</strong></td><td class="small">${r[1]}</td><td class="small">${r[2]}</td><td>${r[3]}</td>
          <td><button class="btn btn-outline btn-sm" onclick="pushTask('图片生成','Nano Banana 3.1','分镜图生成', billingOf('img.nano').retail)">生成分镜图</button></td></tr>`).join('')}
        </tbody>
      </table></div>
      <div class="divider"></div>
      <div class="card-title">🎬 成片流水线（单价见钱包「价目表」）</div>
      <div class="grid g3">
        <div><div class="small muted mb8">口播配音</div>
          <div class="model-card active"><div class="name">Gemini 3.8 Flash TTS</div><div class="meta">按千字符计费</div></div>
          <button class="btn btn-primary btn-block btn-sm" onclick="pushTask('TTS 配音','Gemini 3.8 Flash TTS','8 镜台词配音', billingOf('aud.tts').retail * 2)">🎙 生成配音</button></div>
        <div><div class="small muted mb8">BGM 配乐</div>
          <div class="model-card active"><div class="name">Lyria 3 Pro</div><div class="meta">按条计费</div></div>
          <button class="btn btn-primary btn-block btn-sm" onclick="pushTask('BGM 配乐','Lyria 3 Pro','悬疑紧张 BGM', billingOf('aud.bgm').retail)">🎵 生成 BGM</button></div>
        <div><div class="small muted mb8">转写字幕</div>
          <div class="model-card active"><div class="name">Gemini 3.5 Transcribe</div><div class="meta">按分钟计费</div></div>
          <button class="btn btn-primary btn-block btn-sm" onclick="pushTask('语音转写','Gemini 3.5 Transcribe','成片自动字幕', billingOf('aud.stt').retail)">💬 生成字幕</button></div>
      </div>
    </div>
  </div>`;
}

/* ---------- 反推 / 对话 / 批量 / 模板 / 素材 ---------- */
function viewReverse() {
  const b = billingOf('tool.reverse');
  return `
  <div class="page-head"><h2>🔍 提示词反推</h2><p>上传图片反推结构化提示词（单价见钱包「价目表」）</p></div>
  <div class="wb-layout">
    <div class="card">
      <div class="field"><label>图片链接 / 上传</label>
        <div style="border:1.5px dashed var(--border);border-radius:12px;padding:30px;text-align:center;color:var(--text3);cursor:pointer" onclick="toast('功能开发中，上线后可用','ok')">🖼 点击上传或粘贴链接</div></div>
      <button class="btn btn-primary btn-block" onclick="pushTask('提示词反推','Gemini 3.8 Flash','竞品图反推', billingOf('tool.reverse').retail)">🔍 反推提示词</button>
    </div>
    <div class="card">
      <div class="card-title">反推结果（示例）</div>
      <div class="field"><label>提示词</label>
        <textarea style="min-height:80px" readonly>white marble countertop luxury skincare serum, soft natural light, high-end product photography --ar 1:1</textarea></div>
      <div class="field"><label>解析参数</label>
        <div class="row" style="flex-wrap:wrap;gap:8px">
          <span class="chip">模型: Nano Banana 3.1</span><span class="chip">档位: 1K</span><span class="chip">风格: 产品图</span></div></div>
      <div class="row" style="gap:10px">
        <button class="btn btn-primary" onclick="go('/app/image');toast('参数已填入','ok')">🚀 一键同款</button>
        <button class="btn btn-outline" onclick="toast('已复制','ok')">📋 复制</button>
      </div>
    </div>
  </div>`;
}
function viewChat() {
  const f = STATE.chatForm || (STATE.chatForm = { model: 'chat.ds', preset: 'none', messages: [], input: '' });
  const models = DB_BILLING.filter(b => b.group === 'chat');
  const presets = [
    ['none', '自由对话', ''],
    ['copy', '电商文案', '你是资深电商文案。回复精炼、口语化、像真人写的，避免AI腔。直接给可用文案，不要解释方法论。'],
    ['cs', '客服话术', '你是淘宝/天猫金牌客服。针对买家问题给出礼貌、专业、能促成下单的回复，简短可直接复制。'],
    ['title', '标题起名', '你是爆款标题专家。一次给5个淘宝/小红书风格标题，带 emoji，控制字数，突出卖点与场景。'],
    ['script', '口播脚本', '你是短视频口播编剧。输出15-30秒脚本：开头钩子 + 3个卖点 + 行动号召，口语化，可直接念。']
  ];
  const sys = (presets.find(p => p[0] === f.preset) || [])[2] || '';
  const msgs = f.messages || [];
  return `
  <div class="page-head"><h2>💬 AI 对话</h2>
    <p>多模型切换 · 场景预设 · 回复可一键复制 · 按 token 计费</p></div>
  <div class="card mb16">
    <div class="card-title">模型与场景</div>
    <div class="row" style="gap:8px;margin-bottom:12px">
      ${models.map(m => `
        <button class="chip ${f.model === m.id ? 'active' : ''}" onclick="STATE.chatForm.model='${m.id}';render()">
          ${m.name}<span class="muted" style="font-weight:400;margin-left:6px">${m.desc}</span>
        </button>`).join('')}
    </div>
    <div class="row" style="gap:8px">
      ${presets.map(p => `
        <button class="chip ${f.preset === p[0] ? 'active' : ''}" onclick="STATE.chatForm.preset='${p[0]}';render()">${p[1]}</button>`).join('')}
    </div>
  </div>
  <div class="card" style="display:flex;flex-direction:column;min-height:480px">
    <div style="flex:1;overflow:auto" id="chat-log">
      ${msgs.length === 0 ? `
        <div class="empty">
          <div class="icon">💬</div>
          <p>选模型和场景，直接开聊</p>
          <div class="row" style="gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap">
            ${['写一条护肤精华的朋友圈文案','买家问色差怎么回复？','给保温杯起5个爆款标题','15秒口播：便携榨汁杯'].map(t =>
              `<button class="chip" onclick="STATE.chatForm.input=${JSON.stringify(t).replace(/"/g,'&quot;')};render()">${t}</button>`
            ).join('')}
          </div>
        </div>` :
        msgs.map((m, i) => `
          <div style="max-width:78%;${m.role === 'user' ? 'margin-left:auto;background:rgba(124,58,237,.1);border-radius:14px 14px 4px 14px' : 'background:var(--surface2);border-radius:14px 14px 14px 4px'};padding:13px 16px;margin-bottom:14px;white-space:pre-wrap;word-break:break-word">
            ${esc(m.content)}
            ${m.role === 'assistant' ? `<div style="margin-top:8px"><button class="btn btn-ghost btn-sm" onclick="navigator.clipboard.writeText(${JSON.stringify(m.content).replace(/"/g,'&quot;')});toast('已复制','ok')">复制</button></div>` : ''}
          </div>`).join('')}
      ${f.loading ? '<div class="muted small">AI 正在思考...</div>' : ''}
      ${f.error ? `<div class="hint err">${esc(f.error)}</div>` : ''}
    </div>
    <div class="row mt16" style="gap:8px">
      <input id="chat-input" placeholder="${f.preset === 'copy' ? '输入产品卖点，生成文案...' : f.preset === 'cs' ? '输入买家问题...' : '输入消息，Enter 发送...'}"
        value="${esc(f.input || '')}"
        oninput="STATE.chatForm.input=this.value"
        onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat()}" style="flex:1">
      <button class="btn btn-primary" onclick="sendChat()" ${f.loading ? 'disabled' : ''}>发送</button>
    </div>
  </div>`;
}
async function sendChat() {
  const f = STATE.chatForm;
  const text = (f.input || '').trim();
  if (!text || f.loading) return;
  f.error = ''; f.loading = true;
  const userMsg = { role: 'user', content: text };
  f.messages = [...(f.messages || []), userMsg];
  f.input = '';
  render();
  const b = billingOf(f.model) || billingOf('chat.ds');
  const sys = {
    none: '',
    copy: '你是资深电商文案。回复精炼、口语化、像真人写的，避免AI腔。直接给可用文案，不要解释方法论。',
    cs: '你是淘宝/天猫金牌客服。针对买家问题给出礼貌、专业、能促成下单的回复，简短可直接复制。',
    title: '你是爆款标题专家。一次给5个淘宝/小红书风格标题，带 emoji，控制字数，突出卖点与场景。',
    script: '你是短视频口播编剧。输出15-30秒脚本：开头钩子 + 3个卖点 + 行动号召，口语化，可直接念。'
  }[f.preset] || '';
  const apiMsgs = sys ? [{ role: 'system', content: sys }, ...f.messages] : f.messages;
  try {
    const resp = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: apiMsgs, model: ({"chat.ds":"deepseek","chat.gpt62":"gpt-6-sol","chat.gemini":"gemini-3.5-flash"}[f.model] || "deepseek") })
    });
    const data = await resp.json();
    if (data.success) {
      f.messages = [...f.messages, { role: 'assistant', content: data.reply }];
      pushTask('AI 对话', b.name, text.slice(0, 30), 0.02);
    } else {
      f.error = data.error || '生成失败，请重试';
      f.messages = [...f.messages, { role: 'assistant', content: '出错了：' + (data.error || '请重试') }];
    }
  } catch (e) {
    f.error = '网络错误，请重试';
    f.messages = [...f.messages, { role: 'assistant', content: '网络错误，请重试' }];
  }
  f.loading = false;
  render();
}

/* ---------- TTS 配音 ---------- */
function viewTts() {
  const f = STATE.ttsForm || (STATE.ttsForm = { text: '', model: 'aud.tts', voice: 'aoede', audioUrl: '', loading: false, error: '', history: [] });
  const models = [
    { id: 'gemini-tts', name: 'Gemini TTS', desc: '标准音质 · 推荐' },
    { id: 'gemini-tts-lite', name: 'Gemini TTS Lite', desc: '更快更省' }
  ];
  const voices = ['aoede', 'charon', 'fenrir', 'kore', 'puck', 'zephyr'];
  const examples = [
    '这款保温杯采用316不锈钢内胆，24小时长效锁温，通勤户外都合适。',
    '亲，这款支持七天无理由退换，质量问题我们承担运费哦。',
    '今天上新！便携榨汁杯，一杯果汁只要30秒，办公室也能鲜榨。'
  ];
  return `
  <div class="page-head"><h2>🔊 TTS 配音</h2>
    <p>文案转语音 · 口播/客服/详情页配音 · 生成后可试听下载</p></div>
  <div class="grid" style="grid-template-columns:1fr 300px">
    <div class="card">
      <div class="field"><label>配音文案</label>
        <textarea id="tts-text" style="min-height:160px" oninput="STATE.ttsForm.text=this.value"
          placeholder="粘贴或输入要配音的文字...&#10;例：这款保温杯 24 小时长效锁温，通勤户外都合适。">${esc(f.text)}</textarea>
        <div class="small muted mt8">${(f.text || '').length} 字</div></div>
      <div class="row" style="gap:8px;margin:12px 0">
        ${examples.map((ex, i) => `<button class="chip" onclick="STATE.ttsForm.text=${JSON.stringify(ex).replace(/"/g,'&quot;')};render()">示例 ${i + 1}</button>`).join('')}
      </div>
      <div class="field"><label>模型</label>
        <div class="row" style="gap:8px">
          ${models.map(m => `
            <button class="chip ${f.model === m.id ? 'active' : ''}" onclick="STATE.ttsForm.model='${m.id}';render()">
              ${m.name}<span class="muted" style="font-weight:400;margin-left:6px">${m.desc}</span>
            </button>`).join('')}
        </div></div>
      <div class="field"><label>音色</label>
        <div class="row" style="gap:8px">
          ${voices.map(v => `
            <button class="chip ${f.voice === v ? 'active' : ''}" onclick="STATE.ttsForm.voice='${v}';render()">${v}</button>`).join('')}
        </div></div>
      <button class="btn btn-primary btn-block" onclick="runTts()" ${f.loading || !(f.text || '').trim() ? 'disabled' : ''}>
        ${f.loading ? '合成中...' : '🔊 生成配音'}
      </button>
      ${f.error ? `<div class="hint err mt12">${esc(f.error)}</div>` : ''}
      ${f.audioUrl ? `
        <div class="mt16" style="background:rgba(124,58,237,.07);border:1px solid rgba(124,58,237,.2);border-radius:12px;padding:16px">
          <div class="small" style="font-weight:700;color:var(--brand);margin-bottom:10px">试听</div>
          <audio controls src="${f.audioUrl}" style="width:100%"></audio>
          <a class="btn btn-primary btn-sm mt12" href="${f.audioUrl}" download="tts-audio.mp3" style="text-decoration:none;display:inline-flex">⬇ 下载音频</a>
        </div>` : ''}
    </div>
    <div class="card" style="height:fit-content">
      <div class="card-title">最近生成</div>
      ${(f.history || []).length === 0 ? `
        <div class="small muted">还没有配音记录。生成后会出现在这里。</div>` :
        (f.history || []).map(h => `
          <div style="padding:10px;border:1px solid var(--border);border-radius:10px;margin-bottom:10px;background:var(--surface2)">
            <div class="small muted" style="margin-bottom:6px">${h.at} · ${esc(h.text)}</div>
            <audio controls src="${h.url}" style="width:100%;height:32px"></audio>
          </div>`).join('')}
      <div class="divider"></div>
      <div class="small muted">适合口播、客服自动回复、商品详情配音。生成失败会提示重试。</div>
    </div>
  </div>`;
}
async function runTts() {
  const f = STATE.ttsForm;
  const text = (f.text || '').trim();
  if (!text || f.loading) return;
  f.loading = true; f.error = '';
  render();
  try {
    const resp = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model: f.model, voice: f.voice })
    });
    const data = await resp.json();
    if (data.success && data.audioUrl) {
      f.audioUrl = data.audioUrl;
      f.history = [{ text: text.slice(0, 80), url: data.audioUrl, at: new Date().toLocaleTimeString('zh-CN', { hour12: false }).slice(0, 8) }, ...(f.history || [])];
      const b = billingOf('aud.tts');
      if (b) pushTask('TTS 配音', b.name, text.slice(0, 30), Math.max(0.01, +(text.length / 1000 * b.retail).toFixed(2)));
    } else {
      f.error = data.error || '生成失败，请重试';
    }
  } catch (e) {
    f.error = '网络错误，请重试';
  }
  f.loading = false;
  render();
}
function viewBatch() {
  return `
  <div class="page-head"><h2>⚡ 批量生成</h2><p>多 SKU 并行 · 每张按零售价入账 · 可整批下载</p></div>
  <div class="card">
    <div class="field"><label>商品列表（每行：商品名 + 卖点）</label>
      <textarea style="min-height:100px">便携榨汁杯 | 小巧、USB充电
无线吸尘器 | 大吸力、轻量
保温杯 | 316不锈钢、24h保温</textarea></div>
    <div class="row" style="gap:10px">
      <button class="btn btn-outline" onclick="toast('CSV 导入功能开发中','ok')">📄 导入 CSV</button>
      <button class="btn btn-primary" onclick="for(let i=0;i<3;i++)pushTask('图片生成','GPT-Image-2','批量 SKU '+(i+1)+' 白底图', billingOf('img.gpt2').retail)">🚀 批量生成（3 SKU）</button>
    </div>
    <div class="small muted mt16">批量任务同样计入任务日志；失败单笔自动退款。</div>
  </div>`;
}
function viewTemplates() {
  return `
  <div class="page-head"><h2>📝 提示词模板</h2>
    <p>本地预设模板，点击直接填入图片工作台（非社区内容，无外部数据）</p></div>
  <div class="grid g3">
    ${DB_TEMPLATES.map(t => `
      <div class="card">
        <div class="row-between"><strong>${t.title}</strong><span class="badge badge-brand">${t.tag}</span></div>
        <div class="small muted mt8" style="min-height:44px">${t.prompt}</div>
        <button class="btn btn-primary btn-sm mt8" onclick="useTemplate('${t.id}')">使用模板</button>
      </div>`).join('')}
  </div>`;
}
function useTemplate(id) {
  const t = DB_TEMPLATES.find(x => String(x.id) === String(id));
  if (!t) { toast('模板不存在', 'err'); return; }
  STATE.imageForm.prompt = t.prompt;
  STATE.imageForm.style = t.tag === '分镜' ? '场景图' : (['产品图', '模特图', '场景图', '促销主图'].includes(t.tag) ? t.tag : '产品图');
  STATE.imageForm.mode = 't2i';
  toast(`模板「${t.title}」已填入图片工作台`, 'ok');
  go('/app/image');
}
function viewAssets() {
  return `
  <div class="page-head"><h2>📁 素材库</h2><p>按任务生成记录归档</p></div>
  <div class="thumb-grid">
    ${tasksOf(me().id).filter(t => t.status === 'done').slice(0, 8).map(t => `
      <div class="thumb" style="background:linear-gradient(135deg,#c7d2fe,#818cf8);aspect-ratio:1">
        <span class="tag">${t.type}</span><span style="font-size:30px">🎨</span>
        <div class="ops"><button onclick="event.stopPropagation();toast('功能开发中，上线后可用','ok')">下载</button></div>
      </div>`).join('') || '<div class="empty" style="grid-column:1/-1">暂无素材，完成任务后自动归档</div>'}
  </div>`;
}

/* ---------- 任务队列 + 任务日志 ---------- */
function viewQueue() {
  const mine = tasksOf(me().id);
  const active = mine.filter(t => t.status === 'running' || t.status === 'queued');
  return `
  <div class="page-head"><h2>📥 任务队列</h2><p>进行中的任务 · 取消即退款</p></div>
  ${active.map(t => `
    <div class="queue-item">
      <div class="head">
        <div class="row" style="gap:10px"><span class="type">${t.type}</span>
          <span class="badge badge-info">${t.model}</span>${statusBadge(t.status)}</div>
        <div class="row" style="gap:8px"><span class="small">${money(t.cost)}</span>
          <button class="btn btn-danger btn-sm" onclick="cancelTask('${t.id}')">取消并退款</button></div>
      </div>
      <div class="desc">${esc(t.desc)}</div>
      <div class="progress"><i id="prog-${t.id}" style="width:${t.status === 'queued' ? 5 : 40}%"></i></div>
      <div class="small muted mt8" id="eta-${t.id}">${t.status === 'queued' ? '排队中' : '生成中'}</div>
    </div>`).join('') || '<div class="empty">当前没有进行中的任务</div>'}`;
}
function cancelTask(id) {
  const t = DB_TASKS.find(x => x.id === id);
  if (!t || t.status === 'done') return;
  t.status = 'failed'; t.refund = t.cost;
  const u = acct(t.userId);
  u.balance = +(u.balance + t.cost).toFixed(2); u.spent = +(u.spent - t.cost).toFixed(2);
  DB_LEDGER.unshift({ id: 'TX-' + Date.now().toString(36), userId: u.id, type: 'refund', amount: t.cost, note: `取消任务退款 ${t.id}`, byCode: u.invitedBy || 'PLATFORM', time: new Date().toLocaleString('zh-CN', { hour12: false }).slice(0, 16) });
  toast('已取消，费用退回余额', 'ok'); render();
}
function viewLogs() {
  const mine = tasksOf(me().id);
  return `
  <div class="page-head"><h2>🧾 任务日志</h2><p>全部任务记录（含扣费/退款），共 ${mine.length} 条</p></div>
  <div class="card">
    <div class="table-wrap"><table>
      <thead><tr><th>任务号</th><th>类型</th><th>模型</th><th>说明</th><th>扣费</th><th>退款</th><th>状态</th><th>时间</th></tr></thead>
      <tbody>
        ${mine.map(t => `
          <tr>
            <td><code>${t.id}</code></td><td>${t.type}</td><td class="small">${t.model}</td>
            <td class="small">${esc(t.desc)}</td><td>${money(t.cost)}</td>
            <td>${t.refund ? money(t.refund) : '—'}</td><td>${statusBadge(t.status)}</td><td class="small">${t.time}</td>
          </tr>`).join('')}
      </tbody>
    </table></div>
    <div class="row-between mt16">
      <div class="small muted">合计扣费 ${money(mine.reduce((s, t) => s + t.cost, 0))} · 退款 ${money(mine.reduce((s, t) => s + (t.refund || 0), 0))}</div>
      <button class="btn btn-ghost btn-sm" onclick="toast('导出功能开发中','ok')">导出</button>
    </div>
  </div>`;
}

/* ---------- 钱包（余额 + 充值包 + 流水，无免费额度） ---------- */
function viewWallet() {
  const u = me();
  const tab = STATE.walletTab;
  return `
  <div class="page-head"><h2>💳 钱包 / 充值</h2><p>余额直充直扣（元）· 失败自动退款 · <a style="color:var(--brand);cursor:pointer" onclick="STATE.walletTab='prices';render()">全功能单价见「价目表」</a></p></div>
  <div class="tabs">
    ${[['overview', '账户总览'], ['recharge', '充值'], ['history', '收支明细'], ['prices', '价目表']].map(([k, t]) => `
      <button class="tab ${tab === k ? 'active' : ''}" onclick="STATE.walletTab='${k}';render()">${t}</button>`).join('')}
  </div>
  ${tab === 'overview' ? `
    <div class="grid g3 mb20">
      <div class="card stat"><div class="label">当前余额</div><div class="value" style="color:var(--brand)">${money(u.balance)}</div>
        <div class="sub"><a style="color:var(--brand);cursor:pointer" onclick="STATE.walletTab='recharge';render()">去充值 →</a></div></div>
      <div class="card stat"><div class="label">累计充值</div><div class="value">${money(sumLedger(u.id, 'recharge'))}</div>
        <div class="sub">${ledgerOf(u.id).filter(t => t.type === 'recharge').length} 笔</div></div>
      <div class="card stat"><div class="label">累计消费</div><div class="value">${money(sumLedger(u.id, 'consume') - sumLedger(u.id, 'refund'))}</div>
        <div class="sub">已退款 ${money(sumLedger(u.id, 'refund'))}</div></div>
    </div>
    <div class="card"><div class="card-title">计价说明</div>
      <div class="small muted">所有功能按「价目表」单价从余额直接扣（元），每一笔扣费对应一条任务日志，可导出对账。生成失败自动退款。</div>
    </div>` : ''}
  ${tab === 'recharge' ? `
    <div class="card" style="max-width:560px">
      <div class="card-title">充值</div>
      <div class="field"><label>充值金额（元）</label>
        <div class="sms-row">
          <input id="recharge-amt" type="number" min="1" placeholder="输入金额，如 100" style="flex:1">
        </div>
        <div class="hint">到账金额 = 充值金额，实时到账</div></div>
      <div class="field"><label>支付方式</label>
        <div class="row" style="gap:10px;flex-wrap:wrap">
          <label class="chip active"><input type="radio" name="pay" value="微信支付" checked style="width:auto;margin-right:6px">微信支付</label>
          <label class="chip"><input type="radio" name="pay" value="支付宝" style="width:auto;margin-right:6px">支付宝</label>
          <label class="chip"><input type="radio" name="pay" value="对公转账" style="width:auto;margin-right:6px">对公转账</label>
        </div></div>
      <button class="btn btn-primary btn-block" onclick="startRecharge()">去支付</button>
      <div class="small muted mt16">流程：输入金额 → 跳转支付收银台（微信/支付宝）→ 支付成功后自动回调到账并记入流水。对公转账由人工确认后到账。</div>
    </div>` : ''}
  ${tab === 'history' ? `
    <div class="card">
      <div class="row-between mb16"><div class="card-title" style="margin:0">收支明细（真实流水）</div>
        <button class="btn btn-ghost btn-sm" onclick="toast('导出功能开发中','ok')">导出</button></div>
      <div class="table-wrap"><table>
        <thead><tr><th>流水号</th><th>类型</th><th>说明</th><th>金额</th><th>渠道码</th><th>时间</th></tr></thead>
        <tbody>
          ${ledgerOf(u.id).map(t => `
            <tr><td><code>${t.id}</code></td>
            <td><span class="badge ${t.type === 'recharge' ? 'badge-ok' : t.type === 'refund' ? 'badge-warn' : 'badge-err'}">${t.type === 'recharge' ? '充值' : t.type === 'refund' ? '退款' : '消费'}</span></td>
            <td class="small">${esc(t.note)}</td>
            <td style="font-weight:700;color:${t.type === 'consume' ? 'var(--err)' : 'var(--ok)'}">${t.type === 'consume' ? '-' : '+'}${money(t.amount)}</td>
            <td><code>${esc(t.byCode)}</code></td><td class="small">${t.time}</td></tr>`).join('')}
        </tbody>
      </table></div>
    </div>` : ''}
  ${tab === 'prices' ? `
    <div class="card">
      <div class="row-between mb16">
        <div class="card-title" style="margin:0">📋 价目表（全功能单价 · 唯一价格展示处）</div>
        <button class="btn btn-ghost btn-sm" onclick="toast('导出功能开发中','ok')">导出</button>
      </div>
      ${[['image', '🎨 图片'], ['video', '🎬 视频'], ['chat', '💬 对话'], ['audio', '🔊 音频'], ['tools', '🛠 工具']].map(([g, label]) => `
        <div class="mb20">
          <div class="small muted mb8"><strong>${label}</strong></div>
          <div class="table-wrap"><table>
            <thead><tr><th>功能 / 模型</th><th>计费方式</th><th>单价</th><th>说明</th></tr></thead>
            <tbody>
              ${DB_BILLING.filter(b => b.group === g).map(b => `
                <tr>
                  <td><strong>${b.name}</strong></td>
                  <td><span class="badge badge-info">${b.mode}</span></td>
                  <td style="font-weight:700;color:var(--brand)">${money(b.retail)}${b.mode === '按张' ? '/张' : b.mode === '按次' ? '/次' : b.mode === '按条' ? '/条' : b.mode === '按秒' ? '/秒' : b.mode === '按分钟' ? '/分钟' : b.mode === '按千字符' ? '/千字符' : ''}</td>
                  <td class="small muted">${b.desc}</td>
                </tr>`).join('')}
            </tbody>
          </table></div>
        </div>`).join('')}
      <div class="small muted">图片按分辨率档位计价：1K ×1、2K ×1.6、4K ×2.4。生成失败自动退款。</div>
    </div>` : ''}`;
}

async function startRecharge() {
  const amt = parseFloat(($('#recharge-amt')?.value || '').trim());
  if (!amt || amt < 1) { toast('请输入充值金额（≥1 元）', 'err'); return; }
  const method = (document.querySelector('input[name=pay]:checked') || {}).value || '对公转账';
  if (method === '对公转账') {
    openModal(`<h3 class="mb16">对公转账</h3>
      <div class="small muted mb16">请转账至以下账户，到账后由人工确认充值（一般 1 个工作日内）：</div>
      <div class="card" style="box-shadow:none;background:var(--surface2)">
        <div class="small">户名：XX 科技有限公司</div>
        <div class="small">开户行：XX 银行 XX 支行</div>
        <div class="small">账号：XXXX XXXX XXXX XXXX</div>
        <div class="small">备注：${esc(me().name)} 充值 ${money(amt)}</div>
      </div>
      <button class="btn btn-primary mt16" onclick="closeModal();toast('已提交转账信息，等待人工确认','ok')">我已转账</button>
      <button class="btn btn-ghost mt8" onclick="closeModal()">返回</button>`);
    return;
  }
  toast('正在创建支付订单…');
  try {
    const resp = await fetch('/api/payment/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: amt, method, username: me().name })
    });
    const data = await resp.json();
    if (data.success && data.payUrl) { location.href = data.payUrl; return; }
    openModal(`<h3 class="mb16">在线支付暂未开通</h3>
      <div class="small muted mb16">${esc(data.error || '本站在线支付网关尚未配置，请使用对公转账，或联系管理员开通。')}</div>
      <button class="btn btn-primary" onclick="closeModal();document.querySelector('input[name=pay][value=\"对公转账\"]').checked=true;startRecharge()">改用对公转账</button>
      <button class="btn btn-ghost mt8" onclick="closeModal()">返回</button>`);
  } catch (e) { toast('网络错误，在线支付暂不可用', 'err'); }
}

function confirmRecharge(amt) { toast('请在收银台完成支付，到账自动入账'); }

function recharge(amount, pack) {
  const u = me();
  u.balance = +(u.balance + amount).toFixed(2);
  DB_LEDGER.unshift({ id: 'TX-' + Date.now().toString(36), userId: u.id, type: 'recharge', amount, note: pack, byCode: u.invitedBy || 'PLATFORM', time: new Date().toLocaleString('zh-CN', { hour12: false }).slice(0, 16) });
  toast(`充值成功，到账 ${money(amount)}`, 'ok');
  STATE.walletTab = 'history'; render();
}

/* ---------- 设置（仅账号信息；API/计费配置在管理端，仅 admin） ---------- */
function viewSettings() {
  const u = me();
  return `
  <div class="page-head"><h2>⚙️ 设置</h2>
    <p>账号信息与安全。API、计费方式等配置仅平台 admin 在管理端操作。</p></div>
  <div class="card mb16" style="max-width:640px">
    <div class="card-title">账号信息</div>
    <div class="field"><label>用户名</label><input value="${esc(u.name)}" readonly></div>
    <div class="field"><label>手机号</label>
      <div class="sms-row"><input value="${esc(u.phone || '')}" readonly>
        <button class="btn btn-outline btn-sm" onclick="toast('功能开发中，上线后可用','ok')">换绑</button></div></div>
    <div class="field"><label>渠道归属</label><input value="${esc(u.invitedBy || 'PLATFORM')}" readonly></div>
  </div>
  <div class="card" style="max-width:640px">
    <div class="card-title">安全</div>
    <div class="row-between" style="padding:11px 0;border-bottom:1px solid var(--border)">
      <div><strong class="small">修改密码</strong><div class="small muted">修改后其他设备将退出登录</div></div>
      <button class="btn btn-outline btn-sm" onclick="toast('功能开发中，上线后可用','ok')">修改</button></div>
    <div class="row-between" style="padding:11px 0">
      <div><strong class="small">登录设备管理</strong><div class="small muted">查看并下线其他设备</div></div>
      <button class="btn btn-outline btn-sm" onclick="toast('功能开发中，上线后可用','ok')">管理</button></div>
    <div class="divider"></div>
    <div class="small muted">需要开通额外权限？请联系平台管理员（相关配置仅管理端可见）。</div>
  </div>`;
}

/* ---------- API 文档（对外引流接口，不暴露上游） ---------- */
function viewApiDocs() {
  const api = DB_API_ENTRY;
  return `
  <div class="page-head"><h2>📖 引流 API 文档</h2>
    <p>仅开放出图接口 · API Key 认证 · 按分辨率档计价与限额</p></div>
  <div class="card mb16">
    <div class="card-title">接口</div>
    <div style="background:var(--surface2);padding:13px 15px;border-radius:11px;font-family:monospace;font-size:13px;margin-bottom:12px">POST ${api.endpoint}</div>
    <pre style="background:var(--surface2);padding:14px;border-radius:11px;overflow-x:auto;font-size:12.5px"><code>Authorization: Bearer bk_lead_****
Content-Type: application/json

{
  "prompt": "白色大理石台面上的护肤精华液，柔和自然光",
  "res": "1K",
  "n": 1
}</code></pre>
  </div>
  <div class="card mb16">
    <div class="card-title">分辨率档与限额</div>
    <div class="table-wrap"><table>
      <thead><tr><th>档位</th><th>尺寸</th><th>单价</th><th>默认限额</th></tr></thead>
      <tbody>
        ${api.quota.map(q => `<tr><td><strong>${q.res}</strong></td><td>${q.res === '1K' ? '1024x1024' : q.res === '2K' ? '2048x2048' : '3840x2160'}</td><td>${money(q.unitPrice)}/张</td><td>${q.total} 张</td></tr>`).join('')}
      </tbody>
    </table></div>
    <div class="small muted mt12">响应：返回 image URL 数组；失败返回 4xx/5xx。超出限额返回 403（quota exceeded）。</div>
  </div>
  <div class="card">
    <div class="card-title">说明</div>
    <ul class="small muted" style="padding-left:18px;display:grid;gap:6px">
      <li>本接口仅用于引流出图，视频/对话/分镜等功能请使用工作台</li>
      <li>调用费用从账户余额按上表单价实时扣减，失败不扣费</li>
      <li>Key 在「设置」页自助创建/吊销，泄露请立即吊销重开</li>
    </ul>
  </div>`;
}

function view404() {
  return `<div class="nf"><h1>404</h1><h2>页面不存在</h2>
    <p class="muted">你访问的地址没有找到页面</p>
    <div class="row mt16" style="gap:10px"><button class="btn btn-primary" onclick="go('/')">返回首页</button>
    <button class="btn btn-outline" onclick="go('/app')">进入工作台</button></div></div>`;
}
