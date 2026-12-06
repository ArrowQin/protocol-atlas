/* 注册 21 个"明显不合理"别名拆分页
 * 从宿主移除别名，追加独立页，校验 related / 重复。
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

// abbr, title, file, family, layer, related[], aliases[], 宿主移除
const NEW = [
  { abbr: 'X.500', title: '目录服务', file: 'x500.html', family: 'iso', layer: 7, related: ['X.509', 'LDAP', 'ASN.1', 'DNS'], aliases: ['DAP', '目录访问协议'], dropFrom: ['X.509'], drop: ['X.500'] },
  { abbr: 'X.400', title: '消息处理系统', file: 'x400.html', family: 'iso', layer: 7, related: ['SMTP', 'X.500', 'ASN.1', 'X.509'], aliases: ['MHS', '消息处理系统'], dropFrom: ['X.509'], drop: ['X.400'] },
  { abbr: 'FTAM', title: '文件传输访问与管理', file: 'ftam.html', family: 'iso', layer: 7, related: ['X.400', 'X.500', 'ASN.1', 'FTP'], aliases: ['ISO 8571'], dropFrom: ['X.509'], drop: ['FTAM'] },
  { abbr: 'H.323', title: '多媒体通信框架', file: 'h323.html', family: 'voip', layer: 7, related: ['H.225', 'SIP', 'RTP', 'SDP'], aliases: ['H.323 框架', '可视电话'], dropFrom: ['SIP'], drop: ['H.323'] },
  { abbr: 'MGCP', title: '媒体网关控制协议', file: 'mgcp.html', family: 'voip', layer: 7, related: ['H.248', 'H.323', 'SIP', 'SDP'], aliases: ['媒体网关控制协议'], dropFrom: ['SIP'], drop: ['MGCP'] },
  { abbr: 'H.248', title: 'Megaco 媒体网关控制', file: 'h248.html', family: 'voip', layer: 7, related: ['MGCP', 'H.323', 'SIP', 'SDP'], aliases: ['Megaco', '网关控制协议'], dropFrom: ['SIP'], drop: ['H.248'] },
  { abbr: 'T.38', title: 'IP 传真协议', file: 't38.html', family: 'voip', layer: 7, related: ['SIP', 'H.323', 'RTP', 'UDP'], aliases: ['IP 传真', 'T.38 传真'], dropFrom: ['SIP'], drop: ['T.38'] },
  { abbr: 'SDP', title: '会话描述协议', file: 'sdp.html', family: 'voip', layer: 7, related: ['SIP', 'WebRTC', 'RTP', 'H.323'], aliases: ['会话描述协议'], dropFrom: ['SIP'], drop: ['SDP'] },
  { abbr: 'POP3', title: '邮局协议第 3 版', file: 'pop3.html', family: 'tcpip', layer: 7, related: ['IMAP', 'SMTP', 'TLS', 'DNS'], aliases: ['POP', '邮局协议'], dropFrom: ['SMTP'], drop: ['POP3'] },
  { abbr: 'IMAP', title: '互联网消息访问协议', file: 'imap.html', family: 'tcpip', layer: 7, related: ['POP3', 'SMTP', 'TLS', 'HTTP'], aliases: ['IMAP4', '互联网消息访问协议'], dropFrom: ['SMTP'], drop: ['IMAP'] },
  { abbr: 'Bluetooth', title: '蓝牙', file: 'bluetooth.html', family: 'tcpip', layer: 1, related: ['Wi-Fi', 'NFC', 'Zigbee', 'USB'], aliases: ['蓝牙', 'IEEE 802.15.1'], dropFrom: ['Wi-Fi'], drop: ['Bluetooth'] },
  { abbr: 'NFC', title: '近场通信', file: 'nfc.html', family: 'tcpip', layer: 1, related: ['Bluetooth', 'Wi-Fi', 'Zigbee', 'USB'], aliases: ['近场通信'], dropFrom: ['Wi-Fi'], drop: ['NFC'] },
  { abbr: 'OpenVPN', title: '开放 VPN', file: 'openvpn.html', family: 'vpn', layer: 4, related: ['WireGuard', 'TLS', 'IPsec', 'UDP'], aliases: ['开放 VPN', 'SSL VPN'], dropFrom: ['WireGuard'], drop: ['OpenVPN'] },
  { abbr: 'SFTP', title: 'SSH 文件传输协议', file: 'sftp.html', family: 'tcpip', layer: 7, related: ['SSH', 'FTP', 'TFTP', 'TLS'], aliases: ['SSH 文件传输', '安全文件传输协议'], dropFrom: ['FTP'], drop: ['SFTP'] },
  { abbr: 'JSON', title: '对象简谱', file: 'json.html', family: 'iot', layer: 6, related: ['CBOR', 'HTTP', 'MessagePack', 'ASN.1'], aliases: ['对象简谱', 'JavaScript Object Notation'], dropFrom: ['CBOR'], drop: ['JSON'] },
  { abbr: 'OPC DA', title: 'OPC 数据访问', file: 'opc-da.html', family: 'ics', layer: 7, related: ['OPC UA', 'PROFINET', 'EtherNet/IP', 'MSRPC'], aliases: ['OPC Data Access', 'OPC DA 3.0'], dropFrom: ['OPC UA'], drop: ['OPC DA'] },
  { abbr: 'PROFIBUS', title: '过程现场总线', file: 'profibus.html', family: 'ics', layer: 2, related: ['PROFINET', 'RS-485', 'EtherCAT', 'IEC 104'], aliases: ['过程现场总线', 'PROFIBUS DP'], dropFrom: ['PROFINET'], drop: ['PROFIBUS'] },
  { abbr: 'IMS', title: '信息管理系统', file: 'ims.html', family: 'ibm', layer: 7, related: ['CICS', 'TN3270', 'SNA', 'MQTT'], aliases: ['信息管理系统', 'IBM IMS'], dropFrom: ['CICS'], drop: ['IMS'] },
  { abbr: 'MQTT-SN', title: '传感器网络版 MQTT', file: 'mqtt-sn.html', family: 'iot', layer: 5, related: ['MQTT', 'CoAP', '6LoWPAN', 'UDP'], aliases: ['MQTT SN', '传感器网络版 MQTT'], dropFrom: ['MQTT'], drop: ['MQTT-SN'] },
  { abbr: 'oneM2M', title: '跨行业 IoT 平台框架', file: 'onem2m.html', family: 'iot', layer: 7, related: ['MQTT', 'CoAP', 'LwM2M', 'HTTP'], aliases: ['oneM2M 服务层'], dropFrom: ['MQTT'], drop: ['oneM2M'] },
  { abbr: 'RPL', title: '低功耗有损网络路由', file: 'rpl.html', family: 'iot', layer: 4, related: ['6LoWPAN', 'ICMPv6', 'IPv6', 'CoAP'], aliases: ['路由协议 for LLN'], dropFrom: ['6LoWPAN'], drop: ['RPL'] }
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
