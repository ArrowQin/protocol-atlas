const fs = require('fs');
const vm = require('vm');

// 深链接只认主页 DATA 节点，用主页节点全集做校验
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('data.js', 'utf8') + '\n;this.__D=DATA;', ctx);
const nodes = new Set();
for (const f of Object.keys(ctx.__D))
  for (const l of Object.keys(ctx.__D[f]))
    (ctx.__D[f][l] || []).forEach(p => nodes.add(p[0]));

// 精确失效项 → 语义相近且主页有节点的替代
// [页面文件, 原abbr, 新abbr, 新label]
const fixes = [
  ['amqp', 'RabbitMQ', 'XMPP', 'XMPP · 消息协议对比'],
  ['ftam', 'ASF', 'ASN.1', 'ASN.1 · 描述语法'],
  ['ipx', 'SPX', 'TCP', 'TCP · 可靠传输对照'],
  ['ipx', 'XNS', 'IP', 'IP · 网络层后继'],
  ['lorawan', 'AES', 'IPsec', 'IPsec · 加密传输对照'],
  ['oauth', 'JWT', 'JSON', 'JSON · 令牌编码格式'],
  ['wpa2', 'AES', 'IPsec', 'IPsec · 加密体系对照'],
  ['x25', 'ISDN', 'ATM', 'ATM · 广域网承载'],
  ['fins', 'Fieldbus', 'EtherCAT', 'EtherCAT · 工业以太网对照'],
  ['foundation-fieldbus', 'Fieldbus', 'PROFIBUS', 'PROFIBUS · 现场总线对照'],
  ['hart', 'Fieldbus', 'PROFIBUS', 'PROFIBUS · 现场总线对照'],
  ['s7comm', 'Fieldbus', 'PROFINET', 'PROFINET · 工业以太网对照'],
  ['icmpv6', 'NDP', 'IPv6', 'IPv6 · 承载网络']
];

let ok = 0, bad = 0;
for (const [file, oldAbbr, newAbbr, newLabel] of fixes) {
  const fp = 'protocols/pages/' + file + '.json';
  if (!nodes.has(newAbbr)) { console.log('❌ 替代目标无主页节点:', newAbbr); bad++; continue; }
  const d = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const rel = (d.related || []).find(r => r.abbr === oldAbbr);
  if (!rel) { console.log('⚠️ 未找到原引用:', file, oldAbbr); continue; }
  const before = rel.abbr + ' / ' + rel.label;
  rel.abbr = newAbbr;
  rel.label = newLabel;
  fs.writeFileSync(fp, JSON.stringify(d, null, 2) + '\n');
  console.log(file.padEnd(20), before, '→', newAbbr + ' / ' + newLabel);
  ok++;
}
console.log('--- 修复', ok, '处 | 失败', bad, '---');
