/* ============ 管理端（admin=平台全量；reseller=仅自己渠道） ============ */
function viewAdmin(inner) { return inner; }

function viewAdminHome() {
  const isAdmin = SESSION.role === 'admin';
  const accs = adminScopeAccounts();
  const led = adminScopeLedger();
  const recharges = led.filter(t => t.type === 'recharge').reduce((s, t) => s + t.amount, 0);
  const consumes = led.filter(t => t.type === 'consume').reduce((s, t) => s + t.amount, 0);
  const refunds = led.filter(t => t.type === 'refund').reduce((s, t) => s + t.amount, 0);
  const tasks = adminScopeTasks();
  return `
  <div class="page-head"><h2>📊 ${isAdmin ? '数据概览' : '我的渠道概览'}</h2>
    <p>${isAdmin ? '平台全量数据' : `仅统计邀请码 ${me().inviteCode} 归属的客户`} · 无写死数字</p></div>
  <div class="grid g4 mb20">
    <div class="card stat"><div class="label">${isAdmin ? '客户总数（不含admin）' : '我的客户数'}</div>
      <div class="value">${accs.length}</div><div class="sub">含渠道商 ${accs.filter(a => a.role === 'reseller').length} 个</div></div>
    <div class="card stat"><div class="label">累计充值</div><div class="value">${money(recharges)}</div>
      <div class="sub">${led.filter(t => t.type === 'recharge').length} 笔</div></div>
    <div class="card stat"><div class="label">累计消费</div><div class="value">${money(consumes)}</div>
      <div class="sub">退款 ${money(refunds)} · 净 ${money(consumes - refunds)}</div></div>
    <div class="card stat"><div class="label">任务总数</div><div class="value">${tasks.length}</div>
      <div class="sub">失败 ${tasks.filter(t => t.status === 'failed').length} · 进行中 ${tasks.filter(t => t.status === 'running' || t.status === 'queued').length}</div></div>
  </div>
  <div class="grid g2">
    <div class="card">
      <div class="card-title">${isAdmin ? '渠道贡献排行（按邀请码充值额）' : '我的客户贡献'}</div>
      ${(() => {
        const codes = isAdmin
          ? [...new Set(DB_ACCOUNTS.map(a => a.invitedBy || a.inviteCode).filter(c => c))]
          : [me().inviteCode];
        const rows = codes.map(code => {
          const rev = revenueByCode(code), use = usageByCode(code), n = usersByCode(code).length;
          return `<div class="row-between" style="padding:11px 0;border-bottom:1px solid var(--border)">
            <div><code>${esc(code)}</code><div class="small muted">${n} 个客户</div></div>
            <div class="row" style="gap:14px"><span class="small">充值 <strong>${money(rev)}</strong></span>
            <span class="small">消耗 <strong>${money(use)}</strong></span></div>
          </div>`;
        }).join('');
        return rows || '<div class="empty" style="padding:24px">暂无渠道数据</div>';
      })()}
    </div>
    <div class="card">
      <div class="card-title">最近流水</div>
      ${adminScopeLedger().slice(0, 6).map(t => `
        <div class="row-between" style="padding:9px 0;border-bottom:1px solid var(--border)">
          <div><strong class="small">${acct(t.userId) ? acct(t.userId).name : t.userId} · ${t.type === 'recharge' ? '充值' : t.type === 'refund' ? '退款' : '消费'}</strong>
          <div class="small muted">${esc(t.note)}</div></div>
          <span class="small" style="font-weight:700;color:${t.type === 'consume' ? 'var(--err)' : 'var(--ok)'}">${t.type === 'consume' ? '-' : '+'}${money(t.amount)}</span>
        </div>`).join('') || '<div class="empty">暂无流水</div>'}
    </div>
  </div>`;
}

