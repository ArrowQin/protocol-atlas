const fs = require('fs');
const r = require('./protocols/registry.json');
const fileMap = new Map(r.pages.map(p => [p.abbr.toLowerCase(), p.file]));

const split = ['PPPoE', 'HDLC', 'TFTP', 'Syslog', 'DTLS', 'EAP', 'X.500', 'X.400', 'FTAM', 'H.323', 'MGCP', 'H.248', 'T.38', 'SDP', 'POP3', 'IMAP', 'Bluetooth', 'NFC', 'OpenVPN', 'SFTP', 'JSON', 'OPC DA', 'PROFIBUS', 'IMS', 'MQTT-SN', 'oneM2M', 'RPL', 'S/MIME', '6to4', 'Teredo', 'gRPC', 'GraphQL', 'SOAP', 'mDNS', 'WPA3', 'Telnet', 'UDP-Lite', 'LoRa', 'OIDC', 'EVPN', 'NAT-T', 'H.245', 'Q.931', 'CANopen', 'DeviceNet', 'LLC', 'RTCP XR', 'TN5250'];
const splitSet = new Set(split.map(s => s.toLowerCase()));

let added = 0, skipped = 0, changedFiles = 0, missingMap = 0;
const touched = [];

for (const p of r.pages) {
  const fp = 'protocols/pages/' + p.file.replace(/\.html$/, '') + '.json';
  if (!fs.existsSync(fp)) continue;
  let d;
  try { d = JSON.parse(fs.readFileSync(fp, 'utf8')); } catch (e) { continue; }
  if (!d.variants || !Array.isArray(d.variants.rows)) continue;

  let dirty = false;
  for (const row of d.variants.rows) {
    if (!Array.isArray(row) || row.length < 3) continue;
    const label = String(row[0]).trim();
    if (!splitSet.has(label.toLowerCase())) continue;

    const file = fileMap.get(label.toLowerCase());
    if (!file) { console.log('缺文件映射:', p.abbr, label); missingMap++; continue; }
    if (typeof row[2] !== 'string') { console.log('非字符串描述:', p.abbr, label); continue; }
    if (row[2].includes('href=')) { skipped++; continue; }

    row[2] = row[2].replace(/\s*$/, '') + ' → <a href="' + file + '">查看帧格式</a>';
    added++;
    dirty = true;
    touched.push({ host: p.abbr, name: label, file });
  }

  if (dirty) {
    fs.writeFileSync(fp, JSON.stringify(d, null, 2) + '\n');
    changedFiles++;
  }
}

console.log('--- 已加链接的残留 ---');
for (const t of touched) console.log(t.host.padEnd(12), '→', t.name.padEnd(12), '→', t.file);
console.log('--- 汇总 ---');
console.log('新增链接', added, '| 已有链接跳过', skipped, '| 修改文件', changedFiles, '| 缺映射', missingMap);
