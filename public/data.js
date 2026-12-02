/* ============================================================
   爆款工作台 Pro · 数据层
   规则：页面上出现的每个数字都由记录计算得出，禁止写死假数据。
   角色：admin（平台） / reseller（下线） / user（客户）
   资源来源：api.terrakinc.com（仅后台网关可见，前台不得出现）
   ============================================================ */

/* ---------- 账号（含邀请码归属） ---------- */
DB_ACCOUNTS = [
  { id: 'U-0001', name: 'admin', role: 'admin', inviteCode: 'PLATFORM', invitedBy: '', balance: 0, spent: 0, status: 'active', createdAt: '2026-08-01', last: '', phone: '' }
];

/* ---------- 资金流水（元，真实记账口径） type: recharge/consume/refund ---------- */
DB_LEDGER = [];

/* ---------- 任务日志（生成任务全记录） ---------- */
DB_TASKS = [];

/* ---------- 计费配置（唯一价格来源）
   mode: 计费方式；cost=上游进价(仅admin)；wholesale=给下线结算价(仅admin)；
   retail=默认零售价；floor=下线零售价下限 ---------- */
DB_BILLING = [
  { id: 'img.nano', group: 'image', name: 'Nano Banana 3.1', desc: '多参考图/局部重绘 · 1K/2K/4K', mode: '按张', cost: 0.043, wholesale: 0.05, retail: 0.08, floor: 0.06 },
  { id: 'img.nano-pro', group: 'image', name: 'Nano Banana Pro', desc: '高质量 · 4K', mode: '按张', cost: 0.043, wholesale: 0.05, retail: 0.10, floor: 0.07 },
  { id: 'img.gpt2', group: 'image', name: 'GPT-Image-2', desc: 'mask 局部重绘', mode: '按张', cost: 0.009, wholesale: 0.01, retail: 0.04, floor: 0.02 },
  { id: 'img.gpt26', group: 'image', name: 'GPT-Image-2.6', desc: '16 参考图一致性', mode: '按张', cost: 0.055, wholesale: 0.065, retail: 0.12, floor: 0.09 },
  { id: 'img.mj', group: 'image', name: 'Midjourney', desc: '四宫格+U1-U4 · 垫图', mode: '按次', cost: 0.22, wholesale: 0.30, retail: 0.50, floor: 0.40 },
  { id: 'img.sr', group: 'image', name: '超分 4K', desc: '真 4K 非插值放大', mode: '按次', cost: 0.008, wholesale: 0.01, retail: 0.05, floor: 0.03 },
  { id: 'vid.mini', group: 'video', name: 'Seedance 2.0 Mini', desc: '15s 720P 走量', mode: '按条', cost: 1.28, wholesale: 1.50, retail: 2.40, floor: 1.80 },
  { id: 'vid.fast', group: 'video', name: 'Seedance 2.0 Fast 720P', desc: '官方渠道按秒', mode: '按秒', cost: 0.48, wholesale: 0.57, retail: 0.90, floor: 0.70 },
  { id: 'vid.fullref', group: 'video', name: 'Seedance 2.0 满参考', desc: '9图3视频3音频', mode: '按条', cost: 3.00, wholesale: 3.50, retail: 5.00, floor: 4.00 },
  { id: 'vid.sd25', group: 'video', name: 'Seedance 2.5 满血', desc: '30图10视频10音 · 首尾帧 · 真人过脸', mode: '按条', cost: 6.80, wholesale: 8.00, retail: 12.00, floor: 9.00 },
  { id: 'vid.hailuo', group: 'video', name: '海螺 MiniMax H3', desc: '720P/1080P · 4-15s · 动态幅度大', mode: '按条', cost: 1.70, wholesale: 2.00, retail: 3.00, floor: 2.40 },
  { id: 'vid.omni', group: 'video', name: 'Omni 1.1 Flash 720P', desc: '首尾帧 · 4-10s', mode: '按条', cost: 0.26, wholesale: 0.30, retail: 0.50, floor: 0.40 },
  { id: 'chat.ds', group: 'chat', name: 'DeepSeek V4.1 Flash', desc: '错峰 5 折（周六/夜间）', mode: '按 token', cost: 0.42, wholesale: 0.50, retail: 0.80, floor: 0.60 },
  { id: 'chat.gpt62', group: 'chat', name: 'GPT-6.2 系列', desc: 'Luna / Sol / Astra', mode: '按 token', cost: 0.30, wholesale: 0.45, retail: 0.70, floor: 0.55 },
  { id: 'chat.gemini', group: 'chat', name: 'Gemini 3.x 系列', desc: '识图反推 / 长文本', mode: '按 token', cost: 0.22, wholesale: 0.30, retail: 0.50, floor: 0.40 },
  { id: 'aud.tts', group: 'audio', name: 'TTS 配音', desc: 'gemini-3.8-flash-tts', mode: '按千字符', cost: 0.010, wholesale: 0.015, retail: 0.03, floor: 0.02 },
  { id: 'aud.stt', group: 'audio', name: '转写字幕', desc: 'gemini-3.5-transcribe', mode: '按分钟', cost: 0.008, wholesale: 0.010, retail: 0.02, floor: 0.015 },
  { id: 'aud.bgm', group: 'audio', name: 'BGM 配乐', desc: 'Lyria 系列', mode: '按条', cost: 0.07, wholesale: 0.10, retail: 0.20, floor: 0.15 },
  { id: 'tool.story', group: 'tools', name: '分镜拆解', desc: '剧本 → 分镜 JSON', mode: '按次', cost: 1.00, wholesale: 1.50, retail: 2.50, floor: 2.00 },
  { id: 'tool.reverse', group: 'tools', name: '提示词反推', desc: '图生文结构化', mode: '按次', cost: 0.010, wholesale: 0.02, retail: 0.05, floor: 0.03 }
];