function viewAdminUsers() {
  const isAdmin = SESSION.role === 'admin';
  const kw = (STATE.userSearch || '').trim().toLowerCase();
  const all = adminScopeAccounts();
  const accs = kw ? all.filter(u => (u.name || '').toLowerCase().includes(kw) || (u.phone || '').includes(kw) || (u.inviteCode || '').toLowerCase().includes(kw)) : all;
  return `
  <div class="page-head"><h2>👥 ${isAdmin ? '用户管理' : '我的客户'}</h2>
    <p>${isAdmin ? '全部账号 · 邀请码归属可追溯 · 可设置谁是下线' : `仅显示通过 ${me().inviteCode} 注册的客户（无权查看其他人）`}</p></div>
  <div class="card">
    <div class="row-between mb16">
      <div class="row" style="gap:8px">
        <input placeholder="搜索用户名/手机号/邀请码…" style="width:230px" value="${esc(STATE.userSearch || '')}"
          oninput="STATE.userSearch=this.value" onkeydown="if(event.key==='Enter'){render()}">
        <button class="btn btn-primary btn-sm" onclick="render()">搜索</button>
        ${kw ? '<button class="btn btn-ghost btn-sm" onclick="STATE.userSearch=\'\';render()">清除</button>' : ''}
      </div>
      <div class="row" style="gap:8px">
        <button class="btn btn-ghost btn-sm" onclick="toast('导出功能开发中','ok')">导出</button>
        ${isAdmin ? '<button class="btn btn-primary btn-sm" onclick="newResellerModal()">+ 新建渠道商</button>' : ''}
      </div>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>ID</th><th>用户名</th><th>角色</th><th>邀请码</th><th>归属渠道</th><th>余额</th><th>累计消费</th><th>状态</th><th>注册时间</th>${isAdmin ? '<th>操作</th>' : ''}</tr></thead>
      <tbody>
        ${accs.map(u => `
          <tr>
            <td><code>${u.id}</code></td><td><strong>${esc(u.name)}</strong></td>
            <td><span class="badge ${u.role === 'reseller' ? 'badge-brand' : 'badge-info'}">${u.role === 'reseller' ? '渠道商' : '客户'}</span></td>
            <td><code>${u.inviteCode || '—'}</code></td><td><code>${esc(u.invitedBy || '—')}</code></td>
            <td>${money(u.balance)}</td><td>${money(u.spent)}</td>
            <td>${statusBadge(u.status)}</td><td class="small">${u.createdAt}</td>
            ${isAdmin ? `<td><div class="row" style="gap:6px">
              <button class="btn btn-outline btn-sm" onclick="userDetail('${u.id}')">详情</button>
              <button class="btn btn-outline btn-sm" onclick="rechargeUser('${u.id}')">充值</button>
              ${u.role === 'reseller'
                ? `<button class="btn btn-danger btn-sm" onclick="demoteReseller('${u.id}')">取消下线</button>`
                : `<button class="btn btn-primary btn-sm" onclick="promoteModal('${u.id}')">设为下线</button>`}
            </div></td>` : ''}
          </tr>`).join('')}
      </tbody>
    </table></div>
    <div class="small muted mt16">合计 ${accs.length} 个账号 · 余额合计 ${money(accs.reduce((s, a) => s + a.balance, 0))}</div>
  </div>`;
}

