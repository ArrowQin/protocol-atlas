// 修复三类质量问题：缺色方块、span 超限、过短字段描述
// 幂等脚本，可重复运行
const fs = require('fs');
const path = require('path');

const PAGES = path.join(__dirname, 'protocols/pages');
let changed = 0;

function load(file) {
  return JSON.parse(fs.readFileSync(path.join(PAGES, file), 'utf8'));
}
function save(file, d) {
  fs.writeFileSync(path.join(PAGES, file), JSON.stringify(d, null, 2) + '\n');
}

// 1. 缺色方块：key -> 颜色（从各页既有调色板中选取语义相符的颜色）
const MISSING_COLOR = {
  'hsrp.json':  { reserved: '#8396a9', auth: '#a57322' },
  'ntlm.json':  { key: '#2f7d5b' },
  'vrrp.json':  { ips: '#25808e' }
};
for (const [file, map] of Object.entries(MISSING_COLOR)) {
  const d = load(file);
  for (const row of (d.format?.rows || [])) {
    for (const b of row) {
      if (map[b.key] && !b.color) {
        b.color = map[b.key];
        changed++;
        console.log(`补色 ${file}:${b.key} -> ${b.color}`);
      }
    }
  }
  save(file, d);
}

// 2. span 超限：http3 payload 40 -> 32（32 列网格）
{
  const d = load('http3.json');
  for (const row of (d.format?.rows || [])) {
    for (const b of row) {
      if (b.key === 'payload' && b.span > 32) {
        b.span = 32;
        changed++;
        console.log(`修正 span http3:payload -> 32`);
      }
    }
  }
  save('http3.json', d);
}

// 3. 过短描述：file:key -> 完整描述
const SHORT_DESC = {
  'ah.json:reserved': '认证头中的保留字段，发送方必须填 0，接收方忽略。为协议未来扩展预留空间，不参与认证计算之外的语义处理。',
  'diameter.json:ver': 'Diameter 消息头的版本号，当前固定为 1。与 RADIUS 不同，Diameter 不再依靠版本号区分协议演进，而是通过命令码与 AVP 扩展能力。',
  'hsrp.json:reserved': 'HSRP 报文头中的保留字段，发送时必须置 0，接收方忽略。为后续协议扩展预留空间，不参与状态机判定。',
  'dccp.json:dport': '目的端口号，16 位，标识接收端上运行的应用服务。与源端口共同构成 DCCP 连接的四元组，用于区分同一主机上的不同会话。',
  'dnp3.json:src': '源站地址，16 位，标识发送该报文的 DNP3 站点链路地址。主站依据此地址识别报文来源，每个站点在链路配置中唯一。',
  'fins.json:dstunit': '目的单元编号，标识报文要送达的目标 CPU 或网络单元。在欧姆龙 PLC 体系中通常指向 CPU 单元，配合目的节点与目的网络完成寻址。',
  'foundation-fieldbus.json:src': '源地址，标识链路上发送该帧的设备节点。每个设备在总线段内必须有唯一的链路地址，接收方据此确认报文来源并决定是否需要应答。',
  'mstp.json:portid': '端口标识符，由端口优先级与端口号组成，用于在生成树拓扑计算中唯一标识网桥端口。当收到相同优先级的 BPDU 时，Port ID 作为平局决胜依据。',
  'x400.json:subject': '消息主题字段，以文本形式描述邮件的主题或摘要，供收件人在不打开正文时快速了解消息内容。属于 X.400 消息头中的可选属性。',
  'token-ring.json:src': '源 MAC 地址，6 字节，标识发送该令牌环帧的站点。与目的地址共同构成帧的寻址信息，网桥依据它进行地址学习与转发决策。',
  'turn.json:len': '属性长度字段，指示 STUN/TURN 属性部分（不含属性头）的字节数。接收方据此定位下一个属性的起始位置，长度不含 4 字节的属性类型与长度字段。',
  'turn.json:tid': '事务 ID，96 位随机值，用于将请求与响应配对，并防止重放攻击。TURN 沿用了 STUN 头部的事务标识机制，客户端与服务器在事务生命周期内保持一致。'
};

for (const [key, desc] of Object.entries(SHORT_DESC)) {
  const [file, fieldKey] = key.split(':');
  const d = load(file);
  let hit = false;
  for (const b of (d.fields || [])) {
    if (b.key === fieldKey && b.desc !== desc) {
      b.desc = desc;
      hit = true;
    }
  }
  if (hit) {
    save(file, d);
    changed++;
    console.log(`补写描述 ${file}:${fieldKey}`);
  }
}

console.log(`\n共修改 ${changed} 处`);