/* 画幅倍率（4K 贵于 2K 贵于 1K —— 引流 API 限额也按此分档） */
const DB_MODES = ['按张', '按次', '按条', '按秒', '按分钟', '按千字符', '按 token'];
const DB_RES_MULT = { '1K': 1, '2K': 1.6, '4K': 2.4 };

/* ---------- 引流 API（仅出图，按分辨率限额） ---------- */
DB_API_ENTRY = {
  key: 'bk_lead_9c2e7a…f31',
  endpoint: '/v1/images/generations',
  note: '仅开放出图接口；视频/对话等功能需在工作台使用',
  quota: [
    { res: '1K', total: 100, used: 37, unitPrice: 0.08 },
    { res: '2K', total: 50, used: 12, unitPrice: 0.13 },
    { res: '4K', total: 20, used: 3, unitPrice: 0.19 }
  ]
};

/* ---------- 提示词模板（本地预设，非社区内容） ---------- */
DB_TEMPLATES = [
  { id: 1, title: '电商产品白底图', tag: '产品图', prompt: '【产品】放在纯白色背景中心，柔和顶部光，无阴影杂物，电商产品图标准构图，4K 高清' },
  { id: 2, title: '海边度假穿搭', tag: '模特图', prompt: '年轻女性模特穿着【服装】站在海边沙滩，夕阳金色光线，全身照，电商服装主图构图' },
  { id: 3, title: 'ins 风生活场景', tag: '场景图', prompt: '【产品】放在原木桌面上，旁边有咖啡杯和绿植，暖色自然光，Instagram 风格生活场景' },
  { id: 4, title: '高端质感深色背景', tag: '产品图', prompt: '【产品】放在深色磨砂台面，戏剧性侧光，水面倒影，高端奢侈品广告质感' },
  { id: 5, title: '短剧悬疑开场', tag: '分镜', prompt: '深夜空旷的医院走廊，顶灯闪烁，缓慢推镜，悬疑氛围，电影感色调' },
  { id: 6, title: '新年促销主图', tag: '促销', prompt: '【产品】放在红色金色节日装饰场景中，喜庆氛围，春节促销主图，大字号促销空间留白' }
];

/* ---------- 计算工具：所有统计由此得出 ---------- */
function acct(id) { return DB_ACCOUNTS.find(a => a.id === id); }
function ledgerOf(id) { return DB_LEDGER.filter(t => t.userId === id); }
function sumLedger(id, type) { return ledgerOf(id).filter(t => t.type === type).reduce((s, t) => s + t.amount, 0); }
function tasksOf(id) { return DB_TASKS.filter(t => t.userId === id); }
function usersByCode(code) { return DB_ACCOUNTS.filter(a => a.invitedBy === code && a.role === 'user'); }
function revenueByCode(code) {
  return DB_LEDGER.filter(t => t.byCode === code && t.type === 'recharge').reduce((s, t) => s + t.amount, 0);
}
function usageByCode(code) {
  return DB_LEDGER.filter(t => t.byCode === code && t.type === 'consume').reduce((s, t) => s + t.amount, 0);
}
function billingOf(id) { return DB_BILLING.find(b => b.id === id); }

/* 当前登录会话 */
const SESSION = {
  authed: false,
  accountId: null,
  role: 'guest',        // guest / user / reseller / admin
  captchaCode: ''
};
function me() { return acct(SESSION.accountId) || {}; }
function isAtLeast(role) {
  const order = { guest: 0, user: 1, reseller: 2, admin: 3 };
  return (order[SESSION.role] || 0) >= order[role];
}

/* ---------- 权限（admin 可按人开通模块；下线只见自己名下数据） ---------- */
DB_PERMS = {};
const ALL_PERMS = [
  ['manageUsers', '用户管理（调额/封禁）'],
  ['manageDownline', '下线管理（自己的客人/下线）'],
  ['viewUsage', '查看用量（仅自己名下）'],
  ['viewBilling', '查看扣费流水（仅自己名下）'],
  ['managePricing', '计费/价格管理'],
  ['managePay', '充值/兑换码管理'],
  ['manageGateway', 'API 网关']
];
function permsOf(id) { return DB_PERMS[id] || {}; }
function can(perm) {
  if (SESSION.role === 'admin') return true;
  return !!permsOf(SESSION.accountId)[perm];
}
function myDownline() {
  const u = me();
  if (!u.inviteCode) return [];
  return DB_ACCOUNTS.filter(a => a.id !== u.id && a.invitedBy === u.inviteCode);
}
function downlineTree(code) {
  const direct = DB_ACCOUNTS.filter(a => a.invitedBy === code && a.id !== acct('U-0001')?.id);
  let all = [...direct];
  direct.filter(a => a.inviteCode).forEach(a => { all = all.concat(downlineTree(a.inviteCode)); });
  return all.filter((a, i, arr) => arr.findIndex(x => x.id === a.id) === i);
}
function setPerm(userId, perm, val) {
  if (!DB_PERMS[userId]) DB_PERMS[userId] = {};
  DB_PERMS[userId][perm] = !!val;
}