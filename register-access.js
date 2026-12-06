/* 注册接入与认证 6 页：从宿主别名移除，追加独立页记录 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REG = path.join(__dirname, 'protocols', 'registry.json');
const reg = JSON.parse(fs.readFileSync(REG, 'utf8'));

// 主页全部协议名 + 注册表中所有 abbr/alias，用于校验 related 可解析
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8') + '\n;this.__D=DATA;', ctx);
const homeNames = new Set();
for (const f of Object.keys(ctx.__D)) for (const l of Object.keys(ctx.__D[f])) (ctx.__D[f][l] || []).forEach(p => homeNames.add(p[0]));

const NEW = [
  { abbr: 'PPPoE', title: '以太网上的点对点协议', file: 'pppoe.html', family: 'tcpip', layer: 2,
    related: ['PPP', 'Ethernet', 'VLAN', 'RADIUS'], aliases: ['PPPoE Session', 'PPPoED'], dropFrom: ['PPP'], drop: ['PPPoE'] },
  { abbr: 'HDLC', title: '高级数据链路控制', file: 'hdlc.html', family: 'tcpip', layer: 2,
    related: ['PPP', 'SDLC', 'Ethernet', 'MPLS'], aliases: ['ISO HDLC', '高级数据链路控制'], dropFrom: ['PPP'], drop: ['HDLC'] },
  { abbr: 'TFTP', title: '简单文件传输协议', file: 'tftp.html', family: 'tcpip', layer: 7,
    related: ['FTP', 'UDP', 'DHCP', 'SSH'], aliases: ['简单文件传输协议'], dropFrom: ['FTP'], drop: ['TFTP'] },
  { abbr: 'Syslog', title: '系统日志协议', file: 'syslog.html', family: 'tcpip', layer: 7,
    related: ['SNMP', 'UDP', 'TLS', 'NTP'], aliases: ['系统日志协议', 'RFC5424'], dropFrom: ['SNMP'], drop: ['Syslog'] },
  { abbr: 'DTLS', title: '数据报传输层安全', file: 'dtls.html', family: 'vpn', layer: 6,
    related: ['TLS', 'UDP', 'CoAP', 'SRTP'], aliases: ['DTLS 1.2', 'DTLS 1.3', '数据报传输层安全'], dropFrom: ['TLS'], drop: ['DTLS'] },
  { abbr: 'EAP', title: '可扩展认证协议', file: 'eap.html', family: 'vpn', layer: 7,
    related: ['802.1X', 'RADIUS', 'TLS', 'WPA2'], aliases: ['EAP-TLS', 'PEAP', '可扩展认证协议'], dropFrom: ['802.1X'], drop: ['EAP'] }
];

// 1) 从宿主别名移除
for (const n of NEW) {
  for (const hostAbbr of n.dropFrom) {
    const host = reg.pages.find(p => p.abbr === hostAbbr);
    if (!host) { console.error('未找到宿主', hostAbbr); continue; }
    const before = (host.aliases || []).length;
    host.aliases = (host.aliases || []).filter(a => !n.drop.some(d => d.toLowerCase() === a.toLowerCase()));
    console.log(`从 ${hostAbbr} 移除别名 ${n.drop.join('/')}: ${before} -> ${host.aliases.length}`);
  }
}

// 2) 追加独立页（幂等：已存在则更新）
for (const n of NEW) {
  const { dropFrom, drop, ...entry } = n;
  const idx = reg.pages.findIndex(p => p.abbr.toLowerCase() === n.abbr.toLowerCase());
  if (idx >= 0) reg.pages[idx] = entry; else reg.pages.push(entry);
}

// 3) 校验：related 必须能被解析（主页节点 或 注册表 abbr/alias）
const allKeys = new Set([...homeNames]);
reg.pages.forEach(p => { allKeys.add(p.abbr); (p.aliases || []).forEach(a => allKeys.add(a)); });
let bad = 0;
for (const n of NEW) for (const r of n.related) if (!allKeys.has(r)) { console.error(`无法解析 related: ${n.abbr} -> ${r}`); bad++; }

// 4) 校验重复 alias
const seen = new Map();
for (const p of reg.pages) for (const a of (p.aliases || [])) {
  const k = a.toLowerCase();
  if (seen.has(k)) console.error(`重复别名 ${a}: ${seen.get(k)} / ${p.abbr}`);
  seen.set(k, p.abbr);
}

fs.writeFileSync(REG, JSON.stringify(reg, null, 2) + '\n', 'utf8');
console.log(`注册表已更新：${reg.pages.length} 页，别名 ${reg.pages.reduce((s, p) => s + (p.aliases || []).length, 0)} 个，related 错误 ${bad}`);
process.exit(bad ? 1 : 0);