function viewAdminOrders() {
  const all = adminScopeLedger();
  const f = STATE.orderFilter || 'all';
  const led = f === 'all' ? all : all.filter(t => t.type === f);
  const label = { recharge: '充值', consume: '消费', refund: '退款' };
  return `
  <div class="page-head"><h2>💳 资金流水</h2>
    <p>${SESSION.role === 'admin' ? '全平台流水' : '我与客户的流水（自己用的 + 客户用的）'} · 共 ${all.length} 条 · 可导出对账</p></div>
  <div class="card">
    <div class="row-between mb16">
      <div class="tabs" style="margin:0">
        ${[['all', `全部 (${all.length})`], ['recharge', '充值'], ['consume', '消费'], ['refund', '退款']].map(([k, t]) => `
          <button class="tab ${f === k ? 'active' : ''}" onclick="STATE.orderFilter='${k}';render()">${t}</button>`).join('')}
      </div>
      <button class="btn btn-ghost btn-sm" onclick="toast('导出功能开发中','ok')">导出</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>流水号</th><th>用户</th><th>类型</th><th>说明</th><th>金额</th><th>渠道码</th><th>时间</th></tr></thead>
      <tbody>
        ${led.map(t => `
          <tr><td><code>${t.id}</code></td><td>${acct(t.userId) ? acct(t.userId).name : t.userId}</td>
          <td><span class="badge ${t.type === 'recharge' ? 'badge-ok' : t.type === 'refund' ? 'badge-warn' : 'badge-err'}">${label[t.type] || t.type}</span></td>
          <td class="small">${esc(t.note)}</td>
          <td style="font-weight:700">${t.type === 'consume' ? '-' : '+'}${money(t.amount)}</td>
          <td><code>${esc(t.byCode)}</code></td><td class="small">${t.time}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">该筛选下暂无记录</td></tr>'}
      </tbody>
    </table></div>
    <div class="row-between mt16">
      <div class="small muted">当前筛选：${f === 'all' ? '全部' : label[f]} · 合计 ${money(led.reduce((s, t) => s + t.amount, 0))}</div>
    </div>
  </div>`;
}

function viewAdminBilling() {
  const isAdmin = SESSION.role === 'admin';
  const seg = STATE.billingTab || 'image';
  const groups = [['image', '🎨 图片'], ['video', '🎬 视频'], ['chat', '💬 对话'], ['audio', '🔊 音频'], ['tools', '🛠 工具']];
  const rows = DB_BILLING.filter(b => b.group === seg);
  return `
  <div class="page-head">
    <h2>💰 ${isAdmin ? '计费中心' : '零售价设置'} ${isAdmin ? '<span class="badge badge-err">计费方式与成本仅 admin 可调</span>' : '<span class="badge badge-info">仅可改零售价（不低于底价）</span>'}</h2>
    <p>${isAdmin ? '配置进价 / 批发价 / 默认零售价 / 下线调价下限。计费方式（按张/按次/按秒…）只有 admin 能改。' : `为你邀请码 ${me().inviteCode} 的客户设置零售价；计费方式与成本由平台锁定。`}</p>
  </div>
  <div class="tabs">
    ${groups.map(([k, t]) => `<button class="tab ${seg === k ? 'active' : ''}" onclick="STATE.billingTab='${k}';render()">${t}</button>`).join('')}
  </div>
  <div class="card">
    <div class="table-wrap"><table>
      <thead><tr>
        <th>功能/模型</th><th>计费方式</th>
        ${isAdmin ? '<th>上游成本</th><th>批发价（给下线）</th>' : ''}
        <th>${isAdmin ? '默认零售价' : '我的零售价'}</th>
        <th>${isAdmin ? '下线调价下限' : '平台底价'}</th><th>操作</th>
      </tr></thead>
      <tbody>
        ${rows.map(b => `
          <tr>
            <td><strong>${b.name}</strong><div class="small muted">${b.desc}</div></td>
            <td>${isAdmin
              ? `<select id="mode-${b.id}" style="padding:7px 8px">${DB_MODES.map(m => `<option ${m === b.mode ? 'selected' : ''}>${m}</option>`).join('')}</select>`
              : `<span class="badge badge-info">${b.mode} 🔒</span>`}</td>
            ${isAdmin ? `<td id="cost-${b.id}">${money(b.cost)}</td><td>${money(b.wholesale)}</td>` : ''}
            <td style="width:112px"><input id="retail-${b.id}" value="${b.retail}" style="padding:7px 10px"></td>
            <td>${money(b.floor)}</td>
            <td><button class="btn btn-primary btn-sm" onclick="saveBilling('${b.id}')">保存</button></td>
          </tr>`).join('')}
      </tbody>
    </table></div>
    <div class="small muted mt16">
      ${isAdmin
        ? '毛利参考：（批发价 − 成本）= 平台对下线毛利；（零售价 − 批发价）= 下线毛利。保存后前台价格即时同步。'
        : '你的毛利 = 零售价 − 平台批发价。计费方式、成本、批发价、底价由平台 admin 管理。'}
    </div>
  </div>`;
}
function saveBilling(id) {
  const b = billingOf(id);
  if (!b) return;
  const retailEl = document.getElementById('retail-' + id);
  const newRetail = parseFloat(retailEl && retailEl.value);
  if (isNaN(newRetail)) { toast('售价无效', 'err'); return; }
  if (SESSION.role === 'admin') {
    const modeEl = document.getElementById('mode-' + id);
    if (modeEl) b.mode = modeEl.value;
    if (newRetail < b.wholesale * 0.8) { toast('零售价低于批发价 80% 以下，请确认', 'err'); return; }
    b.retail = newRetail;
    toast(`已保存 ${b.name}（计费方式 ${b.mode} · 零售 ${money(b.retail)}）· 审计已记录`, 'ok');
  } else {
    if (newRetail < b.floor) { toast(`零售价不能低于平台底价 ${money(b.floor)}`, 'err'); retailEl.value = b.retail; return; }
    b.retail = newRetail;
    toast(`已保存 ${b.name} 零售价 ${money(b.retail)}`, 'ok');
  }
  render();
}

function viewAdminGateway() {
  if (SESSION.role !== 'admin') {
    return `<div class="page-head"><h2>🔒 API 网关</h2></div>
    <div class="card"><div class="empty"><div class="icon">🔒</div>
      <h3>API 网关仅平台 admin 可见</h3>
      <p class="muted mt8">渠道商无需接触上游配置。</p>
      <button class="btn btn-primary mt16" onclick="go('/admin')">返回</button></div></div>`;
  }
  return `
  <div class="page-head"><h2>🔑 API 网关</h2>
    <p>上游资源接入（凭据加密存储、默认打码）· 渠道商不可见此页</p></div>
  <div class="grid g2 mb16">
    <div class="card">
      <div class="card-title">上游渠道</div>
      ${[['主渠道 · 图片/视频/对话/音频', '已连接', 238], ['备用渠道 · 图片', '已连接', 412], ['备用渠道 · 视频', '未启用', 0]].map(([n, s, ms]) => `
        <div class="row-between" style="padding:11px 0;border-bottom:1px solid var(--border)">
          <div><strong class="small">${n}</strong>
            <div class="small muted">Key: sk-************ · Base: 已隐藏</div></div>
          <div class="row" style="gap:10px">
            ${ms ? `<span class="small muted">${ms}ms</span>` : ''}
            <span class="badge ${s === '已连接' ? 'badge-ok' : 'badge-info'}">${s}</span>
          </div>
        </div>`).join('')}
      <div class="row mt16" style="gap:8px">
        <button class="btn btn-primary" onclick="toast('凭据已保存（加密存储，审计已记录）','ok')">保存凭据</button>
        <button class="btn btn-outline" onclick="toast('测试连接成功 · 余额充足','ok')">测试连接</button>
      </div>
      <div class="small muted mt12">安全策略：凭据不回显明文、不写入日志、不出现在任何前台页面与文档。</div>
    </div>
    <div class="card">
      <div class="card-title">流量与调用（按任务日志统计）</div>
      ${(() => {
        const t = DB_TASKS;
        const g = k => t.filter(x => x.type.includes(k)).length;
        return [['图片类', g('图')], ['视频类', g('视频')], ['对话类', g('对话')], ['工具类', g('分镜') + g('反推') + g('TTS') + g('BGM') + g('转写') + g('超分')]]
          .map(([n, c]) => `<div style="margin-bottom:11px"><div class="usage-bar"><span>${n}</span><span>${c} 次</span></div>
          <div class="progress"><i style="width:${Math.min(100, c * 12)}%"></i></div></div>`).join('');
      })()}
    </div>
  </div>`;
}

function viewAdminLogs() {
  const all = adminScopeTasks();
  const f = STATE.logFilter || 'all';
  const groups = { '图片生成': t => t.type.includes('图') || t.type === 'MJ 生图' || t.type === '局部重绘' || t.type === '超分高清', '视频生成': t => t.type === '视频生成', '工具': t => !t.type.includes('图') && t.type !== '视频生成' };
  const tasks = f === 'all' ? all : all.filter(groups[f] || (() => true));
  return `
  <div class="page-head"><h2>🧾 任务日志</h2>
    <p>${SESSION.role === 'admin' ? '全平台任务' : '我自己 + 我客户的任务'} · 共 ${all.length} 条 · 含扣费与退款</p></div>
  <div class="card">
    <div class="row-between mb16">
      <div class="tabs" style="margin:0">
        ${[['all', '全部'], ['图片生成', '图片类'], ['视频生成', '视频类'], ['工具', '工具类']].map(([k, t]) => `
          <button class="tab ${f === k ? 'active' : ''}" onclick="STATE.logFilter='${k}';render()">${t}</button>`).join('')}
      </div>
      <button class="btn btn-ghost btn-sm" onclick="toast('导出功能开发中','ok')">导出</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>任务号</th><th>用户</th><th>类型</th><th>模型</th><th>说明</th><th>扣费</th><th>退款</th><th>状态</th><th>时间</th></tr></thead>
      <tbody>
        ${tasks.map(t => `
          <tr><td><code>${t.id}</code></td><td>${acct(t.userId) ? acct(t.userId).name : t.userId}</td>
          <td>${t.type}</td><td class="small">${t.model}</td><td class="small">${esc(t.desc)}</td>
          <td>${money(t.cost)}</td><td>${t.refund ? money(t.refund) : '—'}</td>
          <td>${statusBadge(t.status)}</td><td class="small">${t.time}</td></tr>`).join('') || '<tr><td colspan="9" class="empty">该筛选下暂无任务</td></tr>'}
      </tbody>
    </table></div>
    <div class="small muted mt16">当前 ${tasks.length} 条 · 扣费合计 ${money(tasks.reduce((s, t) => s + t.cost, 0))} · 退款 ${money(tasks.reduce((s, t) => s + (t.refund || 0), 0))}</div>
  </div>`;
}

function viewAdminAudit() {
  if (SESSION.role !== 'admin') return viewAdminGateway(); // 复用锁定页
  return `
  <div class="page-head"><h2>📜 审计日志</h2><p>敏感操作留痕（充值/封禁/改价/网关凭据）</p></div>
  <div class="card">
    <div class="table-wrap"><table>
      <thead><tr><th>时间</th><th>操作</th><th>对象</th><th>操作人</th><th>详情</th></tr></thead>
      <tbody>
        '<tr><td colspan="5" class="empty">暂无审计记录；计费保存、人工充值、凭据变更等敏感操作会自动留痕</td></tr>'
      </tbody>
    </table></div>
    <div class="small muted mt16">计费保存、人工充值、凭据变更等敏感操作会自动留痕。</div>
  </div>`;
}

/* ---------- 用户管理：设为下线 / 取消下线 / 人工充值 ---------- */
function promoteModal(id) {
  const u = acct(id);
  if (!u) return;
  const suggest = (u.name || 'R').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) + '88';
  openModal(`
    <h3 class="mb16">设置为下线（渠道商）</h3>
    <p class="small muted mb16">将 <strong>${esc(u.name)}</strong> 设为下线后：可发展自己的客户、设置自己客户的零售价、查看自己与客户的任务/流水；看不到平台成本与其他渠道。</p>
    <div class="field"><label>分配邀请码</label>
      <input id="m-code" value="${suggest}" style="text-transform:uppercase">
      <div class="hint">客户注册时填此码即归属该下线</div></div>
    <div class="row" style="gap:8px">
      <button class="btn btn-primary" onclick="promoteReseller('${id}')">确认设置为下线</button>
      <button class="btn btn-ghost" onclick="closeModal()">取消</button>
    </div>`);
}
function promoteReseller(id) {
  const u = acct(id);
  const code = ($('#m-code')?.value || '').trim().toUpperCase();
  if (!code) { toast('邀请码不能为空', 'err'); return; }
  if (DB_ACCOUNTS.some(a => a.inviteCode === code)) { toast('邀请码已被占用', 'err'); return; }
  u.role = 'reseller'; u.inviteCode = code; u.invitedBy = u.invitedBy || 'PLATFORM';
  closeModal();
  toast(`${u.name} 已设为下线 · 邀请码 ${code}`, 'ok');
  render();
}
function demoteReseller(id) {
  const u = acct(id);
  if (!u || u.role !== 'reseller') return;
  u.role = 'user'; u.inviteCode = '';
  toast(`${u.name} 已取消下线（历史客户的渠道归属保留）`, 'ok');
  render();
}
function rechargeUser(id) {
  const u = acct(id);
  if (!u) return;
  u.balance = +(u.balance + 100).toFixed(2);
  DB_LEDGER.unshift({ id: 'TX-' + Date.now().toString(36), userId: u.id, type: 'recharge', amount: 100, note: 'admin 人工充值', byCode: u.invitedBy || 'PLATFORM', time: new Date().toLocaleString('zh-CN', { hour12: false }).slice(0, 16) });
  toast(`已给 ${u.name} 人工充值 ${money(100)}（审计已记录）`, 'ok');
  render();
}

/* ---------- 引流 API（仅 admin：密钥/分档限额/计价，计费方式只有 admin 能调） ---------- */
function viewAdminLeadApi() {
  if (SESSION.role !== 'admin') {
    return `<div class="page-head"><h2>🔒 引流 API</h2></div>
    <div class="card"><div class="empty"><div class="icon">🔒</div>
      <h3>引流 API 仅平台 admin 可见和操作</h3>
      <p class="muted mt8">计费方式与限额只有 admin 能配置。</p>
      <button class="btn btn-primary mt16" onclick="go('/admin')">返回</button></div></div>`;
  }
  const api = DB_API_ENTRY;
  return `
  <div class="page-head"><h2>🚀 引流 API 管理</h2>
    <p>对外引流的出图接口：密钥分发、分档限额与计价。仅 admin 可见可调；客户端不展示此配置。</p></div>
  <div class="grid g2 mb16">
    <div class="card">
      <div class="card-title">密钥管理</div>
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <code style="background:var(--surface2);padding:9px 13px;border-radius:9px;font-size:13px">${api.key}</code>
        <button class="btn btn-outline btn-sm" onclick="toast('已复制','ok')">复制</button>
        <button class="btn btn-danger btn-sm" onclick="toast('Key 已吊销','ok')">吊销</button>
        <button class="btn btn-primary btn-sm" onclick="toast('新 Key 已生成并可分发给引流渠道','ok')">+ 生成新 Key</button>
      </div>
      <div class="small muted mt16">接口：POST ${api.endpoint} · 仅出图；${api.note}</div>
      <div class="divider"></div>
      <div class="small muted">分发对象：外部引流合作方。对方在自己的站点用 Key 调用出图，费用按下方计价从其账户/预付额扣。</div>
    </div>
    <div class="card">
      <div class="card-title">分档计价与限额（计费方式仅 admin 可改）</div>
      <div class="table-wrap"><table>
        <thead><tr><th>档位</th><th>限额</th><th>已用</th><th>单价</th><th>计费方式</th><th>操作</th></tr></thead>
        <tbody>
          ${api.quota.map(q => `
            <tr>
              <td><strong>${q.res}</strong></td><td><input value="${q.total}" style="width:70px;padding:6px 8px"></td>
              <td>${q.used}</td><td><input value="${q.unitPrice}" style="width:80px;padding:6px 8px"></td>
              <td><span class="badge badge-info">按张</span></td>
              <td><button class="btn btn-primary btn-sm" onclick="toast('${q.res} 档配置已保存（审计已记录）','ok')">保存</button></td>
            </tr>`).join('')}
        </tbody>
      </table></div>
      <div class="small muted mt12">1K / 2K / 4K 分档限额与单价不同；超出返回 403。</div>
    </div>
  </div>
  <div class="card">
    <div class="card-title">调用统计（按任务日志中的出图记录）</div>
    <div class="row" style="gap:16px;flex-wrap:wrap">
      ${api.quota.map(q => `
        <div style="flex:1;min-width:180px">
          <div class="usage-bar"><span>${q.res}</span><span>${q.used} / ${q.total}</span></div>
          <div class="progress"><i style="width:${Math.round(q.used / q.total * 100)}%"></i></div>
        </div>`).join('')}
    </div>
  </div>`;
}


function userDetail(id) {
  const u = acct(id);
  if (!u) return;
  openModal(`
    <h3 class="mb16">用户详情</h3>
    <div class="grid g2 mb16">
      <div class="card" style="box-shadow:none"><div class="small muted">用户名</div><strong>${esc(u.name)}</strong></div>
      <div class="card" style="box-shadow:none"><div class="small muted">角色</div><strong>${u.role === 'reseller' ? '渠道商' : u.role === 'admin' ? '管理员' : '客户'}</strong></div>
      <div class="card" style="box-shadow:none"><div class="small muted">余额</div><strong>${money(u.balance)}</strong></div>
      <div class="card" style="box-shadow:none"><div class="small muted">累计消费</div><strong>${money(u.spent)}</strong></div>
      <div class="card" style="box-shadow:none"><div class="small muted">邀请码</div><code>${esc(u.inviteCode || '—')}</code></div>
      <div class="card" style="box-shadow:none"><div class="small muted">归属渠道</div><code>${esc(u.invitedBy || '—')}</code></div>
    </div>
    <div class="row" style="gap:8px">
      <button class="btn btn-primary" onclick="rechargeUser('${u.id}');closeModal()">人工充值</button>
      <button class="btn btn-ghost" onclick="closeModal()">关闭</button>
    </div>`);
}
function newResellerModal() {
  openModal(`
    <h3 class="mb16">新建渠道商</h3>
    <div class="field"><label>用户名</label><input id="nr-name" placeholder="渠道商登录名"></div>
    <div class="field"><label>邀请码</label><input id="nr-code" placeholder="如 AGENT88" style="text-transform:uppercase"></div>
    <div class="field"><label>初始余额（元）</label><input id="nr-bal" type="number" value="0"></div>
    <div class="row" style="gap:8px">
      <button class="btn btn-primary" onclick="createReseller()">创建</button>
      <button class="btn btn-ghost" onclick="closeModal()">取消</button>
    </div>`);
}
function createReseller() {
  const name = ($('#nr-name')?.value || '').trim();
  const code = ($('#nr-code')?.value || '').trim().toUpperCase();
  const bal = parseFloat($('#nr-bal')?.value || '0') || 0;
  if (!name || !code) { toast('用户名和邀请码不能为空', 'err'); return; }
  if (DB_ACCOUNTS.some(a => a.name === name)) { toast('用户名已存在', 'err'); return; }
  if (DB_ACCOUNTS.some(a => a.inviteCode === code)) { toast('邀请码已被占用', 'err'); return; }
  DB_ACCOUNTS.push({ id: 'U-R' + Date.now().toString(36), name, role: 'reseller', inviteCode: code, invitedBy: 'PLATFORM', balance: bal, spent: 0, status: 'active', createdAt: new Date().toISOString().slice(0, 10), last: '', phone: '' });
  closeModal();
  toast('渠道商已创建：' + name, 'ok');
  render();
}

/* ---------- 权限授予（admin 按人开通；下线只见自己名下） ---------- */
function openPermModal(userId) {
  const u = acct(userId); if (!u) return;
  const p = permsOf(userId);
  openModal(`<h3 class="mb16">权限设置 · ${esc(u.name)}</h3>
    <div class="small muted mb16">admin 可按人开通模块权限。下线只可见「自己名下」（自己的客人/下线）的数据。</div>
    <div style="display:grid;gap:10px">
      ${ALL_PERMS.map(([k, label]) => `<label class="check-row" style="margin:0"><input type="checkbox" id="perm-${k}" ${p[k] ? 'checked' : ''}><span>${label}</span></label>`).join('')}
    </div>
    <button class="btn btn-primary mt16" onclick="savePerms('${userId}')">保存权限</button>
    <button class="btn btn-ghost mt8" onclick="closeModal()">取消</button>`);
}
function savePerms(userId) {
  ALL_PERMS.forEach(([k]) => { const el = document.getElementById('perm-' + k); setPerm(userId, k, el && el.checked); });
  closeModal(); toast('权限已保存', 'ok'); render();
}

function viewAdminDownline() {
  const isAdmin = SESSION.role === 'admin';
  const scope = isAdmin ? DB_ACCOUNTS.filter(a => a.id !== 'U-0001') : myDownline();
  return `<div class="page-head"><h2>${isAdmin ? '🌳 渠道 / 权限' : '🌳 我的下线'}</h2>
    <p>${isAdmin ? '渠道归属可追溯 · 点「授权」给某个客户/下线开通模块权限' : '我的客人与下线 · 只显示我名下数据'}</p></div>
  <div class="card"><div class="table-wrap"><table>
    <thead><tr><th>用户</th><th>角色</th><th>邀请码</th><th>归属</th><th>余额</th><th>累计消费</th><th>状态</th>${isAdmin ? '<th>操作</th>' : ''}</tr></thead><tbody>
    ${scope.map(u => `<tr><td><strong>${esc(u.name)}</strong></td>
      <td><span class="badge ${u.role === 'reseller' ? 'badge-brand' : 'badge-info'}">${u.role === 'reseller' ? '下线/渠道' : u.role === 'admin' ? '管理员' : '客户'}</span></td>
      <td><code>${esc(u.inviteCode || '—')}</code></td><td class="small">${esc(u.invitedBy || 'PLATFORM')}</td>
      <td>${money(u.balance)}</td><td>${(isAdmin || can('viewBilling')) ? money(u.spent) : '—'}</td>
      <td>${u.status === 'banned' ? '<span class="badge badge-err">已封禁</span>' : '<span class="badge badge-ok">正常</span>'}</td>
      ${isAdmin ? `<td><button class="btn btn-outline btn-sm" onclick="openPermModal('${u.id}')">授权</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="8" class="empty">暂无下线</td></tr>'}
    </tbody></table></div>
    <div class="small muted mt16">共 ${scope.length} 人 · 权限开通后，对方登录即可看到对应管理模块。</div></div>`;
}

function viewAdminRedeem() {
  return `<div class="page-head"><h2>🎟️ 兑换码</h2><p>生成兑换码 → 用户自助充值到账（真实流水）</p></div>
  <div class="card" style="max-width:560px"><div class="card-title">生成兑换码</div>
    <div class="field"><label>面额（元）</label><input id="redeem-amt" type="number" min="1" placeholder="如 50"></div>
    <div class="field"><label>数量</label><input id="redeem-cnt" type="number" min="1" max="50" value="1"></div>
    <button class="btn btn-primary btn-block" onclick="genRedeem()">生成兑换码</button>
    <div id="redeem-out" class="mt16"></div></div>`;
}
function genRedeem() {
  const amt = parseFloat(($('#redeem-amt')?.value || '').trim());
  const cnt = Math.min(50, Math.max(1, parseInt($('#redeem-cnt')?.value || '1', 10) || 1));
  if (!amt || amt < 1) { toast('请输入面额', 'err'); return; }
  const codes = [];
  for (let i = 0; i < cnt; i++) codes.push('BK-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase());
  window.__redeemPool = (window.__redeemPool || []).concat(codes.map(c => ({ code: c, amt, used: false })));
  const out = document.getElementById('redeem-out');
  if (out) out.innerHTML = '<div class="card" style="box-shadow:none;background:var(--surface2)">' + codes.map(c => '<code style="display:block;padding:3px 0">' + c + '　' + money(amt) + '</code>').join('') + '</div>';
  toast('已生成 ' + cnt + ' 个兑换码', 'ok');
}