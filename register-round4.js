/* 注册第四轮拆分页（一档 3 + 二档 18 = 21 个）
 * 从 16 个宿主移除别名，追加独立页，校验 related / 重复。
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REG = path.join(__dirname, 'protocols', 'registry.json');
const reg = JSON.parse(fs.readFileSync(REG, 'utf8'));

const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8') + '\n;this.__D=DATA;', ctx);
const homeNames = new Set();
for (const f of Object.keys(ctx.__D)) for (const l of Object.keys(ctx.__D[f])) (ctx.__D[f][l] || []).forEach(p => homeNames.add(p[0]));

const NEW = [
  // 一档：明显不合理
  { abbr: 'S/MIME', title: '安全多用途邮件扩展', file: 'smime.html', family: 'vpn', layer: 7, related: ['TLS', 'X.509', 'SMTP', 'ASN.1'], aliases: ['安全多用途邮件扩展'], dropFrom: ['TLS'], drop: ['S/MIME'] },
  { abbr: '6to4', title: 'IPv6 过渡机制', file: '6to4.html', family: 'tcpip', layer: 3, related: ['IPv6', 'IPv4', 'Teredo', 'NAT'], aliases: ['IPv6 过渡机制'], dropFrom: ['IPv6'], drop: ['6to4'] },
  { abbr: 'Teredo', title: 'Teredo 隧道', file: 'teredo.html', family: 'tcpip', layer: 3, related: ['IPv6', 'UDP', 'NAT', '6to4'], aliases: ['Teredo 隧道'], dropFrom: ['IPv6'], drop: ['Teredo'] },
  // 二档：应用与接口
  { abbr: 'gRPC', title: '高性能 RPC 框架', file: 'grpc.html', family: 'tcpip', layer: 7, related: ['HTTP/2', 'JSON', 'GraphQL', 'SOAP'], aliases: ['高性能 RPC 框架'], dropFrom: ['HTTP'], drop: ['gRPC'] },
  { abbr: 'GraphQL', title: 'API 查询语言', file: 'graphql.html', family: 'tcpip', layer: 7, related: ['HTTP', 'JSON', 'gRPC', 'WebSocket'], aliases: ['API 查询语言'], dropFrom: ['HTTP'], drop: ['GraphQL'] },
  { abbr: 'SOAP', title: '简单对象访问协议', file: 'soap.html', family: 'tcpip', layer: 7, related: ['HTTP', 'ASN.1', 'gRPC', 'GraphQL'], aliases: ['简单对象访问协议'], dropFrom: ['HTTP'], drop: ['SOAP'] },
  { abbr: 'mDNS', title: '多播 DNS', file: 'mdns.html', family: 'tcpip', layer: 7, related: ['DNS', 'UDP', 'IPv6', 'SNMP'], aliases: ['多播 DNS'], dropFrom: ['DNS'], drop: ['mDNS'] },
  // 二档：接入与安全
  { abbr: 'WPA3', title: 'Wi-Fi 保护访问 3', file: 'wpa3.html', family: 'vpn', layer: 7, related: ['WPA2', '802.1X', 'EAP', 'RADIUS'], aliases: ['Wi-Fi 保护访问 3'], dropFrom: ['WPA2'], drop: ['WPA3'] },
  { abbr: 'Telnet', title: '远程终端协议', file: 'telnet.html', family: 'tcpip', layer: 7, related: ['SSH', 'TCP', 'TN3270', 'UDP'], aliases: ['远程终端协议'], dropFrom: ['SSH'], drop: ['Telnet'] },
  { abbr: 'UDP-Lite', title: '轻量用户数据报', file: 'udp-lite.html', family: 'tcpip', layer: 4, related: ['UDP', 'TCP', 'RTP', 'IPv6'], aliases: ['轻量用户数据报'], dropFrom: ['TCP'], drop: ['UDP-Lite'] },
  { abbr: 'LoRa', title: '远距离调制', file: 'lora.html', family: 'iot', layer: 1, related: ['LoRaWAN', '6LoWPAN', 'UDP', 'Wi-Fi'], aliases: ['远距离调制'], dropFrom: ['LoRaWAN'], drop: ['LoRa'] },
  { abbr: 'OIDC', title: 'OpenID Connect', file: 'oidc.html', family: 'vpn', layer: 7, related: ['OAuth 2.0', 'HTTP', 'TLS', 'X.509'], aliases: ['OpenID Connect'], dropFrom: ['OAuth 2.0'], drop: ['OIDC'] },
  { abbr: 'EVPN', title: '以太网虚拟专用网络', file: 'evpn.html', family: 'tcpip', layer: 2, related: ['VXLAN', 'BGP', 'VLAN', 'MPLS'], aliases: ['以太网虚拟专用网络'], dropFrom: ['VXLAN'], drop: ['EVPN'] },
  { abbr: 'NAT-T', title: 'NAT 穿越', file: 'nat-t.html', family: 'vpn', layer: 3, related: ['ESP', 'IKEv2', 'NAT', 'UDP'], aliases: ['NAT 穿越', 'IPsec NAT-T'], dropFrom: ['ESP'], drop: ['NAT-T', 'IPsec NAT-T'] },
  // 二档：体系组件
  { abbr: 'H.245', title: 'H.245 控制协议', file: 'h245.html', family: 'voip', layer: 5, related: ['H.323', 'H.225', 'RTP', 'ASN.1'], aliases: ['H.245 控制协议'], dropFrom: ['H.225'], drop: ['H.245'] },
  { abbr: 'Q.931', title: 'Q.931 呼叫控制', file: 'q931.html', family: 'voip', layer: 3, related: ['H.225', 'H.323', 'H.245', 'SIP'], aliases: ['Q.931 呼叫控制'], dropFrom: ['H.225'], drop: ['Q.931'] },
  { abbr: 'CANopen', title: 'CAN 开放协议', file: 'canopen.html', family: 'ics', layer: 7, related: ['CAN', 'DeviceNet', 'PROFIBUS', 'EtherCAT'], aliases: ['CAN 开放协议'], dropFrom: ['CAN'], drop: ['CANopen'] },
  { abbr: 'DeviceNet', title: '设备网', file: 'devicenet.html', family: 'ics', layer: 7, related: ['CAN', 'EtherNet/IP', 'ControlNet', 'CANopen'], aliases: ['设备网'], dropFrom: ['CAN'], drop: ['DeviceNet'] },
  { abbr: 'LLC', title: '逻辑链路控制', file: 'llc.html', family: 'iso', layer: 2, related: ['IPX', 'Ethernet', 'VLAN', 'STP'], aliases: ['逻辑链路控制'], dropFrom: ['IPX'], drop: ['LLC'] },
  { abbr: 'RTCP XR', title: 'RTP 扩展报告', file: 'rtcp-xr.html', family: 'voip', layer: 4, related: ['RTCP', 'RTP', 'SRTP', 'SIP'], aliases: ['RTP 扩展报告'], dropFrom: ['RTCP'], drop: ['RTCP XR'] },
  { abbr: 'TN5250', title: 'Telnet 5250 仿真', file: 'tn5250.html', family: 'ibm', layer: 7, related: ['TN3270', 'Telnet', 'SSH', 'SNA'], aliases: ['Telnet 5250 仿真'], dropFrom: ['TN3270'], drop: ['TN5250'] }
];

// 1) 从宿主移除别名
for (const n of NEW) {
  for (const hostAbbr of n.dropFrom) {
    const host = reg.pages.find(p => p.abbr === hostAbbr);
    if (!host) { console.error('未找到宿主', hostAbbr); continue; }
    const before = (host.aliases || []).length;
    host.aliases = (host.aliases || []).filter(a => !n.drop.some(d => d.toLowerCase() === a.toLowerCase()));
    console.log(`从 ${hostAbbr} 移除 ${n.drop.join('/')}: ${before} -> ${host.aliases.length}`);
  }
}

// 2) 追加独立页（幂等）
for (const n of NEW) {
  const { dropFrom, drop, ...entry } = n;
  const idx = reg.pages.findIndex(p => p.abbr.toLowerCase() === n.abbr.toLowerCase());
  if (idx >= 0) reg.pages[idx] = entry; else reg.pages.push(entry);
}

// 3) 校验 related 可解析
const allKeys = new Set([...homeNames]);
reg.pages.forEach(p => { allKeys.add(p.abbr); (p.aliases || []).forEach(a => allKeys.add(a)); });
let bad = 0;
for (const n of NEW) for (const r of n.related) if (!allKeys.has(r)) { console.error(`无法解析 related: ${n.abbr} -> ${r}`); bad++; }

// 4) 校验重复 abbr / 别名
const abbrSeen = new Map();
for (const p of reg.pages) {
  const k = p.abbr.toLowerCase();
  if (abbrSeen.has(k)) console.error(`重复 abbr ${p.abbr}: ${abbrSeen.get(k)} / ${p.file}`);
  abbrSeen.set(k, p.file);
}
const seen = new Map();
for (const p of reg.pages) for (const a of (p.aliases || [])) {
  const k = a.toLowerCase();
  if (seen.has(k)) console.error(`重复别名 ${a}: ${seen.get(k)} / ${p.abbr}`);
  seen.set(k, p.abbr);
}

fs.writeFileSync(REG, JSON.stringify(reg, null, 2) + '\n', 'utf8');
console.log(`注册表已更新：${reg.pages.length} 页，别名 ${reg.pages.reduce((s, p) => s + (p.aliases || []).length, 0)} 个，related 错误 ${bad}`);
process.exit(bad ? 1 : 0);
