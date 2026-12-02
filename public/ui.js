/* ============ UI 工具（任务入账：写 DB_TASKS + DB_LEDGER + 扣余额） ============ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg, type = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  $('#toast').appendChild(el);
  setTimeout(() => el.remove(), 2800);
}
function openModal(html) { $('#modal-root').innerHTML = `<div class="modal-mask" onclick="if(event.target===this)closeModal()"><div class="modal">${html}</div></div>`; }
function closeModal() { $('#modal-root').innerHTML = ''; }
function go(hash) { location.hash = hash; }
function currentRoute() { return location.hash.replace(/^#/, '') || '/'; }
function money(n) { return '¥' + (+n).toFixed(2); }
/* ===== 会话持久化（刷新/切换页面不掉线） ===== */
function saveSession() {
  try { localStorage.setItem('bk_session', JSON.stringify({ accountId: SESSION.accountId, role: SESSION.role, authed: true })); } catch {}
}
function loadSession() {
  try {
    const s = JSON.parse(localStorage.getItem('bk_session') || 'null');
    if (s && s.authed && acct(s.accountId)) {
      SESSION.authed = true; SESSION.accountId = s.accountId; SESSION.role = s.role;
      return true;
    }
  } catch {}
  return false;
}
function clearSession() {
  try { localStorage.removeItem('bk_session'); } catch {}
  SESSION.authed = false; SESSION.accountId = null; SESSION.role = 'guest';
}

const STATE = {
  sidebarOpen: false,
  dark: localStorage.getItem('bk_dark') === '1',
  imageForm: { model: 'img.nano', ratio: '1K', count: 1, style: '产品图', seed: '', mode: 't2i', prompt: '', neg: '模糊, 水印, 文字, 畸形, 低质量' },
  videoForm: { model: 'vid.mini', duration: '15', vmode: 'basic' },
  assetFilter: 'all',
  walletTab: 'overview',
  settingsTab: 'api',
  loginTab: 'login',
  authMsg: '',
  billingTab: 'image',
  queueTab: 'active',
  orderFilter: 'all',
  logFilter: 'all',
  loginFails: 0,
  loginLocked: false,
  userSearch: ''
};
if (STATE.dark) document.documentElement.classList.add('dark');

function toggleDark() {
  STATE.dark = !STATE.dark;
  document.documentElement.classList.toggle('dark', STATE.dark);
  localStorage.setItem('bk_dark', STATE.dark ? '1' : '0');
}
function toggleSidebar(force) {
  STATE.sidebarOpen = force !== undefined ? force : !STATE.sidebarOpen;
  const sb = $('#sidebar'); const sc = $('#scrim');
  if (sb) sb.classList.toggle('open', STATE.sidebarOpen);
  if (sc) sc.classList.toggle('hidden', !STATE.sidebarOpen);
}

function statusBadge(s) {
  const map = {
    running: ['badge-info', '生成中'], queued: ['badge-warn', '排队中'], done: ['badge-ok', '已完成'],
    failed: ['badge-err', '失败·已退款'], active: ['badge-ok', '正常'], banned: ['badge-err', '已封禁']
  };
  const [cls, txt] = map[s] || ['badge-info', s];
  return `<span class="badge ${cls}">${txt}</span>`;
}
function scorePw(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 3);
}
function strengthHtml(n) {
  return `<div class="strength"><i class="${n >= 1 ? 'on' + n : ''}"></i><i class="${n >= 2 ? 'on' + n : ''}"></i><i class="${n >= 3 ? 'on' + n : ''}"></i></div>
  <div class="hint">${n === 0 ? '建议 8 位以上，混合大小写、数字、符号' : n === 1 ? '强度：弱' : n === 2 ? '强度：中' : '强度：强'}</div>`;
}

/* ===== 提交生成任务：真实入账 ===== */
let qSeq = 1032;
function pushTask(type, modelName, desc, cost) {
  const u = me();
  if (!SESSION.authed) { toast('请先登录', 'err'); return; }
  if ((u.balance ?? 0) < cost) { toast('余额不足，请先充值', 'err'); go('/app/wallet'); return; }
  const task = {
    id: 'Q-' + (qSeq++), userId: u.id, type, model: modelName, desc,
    cost, status: 'queued', refund: 0,
    time: new Date().toLocaleString('zh-CN', { hour12: false }).slice(0, 16)
  };
  DB_TASKS.unshift(task);
  /* 实时扣款入账 */
  u.balance = +(u.balance - cost).toFixed(2);
  u.spent = +(u.spent + cost).toFixed(2);
  DB_LEDGER.unshift({ id: 'TX-' + Date.now().toString(36), userId: u.id, type: 'consume', amount: cost, note: `${type} · ${modelName}`, byCode: u.invitedBy || 'PLATFORM', time: task.time });
  render();
  toast(`已入账并加入队列：${type} ${money(cost)}`, 'ok');
  setTimeout(() => {
    task.status = 'running'; render();
    const timer = setInterval(() => {
      if (task.status !== 'running') { clearInterval(timer); return; }
      const el = document.getElementById('prog-' + task.id);
      if (el) {
        const cur = parseFloat(el.style.width) || 0;
        const next = Math.min(100, cur + (type === '视频生成' ? 7 : 18));
        el.style.width = next + '%';
        const et = document.getElementById('eta-' + task.id);
        if (et) et.textContent = `生成中 · ${next}%`;
        if (next >= 100) {
          clearInterval(timer);
          task.status = 'done';
          if (et) et.textContent = '已完成';
          toast(`任务完成：${task.id}`, 'ok');
          render();
        }
      } else { render(); }
    }, 700);
  }, 900);
}

/* ===== 账号/流水持久化（注册的账号刷新不丢） ===== */
function saveAccounts() {
  try { localStorage.setItem('bk_db', JSON.stringify({ accounts: DB_ACCOUNTS, ledger: DB_LEDGER, tasks: DB_TASKS, perms: DB_PERMS })); } catch {}
}
function loadAccounts() {
  try {
    const d = JSON.parse(localStorage.getItem('bk_db') || 'null');
    if (!d) return false;
    if (Array.isArray(d.accounts) && d.accounts.length) {
      // merge: keep built-in admin, add stored accounts
      d.accounts.forEach(a => { if (!DB_ACCOUNTS.find(x => x.id === a.id || x.name === a.name)) DB_ACCOUNTS.push(a); });
    }
    if (Array.isArray(d.ledger) && d.ledger.length) DB_LEDGER.unshift(...d.ledger.filter(t => !DB_LEDGER.find(x => x.id === t.id)));
    if (Array.isArray(d.tasks) && d.tasks.length) DB_TASKS.unshift(...d.tasks.filter(t => !DB_TASKS.find(x => x.id === t.id)));
    if (d.perms) Object.assign(DB_PERMS, d.perms);
    return true;
  } catch { return false; }
}
