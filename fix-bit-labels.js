/* 为真实溢出的字段方块名添加 short 显示名。
 * 短名通过浏览器实测 scrollWidth > clientWidth 确认，未溢出的方块保留完整名称。
 * 检视器侧栏始终读 fields[].name 完整名，不受 short 影响。
 * 映射键为「文件名 + 方块 key」，避免同名方块误伤。
 * 用法：node fix-bit-labels.js
 */
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, 'protocols', 'pages');

// 经浏览器渲染实测仍溢出的方块（共 11 个）
const SHORT_BY_CELL = {
  'ethercat:len': 'Len / Flags',
  'fieldbus:delim': 'Delim',
  'fieldbus:count': 'Byte Cnt',
  'iec61850:length': 'Len',
  'iec61850:ttl': 'T Allowed',
  'iec61850:sim': 'Sim',
  'iec61850:entries': 'NumEntry',
  'ppp:flag2': 'F',
  'quic:form': 'Hdr Form',
  'webrtc:usecand': 'USE-CAND',
  'webrtc:fingerprint': 'FP',
  'zigbee:sec': 'Aux Sec',
  // L2 拆分批次
  'vlan:dei': 'D',
  'stp:ver': 'Ver',
  'rstp:ver': 'Ver',
  'rstp:state': 'Fwd/Lrn',
  'rstp:portid': 'PID',
  'mstp:ver': 'Ver',
  'mstp:portid': 'PID',
  'lacp:actor': 'Actor',
  'lacp:actorlen': 'Len',
  'lacp:syspri': 'Sys Pri',
  'lacp:portpri': 'Port Pri',
  'lacp:portno': 'Port No',
  'lacp:state': 'State',
  'lacp:peerstate': 'Peer St'
};

const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json'));
let removed = 0, added = 0, changed = 0;
files.forEach(f => {
  const fp = path.join(DIR, f);
  const d = JSON.parse(fs.readFileSync(fp, 'utf8'));
  const fileKey = f.replace('.json', '');
  let touched = false;
  (d.format?.rows || []).forEach(row => row.forEach(b => {
    const target = SHORT_BY_CELL[fileKey + ':' + b.key];
    if (target && b.short !== target) {
      b.short = target; added++; touched = true;
    } else if (!target && b.short) {
      delete b.short; removed++; touched = true;
    }
  }));
  if (touched) {
    fs.writeFileSync(fp, JSON.stringify(d, null, 2) + '\n', 'utf8');
    changed++;
  }
});
console.log(`添加短名 ${added} 个，移除多余短名 ${removed} 个，涉及 ${changed} 个页面`);
