/* 第14批 · ISO/IBM 族详情页生成器
 * 紧凑定义 → protocols/pages/*.json
 */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'protocols', 'pages');
const C = ['#1f639e', '#25808e', '#74569c', '#a57322', '#8396a9', '#2f7d5b'];

const F = a => ({ key: a[0], name: a[1], zh: a[2], bits: a[3], group: a[4], color: C[a[5]], desc: a[6], points: [a[7], a[8]].filter(Boolean) });
// 方块保留完整名称；仅个别实测溢出的方块由 fix-bit-labels.js 后处理加 short
const R = r => r.map(([key, name, bits, span, ci]) => ({ key, name, bits, span, color: C[ci] }));
const L = a => a.map(([ci, label]) => ({ color: C[ci], label }));
const REL = a => a.map(([abbr, label, ci]) => ({ abbr, label, color: C[ci] }));

function build(P) {
  const o = P.over;
  const out = {
    file: P.file, abbr: P.abbr, titleCn: P.titleCn, eyebrow: P.eyebrow,
    crumb: P.crumb, tagline: P.tagline, facts: P.facts,
    overview: { paras: o[0], callout: o[1] ? { title: o[1][0], text: o[1][1] } : undefined },
    format: {
      title: P.fmt.title, en: P.fmt.en, intro: P.fmt.intro,
      diagramTitle: P.fmt.diagramTitle, diagramSub: P.fmt.diagramSub,
      maxBits: P.fmt.maxBits || 32, hideRuler: !!P.fmt.hideRuler,
      rows: P.fmt.rows.map(R), legend: L(P.fmt.legend)
    },
    fields: P.fields.map(F),
    sections: P.secs.map(s => ({
      id: s.id, num: s.num, title: s.title, en: s.en, intro: s.intro,
      callout: s.callout ? { title: s.callout[0], text: s.callout[1] } : undefined,
      table: s.table, stack: s.stack
    })),
    related: REL(P.related)
  };
  if (P.variants) out.variants = P.variants;
  if (P.relatedNum) out.relatedNum = P.relatedNum;
  out.reference = P.ref;
  return out;
}

const PAGES = [
/* ============ 1. X.25 ============ */
{
  file: 'x25.html', abbr: 'X.25', titleCn: '分组交换数据网接口', eyebrow: 'X.25: Packet Switched Data Network',
  crumb: 'ISO / OSI / LAYER 2–3 / X.25',
  tagline: '在数字电话网上建「虚拟电路」。X.25 定义了 DTE 与 DCE 之间的分组交换接口，用逐跳差错控制在不可靠链路上提供可靠传输。',
  facts: [['协议族', 'ISO / OSI · ITU-T'], ['OSI 层次', '第 2–3 层 · 链路/网络'], ['标准', 'ITU-T X.25'], ['典型速率', '9.6 / 64 kbit/s'], ['寻址', 'LCN 逻辑信道号（12 bit）'], ['现状', '已由帧中继/IP 取代']],
  over: [[
    'X.25 是 ITU-T 制定的<strong>分组交换网络接口协议</strong>，规定了数据终端设备（DTE，如主机）与数据电路终接设备（DCE，如调制解调器）之间如何交换分组。它在 1970–1990 年代是广域网的主流，支撑了早期的公共分组交换网。',
    'X.25 的核心思想是<strong>虚拟电路</strong>：通信前先建立一条逻辑连接（SVC 交换虚电路或 PVC 永久虚电路），所有分组沿同一路径传输，用 12 位的逻辑信道号（LCN）标识。',
    'X.25 每一跳都做差错与流量控制（由下层的 LAPB 完成），这在当年铜线质量差的环境中是优点，但也带来高开销与高延迟。当光纤普及、链路误码率大幅下降后，帧中继与 IP 以其轻量优势取代了 X.25。'
  ], ['为什么 X.25 慢', '逐跳确认、窗口流控与复杂的状态机让 X.25 开销很大。帧中继把这些可靠性保障交给端到端的高层协议，只做检错丢弃，因此吞吐显著更高。']],
  fmt: {
    title: 'X.25 分组层包头', en: 'X.25 Packet Layer Header',
    intro: ['X.25 分组层在 LAPB 帧的信息字段中承载，包头<strong>至少 3 字节</strong>：第一字节含 Q/D 位与逻辑信道号高位，第二字节是 LCN 低位，第三字节含 P(R)/P(S) 与分组类型。', '下图为数据分组的标准三字节头，方块宽度为视觉跨度。'],
    diagramTitle: 'X.25 PACKET HEADER · ITU-T X.25', diagramSub: '3 字节分组头 · 逻辑信道与序列号 · 视觉跨度',
    rows: [
      [['q','Q','1 bit',2,0],['d','D','1 bit',2,0],['mod','Mod','4 bit',3,0],['lcnHi','LCN 高位','4 bit',3,1]],
      [['lcnLo','LCN 低位','8 bit',4,1],['pr','P(R)','3 bit',3,2],['m','M','1 bit',2,2],['ps','P(S)','3 bit',3,2],['ptype','Type','1 bit',2,2]]
    ],
    legend: [[0,'限定与模数'],[1,'逻辑信道号'],[2,'序列号与类型']]
  },
  fields: [
    ['q','Q 位','数据限定符','1 bit','限定与模数',0,'Q=1 表示该分组携带的是用户数据（如 TCP/IP 报文），Q=0 表示是 X.25 本身的分组层控制信息。用于区分用户面与控制面。','1 = 用户数据','0 = 控制分组'],
    ['d','D 位','投递确认位','1 bit','限定与模数',0,'D 位用于端到端的投递确认（delivery confirmation），在注册与呼叫控制分组中有特定含义，普通数据分组中通常为 0。','与投递确认相关','多数情况为 0'],
    ['mod','模数','序列号模数','4 bit','限定与模数',0,'指明分组序列号的模数：模 8（3 bit 序号）或模 128（7 bit 序号）。它决定窗口大小与扩展序列号的用法。','模 8 或 128','决定序号位数'],
    ['lcnHi','LCN 高位','逻辑信道号高 4 位','4 bit','逻辑信道号',1,'与低 8 位合起来构成 12 位逻辑信道号（1–4095），标识当前 DTE-DCE 链路上的一条虚电路。0 保留给控制分组。','12 位虚电路标识','0 保留给控制'],
    ['lcnLo','LCN 低位','逻辑信道号低 8 位','8 bit','逻辑信道号',1,'LCN 的低 8 位。同一条物理线路上可同时复用数千条虚电路，每条由独立的 LCN 标识并维护自己的状态。','与高位组成 12 位 LCN','支持大量并发虚电路'],
    ['pr','P(R)','接收序列号','3 bit','序列号与类型',2,'分组发送方对已接收分组的确认序号（piggyback 确认），用于滑动窗口流控。表示期望收到的下一个分组编号。','捎带确认','滑动窗口流控'],
    ['m','M 位','更多数据位','1 bit','序列号与类型',2,'M=1 表示后面还有属于同一报文的分组（类似 IP 分片的 MF 位），接收方据此重组完整的用户消息。','1 = 后续还有分组','用于消息重组'],
    ['ps','P(S)','发送序列号','3 bit','序列号与类型',2,'当前数据分组的发送序号，与 P(R) 一起实现模 8 的滑动窗口（窗口默认 2）流控。序号循环使用。','当前分组序号','默认窗口较小'],
    ['ptype','分组类型位','类型标志','1 bit','序列号与类型',2,'在含 P(R)/P(S) 的数据分组中，该位固定为 0 以区别于其它分组类型（如 RR、RNR 等控制分组的类型编码）。','数据分组为 0','区分数据与 RR/RNR']
  ],
  secs: [
    { id: 'circuit', num: '03', title: '虚电路与通信阶段', en: 'Virtual Circuits', intro: ['X.25 通信分三个阶段：建立虚电路、数据传输、清除虚电路。SVC 按需建立，PVC 由网络预先配置。'], table: { head: ['阶段', '分组类型', '作用'], rows: [
      ['建立','Call Request / Call Accepted','主叫方请求建立 SVC，被叫方接受后分配 LCN'],
      ['数据传输','Data / RR / RNR','数据分组携带序号，RR/RNR 做流量控制'],
      ['流控','RR / RNR','接收方用 RNR 暂停发送，用 RR 恢复'],
      ['清除','Clear Request / Clear Confirm','任一方发起断开，释放 LCN 供复用']
    ] }, callout: ['LCN 只在本地有效', '逻辑信道号是 DTE 与 DCE 之间的本地标识，端到端路径上每一跳的 LCN 可以不同。网络在交换机内部完成 LCN 的映射与转换。'] },
    { id: 'lapb', num: '04', title: 'LAPB 与链路层', en: 'Link Access Procedure Balanced', intro: [
      'X.25 的数据链路层使用 <strong>LAPB</strong>（平衡型链路访问规程），是 HDLC 的一个子集。LAPB 在 DTE 与 DCE 之间提供可靠、面向比特的帧传输，负责差错检测、确认与重传。',
      'LAPB 使用平衡模式（ABM），通信双方地位对等，都可发起传输。它采用 CRC-16 检错与选择重传，在误码率高的模拟线路上保证了 X.25 分组的可靠投递。'
    ], callout: ['分层可靠性', 'X.25 在链路层（LAPB）与分组层都做流控与差错控制，双层保障换来可靠但也带来延迟。这是它与只做检错的帧中继最关键的区别。'] },
    { id: 'compare', num: '05', title: '与帧中继 / IP 的对比', en: 'Comparison', intro: ['随着链路质量改善，X.25 的逐跳可靠性变成了负担，更轻量的技术取而代之。'], table: { head: ['维度', 'X.25', '帧中继', 'IP'], rows: [
      ['差错控制','逐跳确认 + 重传','仅 CRC 检错丢弃','由 TCP 端到端处理'],
      ['流控','逐跳窗口','拥塞通知','TCP 拥塞控制'],
      ['典型速率','≤ 64 kbit/s','64 kbit/s – 2 Mbit/s','高'],
      ['开销','高','中','低']
    ] } }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议与 X.25 同属分组交换与广域网接入家族，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['LAPB','平衡型链路访问规程','X.25 的数据链路层协议，HDLC 子集，负责逐帧的差错控制与确认。','ITU-T X.25'],
    ['X.21','X.21 接口','X.25 常用的数字物理层接口标准，定义 DTE-DCE 的电气与规程特性。','ITU-T X.21'],
    ['V.35','V.35 接口','高速串行通信的物理层标准，常用于连接路由器与 CSU/DSU，承载 X.25/帧中继。','ITU-T V.35']
  ] },
  relatedNum: '07',
  related: [['LAPB','LAPB · 链路层',0],['Frame Relay','帧中继 · 后继技术',1],['HDLC','HDLC · LAPB 基础',2],['PPP','PPP · 广域网封装',3],['ISDN','ISDN · 承载网络',4],['IP','IP · 网络层',5]],
  ref: 'ITU-T X.25 · X.21 · V.35 · ISO 8208'
},
/* ============ 2. IS-IS ============ */
{
  file: 'isis.html', abbr: 'IS-IS', titleCn: '中间系统到中间系统路由协议', eyebrow: 'IS-IS: Intermediate System to Intermediate System',
  crumb: 'ISO / OSI / LAYER 3 / IS-IS',
  tagline: '运营商骨干网的首选 IGP。IS-IS 是链路状态路由协议，直接运行在数据链路层之上，用 SPF 算法计算最短路径，以高稳定性与强扩展性著称。',
  facts: [['协议族', 'ISO / OSI'], ['OSI 层次', '第 3 层 · 网络'], ['标准', 'ISO 10589 · RFC 1142'], ['协议号', '直接封装于 802.3（非 IP）'], ['算法', 'Dijkstra / SPF'], ['地址', 'NET/NSAP 地址']],
  over: [[
    'IS-IS 是 ISO 为<strong>无连接网络协议 CLNP</strong> 设计的链路状态路由协议。它把网络看作一张图：每台中间系统（路由器）描述自己的链路状态，通过洪泛让所有路由器获得一致的拓扑视图，再用 Dijkstra 算法计算到各目的地的最短路径。',
    '与 OSPF 不同，IS-IS <strong>直接封装在数据链路层</strong>（以太网类型为 0xFEFE），不依赖 IP。这一特性让它几乎不受 IP 层攻击影响，也让它能同时为 IP 与 CLNP 等多种网络层协议路由。',
    'IS-IS 采用<strong>两级层次</strong>：Level-1 负责区域内路由，Level-2 负责区域间骨干路由，Level-1-2 路由器连接两者。它支持大规模网络、快速收敛与优雅重启，是全球运营商与大型数据中心骨干网的主力 IGP。'
  ], ['IS-IS 与 OSPF 的选择', '两者都是链路状态协议，功能相近。IS-IS 在扩展性、多协议支持与稳定性上略胜一筹，是大型运营商的首选；OSPF 在企业网中更简单普及。IS-IS 的报文直接跑在二层，抓包时要用 eth.type == 0xfefe 过滤。']],
  fmt: {
    title: 'IS-IS PDU 公共头', en: 'IS-IS PDU Common Header',
    intro: ['所有 IS-IS PDU（Hello、LSP、SNP、CSNP、PSNP）共享一个<strong>8 字节公共头</strong>，之后是各 PDU 专属字段与 TLV。公共头标识协议版本、PDU 类型与长度。'],
    diagramTitle: 'IS-IS PDU HEADER · ISO 10589', diagramSub: '8 字节公共头 · PDU 类型与长度 · 视觉跨度',
    rows: [
      [['intrinsic','Intrinsic','1 B',3,0],['ver','Version','1 B',3,0],['idlen','ID Length','1 B',3,0],['type','PDU Type','1 B',3,1]],
      [['ver2','Version','1 B',2,0],['rsvd','Reserved','1 B',2,0],['maxarea','Max Area','1 B',3,2],['len','PDU Length','2 B',4,2]]
    ],
    legend: [[0,'协议标识'],[1,'PDU 类型'],[2,'区域与长度']]
  },
  fields: [
    ['intrinsic','Intrinsic','固有字段','1 字节','协议标识',0,'固定为 0x83，标识这是一个 IS-IS PDU 的公共头起始。接收方据此在二层帧中识别 IS-IS 报文。','固定值 0x83','用于二层识别'],
    ['ver','Version','协议版本','1 字节','协议标识',0,'IS-IS 协议版本号，当前为 1。第二个 Version 字段是冗余的历史遗留，值也应为 1。','当前为 1','两个版本字段须一致'],
    ['idlen','ID Length','系统 ID 长度','1 字节','协议标识',0,'源 ID 字段的长度，通常为 6 字节。0 表示使用 0 字节的源 ID（某些特殊 PDU）。','通常为 6','决定源 ID 字段长度'],
    ['type','PDU Type','PDU 类型','1 字节','PDU 类型',1,'高 5 位为类型码：0x0F=L1 LAN Hello，0x10=L2 LAN Hello，0x12=L1 LSP，0x14=L2 LSP，0x18=CSNP，0x19=PSNP，低 3 位为版本号。','Hello / LSP / SNP','低 3 位是类型版本'],
    ['ver2','Version（冗余）','版本字段','1 字节','协议标识',0,'第二个版本字段，必须与第一个一致（值为 1）。ISO 10589 的历史设计保留了两个版本字段。','须与第一个一致','历史遗留字段'],
    ['rsvd','Reserved','保留字段','1 字节','协议标识',0,'保留供未来扩展，当前必须为 0。接收方通常忽略其值。','必须为 0','保留扩展'],
    ['maxarea','Max Area','最大区域数','1 字节','区域与长度',2,'该路由器支持的最大区域地址数量。IS-IS 允许一个路由器属于多个区域（最多 3 个），这个字段通告其能力。','通常 0 或 1–3','与区域地址 TLV 对应'],
    ['len','PDU Length','PDU 总长度','2 字节','区域与长度',2,'整个 IS-IS PDU 的长度（含公共头），不含二层帧头。用于接收方校验与分帧。','含头的完整长度','用于校验与分帧']
  ],
  secs: [
    { id: 'levels', num: '03', title: '两级层次与路由器角色', en: 'Two-Level Hierarchy', intro: ['IS-IS 用 Level 划分区域，使大型网络可分层管理并限制 LSP 洪泛范围。'], table: { head: ['角色', '职责', 'LSP 洪泛范围'], rows: [
      ['Level-1','区域内路由，只与同区域路由器建立邻接','仅本区域'],
      ['Level-2','骨干路由，连接各区域','整个骨干域'],
      ['Level-1-2','同时参与两级，向 Level-1 通告默认路由','两级各自维护']
    ] }, callout: ['为什么 Level-1 只需要默认路由', 'Level-1 路由器不掌握其它区域的详细拓扑。Level-1-2 路由器把 Level-2 的路由以默认路由（ATT 位）注入 Level-1，大幅减少了区域内 LSP 数量。'] },
    { id: 'pdus', num: '04', title: 'PDU 类型与数据库同步', en: 'PDU & Database Sync', intro: [
      'IS-IS 通过多种 PDU 完成邻接建立、链路状态通告与数据库同步：',
      '<strong>IIH</strong>（IS-IS Hello）建立与维护邻接；<strong>LSP</strong>（Link State PDU）携带链路状态信息；<strong>CSNP/PSNP</strong>（完全/部分序列号报文）用于数据库同步。'
    ], table: { head: ['PDU', '全称', '用途'], rows: [
      ['IIH','IS-IS Hello','发现邻居、建立邻接（分 L1/L2 与 LAN/点到点）'],
      ['LSP','Link State PDU','通告链路状态，每台路由器为自身生成 LSP'],
      ['CSNP','Complete SNP','广播网络上周期性发送，列出数据库全部 LSP 摘要'],
      ['PSNP','Partial SNP','请求缺失 LSP 或确认收到的 LSP']
    ] } },
    { id: 'address', num: '05', title: 'NSAP 地址与 NET', en: 'NSAP Addressing', intro: [
      'IS-IS 使用 <strong>NSAP（网络服务访问点）</strong>地址，长度可变（8–20 字节）。它由区域地址（Area ID）、系统 ID（通常 6 字节）与 SEL（服务选择符）组成。',
      '当 SEL 为 0x00 时称为 <strong>NET（网络实体标题）</strong>，用于标识路由器本身。系统 ID 在全域唯一，常由路由器的 Loopback 地址映射而来。'
    ], callout: ['与 OSPF Router ID 的对应', 'IS-IS 的系统 ID 相当于 OSPF 的 Router ID，但长度固定为 6 字节且必须全域唯一。规划时通常用 Loopback IPv4 地址转换（如 10.1.2.3 → 0100.0102.0003）。'] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议与 IS-IS 同属 CLNS/无连接网络层家族，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['CLNP','无连接网络协议','ISO 的网络层数据报协议，类似 IP，是 IS-IS 最初服务的对象。','ISO 8473'],
    ['ES-IS','终端系统到中间系统','主机（ES）发现路由器（IS）的协议，用 Hello 完成配置与路由发现。','ISO 9542'],
    ['CONS','面向连接的网络服务','基于 X.25 提供面向连接的网络层服务，与 CLNS 相对。','ISO 8878'],
    ['CLNS','无连接网络服务','基于 CLNP 提供无连接网络层服务，IS-IS 为其提供路由。','ISO 8473']
  ] },
  relatedNum: '07',
  related: [['OSPF','OSPF · 同类 IGP',0],['CLNP','CLNP · 服务对象',1],['IP','IP · 现代网络层',2],['BGP','BGP · 域间路由',3],['RIP','RIP · 距离矢量对比',4],['Ethernet','Ethernet · 直接承载',5]],
  ref: 'ISO 10589 · RFC 1142 · RFC 5308'
},
/* ============ 3. ASN.1 ============ */
{
  file: 'asn1.html', abbr: 'ASN.1', titleCn: '抽象语法标记一', eyebrow: 'ASN.1: Abstract Syntax Notation One',
  crumb: 'ISO / OSI / LAYER 6 / ASN.1',
  tagline: '数据结构的「通用语言」。ASN.1 定义如何描述数据类型，BER/DER/PER 定义如何编码成字节，是 X.509、SNMP、LDAP 等协议的数据表示基础。',
  facts: [['协议族', 'ISO / OSI · ITU-T'], ['OSI 层次', '第 6 层 · 表示'], ['标准', 'X.680 / X.690'], ['编码规则', 'BER · DER · PER · CER'], ['典型应用', 'X.509 · SNMP · LDAP'], ['编码形式', 'TLV（Tag-Length-Value）']],
  over: [[
    'ASN.1 是 ISO 与 ITU-T 联合制定的<strong>接口描述语言</strong>，用于定义数据结构与类型，而与具体机器、语言和实现无关。它本身只描述「数据长什么样」，真正的字节编码由配套的编码规则完成。',
    'ASN.1 采用 <strong>TLV（Tag-Length-Value）</strong>编码：每个值由标签（类型）、长度与内容三部分组成。这种自描述结构让接收方无需预先知道完整格式就能解析数据。',
    '常用编码规则有 <strong>BER</strong>（基本编码，宽松）、<strong>DER</strong>（规范编码，用于密码学与证书，编码唯一）、<strong>PER</strong>（压缩编码，用于 3GPP 等带宽敏感场景）。X.509 证书、SNMP MIB、LDAP 报文都建立在 ASN.1 之上。'
  ], ['DER 为什么对证书至关重要', 'BER 允许多种合法编码（如长度可用长/短形式），但数字签名要求「同样的数据永远得到同样的字节」。DER 通过强制唯一编码规则保证了这一点，因此 X.509 证书必须用 DER。']],
  fmt: {
    title: 'ASN.1 TLV 编码结构', en: 'TLV Encoding',
    intro: ['ASN.1 的 BER/DER 编码由三部分构成：<strong>Tag</strong>（标识类型）、<strong>Length</strong>（内容长度）、<strong>Value</strong>（内容字节）。Tag 的高位编码标签类别与构造性。'],
    diagramTitle: 'ASN.1 TLV · X.690', diagramSub: 'Tag · Length · Value · 自描述编码 · 视觉跨度',
    rows: [
      [['class','Class','2 bit',3,0],['pc','P/C','1 bit',2,0],['tag','Tag Number','5 bit',4,0],['len','Length','1+ B',4,1]],
      [['value','Value（内容字节）','变长',8,2]]
    ],
    legend: [[0,'Tag 标签'],[1,'Length 长度'],[2,'Value 内容']]
  },
  fields: [
    ['class','标签类别','Tag Class','2 bit','Tag 标签',0,'高 2 位表示标签类别：00=通用（Universal），01=应用（Application），10=上下文特定（Context-specific），11=私有（Private）。','00 通用 · 10 上下文','决定命名空间'],
    ['pc','构造性','P/C 位','1 bit','Tag 标签',0,'0=简单类型（Primitive，内容直接是值），1=构造类型（Constructed，内容是其它 TLV 的嵌套）。SEQUENCE 是构造类型。','0 简单 · 1 构造','决定 Value 是否嵌套'],
    ['tag','标签号','Tag Number','5 bit','Tag 标签',0,'低 5 位为标签号，标识具体类型：0x01=BOOLEAN，0x02=INTEGER，0x03=BIT STRING，0x04=OCTET STRING，0x10=SEQUENCE。大于 30 时用扩展形式。','标识数据类型','30 以上用高位扩展'],
    ['len','长度字段','Length','1+ 字节','长度',1,'内容字节数。短形式用 1 字节（<128），长形式首字节高位置 1 并给出后续长度字节数。DER 强制使用最短形式。','短形式 <128','DER 要求最短编码'],
    ['value','值字段','Value','变长','值',2,'内容的实际字节。简单类型直接编码（INTEGER 用补码），构造类型则包含一串嵌套的 TLV。解析时按 Length 精确切分。','直接值或嵌套 TLV','自描述可递归解析']
  ],
  secs: [
    { id: 'rules', num: '03', title: 'BER / DER / PER 对比', en: 'Encoding Rules', intro: ['ASN.1 定义了多种编码规则，在「编码自由度」与「紧凑度」之间取舍。'], table: { head: ['编码规则', '特点', '典型应用'], rows: [
      ['BER','基本编码，允许多种合法形式，简单但冗余','SNMP、早期协议'],
      ['DER','规范编码，强制唯一表示，可重复签名','X.509 证书、密码学'],
      ['PER','压缩编码，去除冗余位，编码紧凑','3GPP、H.323、LTE'],
      ['CER','规范编码的流式变体','大数据集传输']
    ] }, callout: ['DER 的唯一性', 'DER 规定长度必须用最短形式、BOOLEAN 的 TRUE 必须编码为 0xFF、SET OF 元素必须按字典序排列。这些约束保证同一数据结构只有一种 DER 编码，签名才可验证。'] },
    { id: 'types', num: '04', title: '常用数据类型', en: 'Common Types', intro: [
      'ASN.1 提供丰富的基础与构造类型，覆盖从简单整数到复杂嵌套结构的各种数据：',
      '基础类型包括 BOOLEAN、INTEGER、BIT STRING、OCTET STRING、NULL、OBJECT IDENTIFIER 等；构造类型包括 SEQUENCE、SET、SEQUENCE OF、SET OF 等。'
    ], table: { head: ['类型', 'Tag（通用类）', '说明'], rows: [
      ['BOOLEAN','0x01','真/假，DER 中 TRUE 编码为 0xFF'],
      ['INTEGER','0x02','有符号整数，补码表示'],
      ['BIT STRING','0x03','比特串，首字节表示未用位数'],
      ['OCTET STRING','0x04','字节串'],
      ['OBJECT IDENTIFIER','0x06','OID，层级标识（如 SNMP MIB）'],
      ['SEQUENCE','0x10','有序的构造类型，字段按声明顺序']
    ] } },
    { id: 'usage', num: '05', title: '在协议栈中的位置', en: 'Role in Protocols', intro: ['ASN.1 是表示层的典型实现，为上层协议提供与平台无关的数据序列化能力。'], stack: [
      { label: 'L7 · 应用', names: 'X.509 证书 · SNMP · LDAP · H.323' },
      { label: 'ASN.1', names: '类型定义（X.680）← 当前层' },
      { label: '编码规则', names: 'BER / DER / PER / CER（X.690）' },
      { label: '承载', names: 'TLS · TCP · UDP · HTTP 等' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下编码规则与 ASN.1 紧密相关，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['BER','基本编码规则','ASN.1 的基础编码，允许多种表示形式，实现简单但编码较大。','X.690'],
    ['DER','规范编码规则','BER 的严格子集，编码唯一，用于 X.509 证书与数字签名。','X.690'],
    ['PER','压缩编码规则','按位压缩的编码，去除冗余，用于带宽敏感的移动通信。','X.691']
  ] },
  relatedNum: '07',
  related: [['X.509','X.509 · 主要应用',0],['SNMP','SNMP · 使用 BER',1],['LDAP','LDAP · 使用 BER',2],['TLS','TLS · 承载证书',3],['CBOR','CBOR · 现代替代品',4],['H.225','H.225 · 使用 PER',5]],
  ref: 'X.680 · X.690 · X.691 · ISO 8824/8825'
},
/* ============ 4. X.509 ============ */
{
  file: 'x509.html', abbr: 'X.509', titleCn: '数字证书标准', eyebrow: 'X.509: Public Key Certificate',
  crumb: 'ISO / OSI / LAYER 6–7 / X.509',
  tagline: '互联网的「身份证」标准。X.509 定义公钥证书的格式与验证规则，让 TLS、代码签名、电子邮件加密得以建立信任链。',
  facts: [['协议族', 'ISO / OSI · ITU-T'], ['OSI 层次', '第 6–7 层 · 表示/应用'], ['标准', 'ITU-T X.509 · RFC 5280'], ['编码', 'DER（ASN.1）'], ['当前版本', 'v3'], ['典型应用', 'TLS · mTLS · VPN']],
  over: [[
    'X.509 是 ITU-T 制定的<strong>公钥证书格式标准</strong>。证书把一个公钥与一个实体（人、服务器、组织）的身份绑定，由证书颁发机构（CA）用私钥签名，形成可验证的信任凭证。',
    '一个 X.509 v3 证书包含版本号、序列号、签名算法、颁发者、有效期、主体、公钥信息与扩展字段，最后由 CA 的签名覆盖。扩展字段（如 SAN、Key Usage、Basic Constraints）极大增强了证书的灵活性。',
    'X.509 采用 ASN.1 描述并用 <strong>DER 编码</strong>。验证时，客户端沿证书链逐级验证签名，直到一个受信任的根 CA，从而确认服务器身份——这正是 HTTPS 信任的基础。'
  ], ['SAN 已取代 CN', '早期用证书的 Common Name（CN）匹配域名，现代 TLS 已废弃这种做法，改Subject Alternative Name（SAN）扩展。没有 SAN 的证书会被现代浏览器拒绝。']],
  fmt: {
    title: 'X.509 v3 证书结构', en: 'X.509 Certificate Structure',
    intro: ['X.509 v3 证书用 ASN.1 定义并 DER 编码，整体是一个 SEQUENCE，包含<strong>证书主体（TBSCertificate）、签名算法与签名值</strong>三部分。下图展示核心字段。'],
    diagramTitle: 'X.509 v3 CERTIFICATE · RFC 5280', diagramSub: 'TBSCertificate + 签名算法 + 签名值 · 视觉跨度',
    rows: [
      [['ver','Version','1 B',2,0],['serial','Serial Number','变长',3,0],['sigalg','Signature Alg','变长',3,1],['issuer','Issuer','变长',4,2]],
      [['validity','Validity','变长',3,2],['subject','Subject','变长',4,2],['spki','Subject Public Key','变长',4,3],['ext','Extensions','变长',4,4]],
      [['sigval','Signature Value','变长',6,5]]
    ],
    legend: [[0,'证书元信息'],[1,'签名算法'],[2,'身份与有效期'],[3,'公钥'],[4,'扩展'],[5,'CA 签名']]
  },
  fields: [
    ['ver','Version','版本号','1 字节','证书元信息',0,'证书版本，v3 的值为 2（从 0 开始计数）。v3 引入扩展字段，是现代证书的标准版本。','v3 值为 2','决定可用扩展'],
    ['serial','Serial Number','序列号','变长','证书元信息',0,'CA 为每个证书分配的唯一正整数，用于吊销列表（CRL）与 OCSP 查询时定位证书。','CA 内唯一','用于吊销查询'],
    ['sigalg','Signature Algorithm','签名算法','变长','签名算法',1,'CA 用来签名的算法标识，如 sha256WithRSAEncryption、ecdsa-with-SHA256。与内层 TBSCertificate 中的算法必须一致。','如 SHA256-RSA','须与签名值算法一致'],
    ['issuer','Issuer','颁发者','变长','身份与有效期',2,'签发该证书的 CA 的可识别名（DN），如 C=US, O=Let us Encrypt, CN=R3。用于构建证书链时找到上级 CA。','CA 的 DN','用于证书链构建'],
    ['validity','Validity','有效期','变长','身份与有效期',2,'包含 Not Before 与 Not After 两个时间点。验证时当前时间必须落在区间内，否则证书被视为过期或未生效。','起止时间','过期证书被拒绝'],
    ['subject','Subject','主体','变长','身份与有效期',2,'证书持有者的可识别名（DN）。现代 TLS 验证主要看 SAN 扩展中的 DNS 名称，CN 已被废弃。','持有者 DN','域名验证看 SAN'],
    ['spki','Subject Public Key Info','主体公钥信息','变长','公钥',3,'包含公钥算法（如 RSA、ECDSA）与公钥比特串。这是证书真正要传递的核心内容——让对方获得可信的公钥。','算法 + 公钥位串','证书的核心载荷'],
    ['ext','Extensions','扩展','变长','扩展',4,'v3 引入，包含 SAN、Key Usage、Extended Key Usage、Basic Constraints、Subject Key Identifier 等，定义证书用途与约束。','SAN · Key Usage · Basic Constraints','critical 扩展必须被理解'],
    ['sigval','Signature Value','签名值','变长','签名',5,'CA 对 TBSCertificate 的 DER 编码做哈希并用 CA 私钥签名的结果。验证方用 CA 公钥验证此签名，确认证书未被篡改。','CA 私钥签名','验证证书完整性']
  ],
  secs: [
    { id: 'chain', num: '03', title: '证书链与信任模型', en: 'Certificate Chain', intro: ['客户端不信任服务器证书本身，而是验证一条从服务器证书到受信任根 CA 的<strong>证书链</strong>。'], table: { head: ['层级', '角色', '说明'], rows: [
      ['叶证书','服务器证书','绑定域名与服务器公钥，由中间 CA 签发'],
      ['中间 CA','中间证书','由根 CA 签发，可再签发叶证书；隔离根私钥，便于吊销'],
      ['根 CA','根证书','自签名，预置在操作系统/浏览器的信任存储中'],
      ['验证','链式验证','逐级验证签名与约束，直到命中受信任根']
    ] }, callout: ['为什么需要中间 CA', '根 CA 私钥极其敏感，通常离线保存。中间 CA 承担日常签发，一旦泄露只需吊销中间证书，无需动摇整个信任体系。'] },
    { id: 'ext', num: '04', title: '关键扩展字段', en: 'Key Extensions', intro: ['v3 扩展决定了证书的用途与约束，是 PKI 安全策略的载体。'], table: { head: ['扩展', '作用', '典型值'], rows: [
      ['Subject Alternative Name','证书有效的域名/IP','DNS:example.com, DNS:www.example.com'],
      ['Key Usage','公钥允许的操作','digitalSignature, keyEncipherment'],
      ['Extended Key Usage','证书用途','serverAuth / clientAuth'],
      ['Basic Constraints','是否 CA 证书及路径长度','CA:FALSE（叶证书）'],
      ['Authority Key Identifier','定位签发者公钥','CA 的 Subject Key Identifier']
    ] } },
    { id: 'revoke', num: '05', title: '吊销与状态检查', en: 'Revocation', intro: [
      '证书在到期前可能因私钥泄露而需要吊销。X.509 定义了两种主流的状态检查机制：',
      '<strong>CRL</strong>（证书吊销列表）由 CA 定期发布已吊销证书序列号；<strong>OCSP</strong>（在线证书状态协议）允许实时查询单个证书状态，OCSP Stapling 则由服务器附带缓存的响应以提升隐私与性能。'
    ], callout: ['证书透明度（CT）', 'CT 日志公开记录所有签发证书，域名所有者可监控是否有误签。现代浏览器要求证书必须携带有效的 SCT（签名证书时间戳）才信任。'] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议与 X.509 证书体系紧密相关，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['X.500','目录服务标准','分布式目录服务框架，X.509 最初作为其认证框架，现独立发展。','ITU-T X.500'],
    ['X.400','消息处理系统','ISO 的电子邮件标准，曾与 X.500 共同构成 OSI 应用套件。','ITU-T X.400'],
    ['FTAM','文件传输访问与管理','ISO 的应用层文件传输协议，用于在不同系统间可靠地传输与管理文件。','ISO 8571']
  ] },
  relatedNum: '07',
  related: [['TLS','TLS · 主要应用',0],['ASN.1','ASN.1 · 描述语言',1],['LDAP','LDAP · 目录访问',2],['IPsec','IPsec · 证书认证',3],['HTTPS','HTTPS · 网站证书',4],['Kerberos','Kerberos · 另一种认证',5]],
  ref: 'ITU-T X.509 · RFC 5280 · RFC 6960 (OCSP)'
},
/* ============ 5. IPX ============ */
{
  file: 'ipx.html', abbr: 'IPX', titleCn: '网际包交换协议', eyebrow: 'IPX: Internetwork Packet Exchange',
  crumb: 'ISO / OSI / LAYER 3 / IPX',
  tagline: 'Novell NetWare 时代的网络层主角。IPX 用网络号+节点号+套接字寻址，配合 SPX 提供可靠传输，曾与 TCP/IP 分庭抗礼。',
  facts: [['协议族', 'Novell / ISO'], ['OSI 层次', '第 3 层 · 网络'], ['标准', 'Novell IPX（源自 XNS）'], ['地址', '网络号(4B)+节点号(6B)+套接字(2B)'], ['上层协议', 'SPX · NCP · RIP/SAP'], ['现状', '已被 IP 取代']],
  over: [[
    'IPX 是 Novell 公司基于 Xerox XNS 协议开发的<strong>网络层数据报协议</strong>，是 NetWare 网络操作系统的核心。它在 1980–1990 年代的企业局域网中无处不在，与 TCP/IP 是当时两大主流网络协议栈。',
    'IPX 地址由三部分组成：<strong>网络号</strong>（4 字节，标识网段）、<strong>节点号</strong>（6 字节，通常是网卡 MAC 地址）与<strong>套接字</strong>（2 字节，标识上层应用进程）。这让它在没有 DHCP 的时代也能自动配置——节点号直接取自 MAC。',
    'IPX 本身是无连接的，可靠传输由 <strong>SPX</strong>（顺序包交换）提供。路由通过 IPX RIP 与 SAP（服务通告协议）动态发现。随着 Internet 与 TCP/IP 的普及，IPX 已被彻底淘汰，但理解它有助于解读遗留系统与历史网络。'
  ], ['IPX 为何退出历史舞台', 'IPX 是 Novell 专有生态，缺乏与全球 Internet 的互联互通能力。TCP/IP 凭借开放性、可扩展性与 Internet 的爆发成为唯一赢家，IPX 在 2000 年代快速退场。']],
  fmt: {
    title: 'IPX 数据报头', en: 'IPX Datagram Header',
    intro: ['IPX 头部固定为 <strong>30 字节</strong>，包含校验和、长度、传输控制、分组类型与完整的源/目的地址。它直接封装在以太网帧中（以太网类型 0x8137）。'],
    diagramTitle: 'IPX HEADER · 30 BYTES', diagramSub: '寻址 · 类型 · 跳数 · 固定 30 字节',
    rows: [
      [['checksum','Checksum','2 B',3,0],['len','Length','2 B',3,0],['tc','Transport Control','1 B',3,1],['type','Packet Type','1 B',3,1]],
      [['dstNet','Dest Network','4 B',4,2],['dstNode','Dest Node','6 B',5,2],['dstSock','Dest Socket','2 B',3,2]],
      [['srcNet','Src Network','4 B',4,3],['srcNode','Src Node','6 B',5,3],['srcSock','Src Socket','2 B',3,3]]
    ],
    legend: [[0,'长度与校验'],[1,'传输控制'],[2,'目的地址'],[3,'源地址']]
  },
  fields: [
    ['checksum','Checksum','校验和','2 字节','长度与校验',0,'整个 IPX 数据报的校验和，0xFFFF 表示未使用校验（依赖链路层 CRC）。多数实现将其置为 0xFFFF 以避免开销。','0xFFFF = 不校验','常依赖链路层校验'],
    ['len','Length','数据报长度','2 字节','长度与校验',0,'整个 IPX 数据报的字节数（含 30 字节头）。用于接收方确定载荷边界。','含头的总长度','用于分帧'],
    ['tc','Transport Control','传输控制','1 字节','传输控制',1,'记录数据报经过的路由器跳数（最高 4 bit）。达到上限（通常 16）后数据报被丢弃，防止环路无限转发。','记录跳数','防止路由环路'],
    ['type','Packet Type','分组类型','1 字节','传输控制',1,'指明上层协议：0x00=未知，0x01=RIP，0x02=Echo，0x04=SAP，0x05=SPX，0x11=NCP。接收方据此交给对应的上层处理。','0x05 = SPX · 0x11 = NCP','决定上层协议'],
    ['dstNet','Destination Network','目的网络号','4 字节','目的地址',2,'目标网段的网络号，由网络管理员分配或 SAP 学习。0 表示本地网络。','标识目标网段','0 = 本地网'],
    ['dstNode','Destination Node','目的节点号','6 字节','目的地址',2,'目标节点的地址，通常是该主机的 6 字节 MAC 地址。这让 IPX 主机无需配置即可获得地址。','通常为 MAC 地址','自动配置的基础'],
    ['dstSock','Destination Socket','目的套接字','2 字节','目的地址',2,'目标应用进程的套接字号，类似 TCP/UDP 端口。知名套接字如 0x0451（NCP）、0x0001（RIP）、0x0002（Echo）。','类似端口号','标识上层服务'],
    ['srcNet','Source Network','源网络号','4 字节','源地址',3,'发送方所在网段的网络号，用于接收方回复时的路由决策。','标识源网段','用于反向路由'],
    ['srcNode','Source Node','源节点号','6 字节','源地址',3,'发送方节点地址，通常是其 MAC 地址。回复方据此直接构造二层帧。','通常为 MAC 地址','用于构造回复'],
    ['srcSock','Source Socket','源套接字','2 字节','源地址',3,'发送方应用进程的套接字号，回复报文以此为目的套接字。','类似源端口','用于回复定位']
  ],
  secs: [
    { id: 'stack', num: '03', title: 'IPX/SPX 协议栈', en: 'IPX/SPX Suite', intro: ['IPX 协议栈与 TCP/IP 有清晰的对应关系，理解这种对应有助于迁移与互操作分析。'], table: { head: ['IPX/SPX', '对应 TCP/IP', '功能'], rows: [
      ['IPX','IP','无连接网络层数据报'],
      ['SPX','TCP','面向连接的可靠传输（序号、确认、窗口）'],
      ['RIP（IPX）','RIP','距离矢量路由，跳数度量'],
      ['SAP','DNS + 服务发现','通告网络服务位置'],
      ['NCP','应用层协议','NetWare 核心服务（文件、打印、目录）']
    ] } },
    { id: 'address', num: '04', title: '寻址与服务发现', en: 'Addressing & SAP', intro: [
      'IPX 的<strong>网络.节点.套接字</strong>三段式地址让路由与服务定位都很直接：路由器按网络号转发，主机按节点号交付，应用按套接字分发。',
      'SAP（服务通告协议）让 NetWare 服务器周期性广播自己提供的服务（如文件服务器、打印服务器）及其网络地址，客户端据此自动发现服务，无需手工配置服务器地址。'
    ], callout: ['无需 DHCP 的地址配置', 'IPX 节点号直接取自网卡 MAC 地址，天然唯一，因此不需要 DHCP 或手工配置。网络号则由路由器通过 RIP/SAP 自动学习。这是 IPX 当年「即插即用」优势的来源。'] },
    { id: 'decline', num: '05', title: '衰落与遗留', en: 'Decline', intro: [
      'IPX 的衰落源于其封闭性：它是 Novell 专有协议，无法与全球 Internet 互通。当企业网络普遍接入 Internet 时，维护两套协议栈的成本让 IPX 迅速被淘汰。',
      'Windows 从 NT 时代同时支持 IPX/SPX 与 TCP/IP，到 Windows XP 后期已默认只装 TCP/IP。现代网络中 IPX 几乎绝迹，仅在极少数遗留工业系统或老式设备中还能见到。'
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议与 IPX 同属 ISO/Novell 网络层家族，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['LLC','逻辑链路控制','IEEE 802.2 数据链路子层，为 IPX 等上层协议提供统一的链路层接口。','IEEE 802.2']
  ] },
  relatedNum: '07',
  related: [['IP','IP · 现代对应物',0],['SPX','SPX · 可靠传输',1],['Ethernet','Ethernet · 承载',2],['RIP','RIP · 路由协议',3],['XNS','XNS · 协议祖先',4],['NETBIOS','NetBIOS · 同时代协议',5]],
  ref: 'Novell IPX/SPX · RFC 1132 · XNS'
},
/* ============ 6. TP0–TP4 ============ */
{
  file: 'tp.html', abbr: 'TP0–TP4', titleCn: 'OSI 传输层协议', eyebrow: 'TP0–TP4: OSI Transport Protocols',
  crumb: 'ISO / OSI / LAYER 4 / TP0–TP4',
  tagline: 'OSI 定义的五种传输协议。从最简单的 TP0 到最健壮的 TP4，它们展示了「网络越不可靠，传输层越复杂」这一经典设计原则。',
  facts: [['协议族', 'ISO / OSI'], ['OSI 层次', '第 4 层 · 传输'], ['标准', 'ISO 8072 / 8073'], ['协议数量', '5 种（TP0–TP4）'], ['承载网络', 'CONS 或 CLNS'], ['设计原则', '按网络质量分级']],
  over: [[
    'ISO 为适配不同质量的网络，定义了 <strong>TP0 到 TP4 五种传输协议</strong>。它们提供相同的传输服务接口，但差错恢复、流控与复用能力逐级增强，让上层应用无需关心底层网络的可靠性。',
    '<strong>TP0</strong> 最简单，假设网络几乎无差错，只做分段；<strong>TP1</strong> 增加基本差错恢复；<strong>TP2</strong> 支持复用与分流；<strong>TP3</strong> 结合 TP1 与 TP2；<strong>TP4</strong> 最完整，面向不可靠的 CLNS 网络，提供完整的检错、重传与流控，功能接近 TCP。',
    'TP0–TP2 运行在面向连接的 CONS（如 X.25）之上，TP4 运行在无连接的 CLNS 之上。虽然 OSI 协议栈未成为主流，但 TP0–TP4 的分级思想深刻影响了后来的传输层设计。'
  ], ['TP4 与 TCP 的相似', 'TP4 与 TCP 都面向不可靠网络，提供可靠、面向连接的服务，使用序号、确认、滑动窗口与重传。差别主要在细节（如 TP4 的连接释放三次握手与 CR-TPDU 的处理）。']],
  fmt: {
    title: 'TPDU 通用结构', en: 'TPDU Structure',
    intro: ['OSI 传输层的数据单元称为 <strong>TPDU（Transport Protocol Data Unit）</strong>。它由长度指示、TPDU 类型码、可变头字段与用户数据组成，不同 TPDU 类型（CR/CC/DT/AK 等）有不同的头结构。'],
    diagramTitle: 'TPDU GENERAL FORMAT · ISO 8073', diagramSub: '长度 · 类型 · 可变头 · 用户数据 · 视觉跨度',
    rows: [
      [['len','Length','1 B',3,0],['code','TPDU Code','1 B',3,0],['credit','Credit','1 B',3,1],['eot','EOT','1 B',2,1]],
      [['srcRef','Src Ref','2 B',4,2],['dstRef','Dst Ref','2 B',4,2],['data','User Data','变长',6,3]]
    ],
    legend: [[0,'长度与类型'],[1,'流控字段'],[2,'连接标识'],[3,'用户数据']]
  },
  fields: [
    ['len','Length Indicator','长度指示','1 字节','长度与类型',0,'表示 TPDU 头（不含用户数据）的长度，至少为 2（长度字节 + 类型码）。接收方据此定位用户数据的起始位置。','头长度，至少为 2','用于定位载荷'],
    ['code','TPDU Code','TPDU 类型码','1 字节','长度与类型',0,'高 4 位为类型：CR（连接请求）、CC（连接确认）、DR（断开请求）、DC（断开确认）、DT（数据）、AK（确认）、ER（错误报告）。低 4 位含附加标志。','CR/CC/DT/AK/DR','高 4 位标识类型'],
    ['credit','Credit','信用量','1 字节','流控字段',1,'流控窗口大小，表示接收方允许发送方在未收到确认前发送的 TPDU 数量。类似 TCP 的窗口字段。','流控窗口','类似 TCP 窗口'],
    ['eot','EOT','结束标志','1 字节','流控字段',1,'End of Transmission 标志，用于用户数据分段时指示是否为最后一段。在 TP0/TP1 的 DT TPDU 中使用。','标识最后分段','用于消息重组'],
    ['srcRef','Source Reference','源引用','2 字节','连接标识',2,'连接建立时由发起方分配的本地连接标识，在连接存续期间标识该连接。类似 TCP 的四元组作用。','本地连接标识','标识连接'],
    ['dstRef','Destination Reference','目的引用','2 字节','连接标识',2,'对端的连接引用，在连接确认时返回。双方用一对引用唯一标识一条传输连接。','对端连接标识','与源引用配对'],
    ['data','User Data','用户数据','变长','载荷',3,'上层交付的数据。连接建立类 TPDU（CR/CC）也可携带少量用户数据，用于协商服务质量（QOS）参数。','载荷或 QOS 参数','CR/CC 可带协商参数']
  ],
  secs: [
    { id: 'classes', num: '03', title: '五种传输协议对比', en: 'Five Classes', intro: ['TP0–TP4 的核心区别在于对网络差错的假设与由此带来的机制复杂度。'], table: { head: ['协议', '承载网络', '差错恢复', '复用', '特点'], rows: [
      ['TP0','CONS（可靠）','无','无','最简单，仅分段与拼接'],
      ['TP1','CONS','基本','无','增加差错恢复与加速数据'],
      ['TP2','CONS','无','有','支持多路复用与分流'],
      ['TP3','CONS','基本','有','TP1 + TP2 的组合'],
      ['TP4','CLNS（不可靠）','完整','有','最健壮，接近 TCP']
    ] }, callout: ['分层设计的教科书案例', 'TP0–TP4 完美展示了「传输层复杂度与网络可靠性成反比」：网络越可靠（CONS/X.25），传输层越简单；网络越不可靠（CLNS），传输层越需要自己承担可靠性职责。'] },
    { id: 'qos', num: '04', title: '服务质量协商', en: 'QOS Negotiation', intro: [
      '连接建立时，传输层通过 CR/CC TPDU 协商<strong>服务质量（QOS）</strong>参数：吞吐量、时延、连接建立/释放延迟、差错率、连接优先级与安全性等。',
      '协商不是强制的——双方可以在能力范围内妥协，也可拒绝无法满足的请求。这种灵活性是 OSI 传输服务接口的重要特性。'
    ] },
    { id: 'legacy', num: '05', title: '历史影响与遗留', en: 'Legacy', intro: [
      '虽然 OSI 协议栈整体未能取代 TCP/IP，TP0–TP4 的设计思想被广泛研究，成为网络教材中的经典内容。TP4 尤其被视为与 TCP 对照的典型案例。',
      '在电信领域的一些 OSI 网络（如航空 ACARS、部分政务专网）中，TP0/TP4 仍有遗留部署，理解它们对维护这类系统有价值。'
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议与 OSI 传输层紧密相关，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['CONS','面向连接的网络服务','基于 X.25 提供可靠的网络层连接，是 TP0–TP3 的承载。','ISO 8878'],
    ['CLNS','无连接网络服务','基于 CLNP 提供数据报服务，是 TP4 的承载。','ISO 8473'],
    ['ISO 8327','面向连接的会话协议','ISO 的会话层协议，在传输连接之上建立和管理会话，提供对话控制与同步点。','ISO 8327'],
    ['ACSE','应用连接控制服务元素','OSI 应用层的基本服务元素，负责建立与释放应用关联，为 X.400、FTAM 等提供连接控制。','ISO 8649/8650']
  ] },
  relatedNum: '07',
  related: [['TCP','TCP · 功能对照',0],['CLNP','CLNP · TP4 承载',1],['X.25','X.25 · CONS 基础',2],['UDP','UDP · 无连接对照',3],['SCTP','SCTP · 现代传输协议',4],['IS-IS','IS-IS · CLNS 路由',5]],
  ref: 'ISO 8072 · ISO 8073 · X.224'
},
/* ============ 7. SNA ============ */
{
  file: 'sna.html', abbr: 'SNA', titleCn: '系统网络架构', eyebrow: 'SNA: Systems Network Architecture',
  crumb: 'IBM / MAINFRAME / LAYER 2–7 / SNA',
  tagline: 'IBM 大型机网络的完整协议体系。SNA 不只是一种协议，而是一整套分层架构，定义了从物理链路到应用会话的全部规则。',
  facts: [['协议族', 'IBM'], ['OSI 层次', '第 2–7 层 · 完整架构'], ['标准', 'IBM SNA · LU 6.2'], ['核心设备', 'VTAM · 通信控制器'], ['地址', 'NAU 网络可寻址单元'], ['现状', '遗留大型机网络']],
  over: [[
    'SNA 是 IBM 在 1970 年代开发的<strong>完整网络架构</strong>，涵盖物理层到应用层的全部层次。它比 OSI 参考模型更早提出分层思想，定义了节点、链路、路由与会话的完整规则，是 IBM 大型机生态的网络基础。',
    'SNA 的核心概念是 <strong>NAU（网络可寻址单元）</strong>：网络中的每个可通信实体（终端、打印机、应用进程）都有一个 NAU 地址。会话（Session）在两个 NAU 之间建立，数据传输在会话内进行。',
    'SNA  network 由<strong>主机（Host）、通信控制器与终端</strong>组成，采用集中式管理：主机上的 VTAM 负责会话建立与网络控制。虽然 SNA 已被 TCP/IP 大规模取代，但全球仍有大量金融、保险核心系统运行在 IBM 大型机上，通过 SNA 或其现代化封装（如 Enterprise Extender）通信。'
  ], ['SNA 与 OSI 的关系', 'SNA 的分层（物理层、数据链路层、网络层、传输层、会话层、表示层、应用层）与 OSI 高度对应，但细节不同。SNA 是具体实现，OSI 是后来的通用参考模型，两者互相借鉴。']],
  fmt: {
    title: 'SNA 基本链路单元（BIU）', en: 'Basic Information Unit',
    intro: ['SNA 的基本传输单元 BIU 由<strong>传输头（TH）与请求/响应头（RH）</strong>加上用户数据组成。TH 负责路由与序列控制，RH 负责会话与请求类型标识。'],
    diagramTitle: 'SNA BIU · TRANSMISSION HEADER', diagramSub: 'TH + RH + 用户数据 · 分层寻址 · 视觉跨度',
    rows: [
      [['fid','FID','4 bit',2,0],['thlen','TH Length','1 B',3,0],['seq','Sequence','2 B',4,1],['dafs','DAF/SAF','变长',4,2]],
      [['rhtype','RH Type','1 B',3,3],['rhfmt','RH Format','1 B',3,3],['data','User Data','变长',6,4]]
    ],
    legend: [[0,'传输头标识'],[1,'序列控制'],[2,'目标/源地址'],[3,'请求头'],[4,'用户数据']]
  },
  fields: [
    ['fid','FID','格式标识','4 bit','传输头标识',0,'Transmission Header 的格式类型（FID0–FID4），决定 TH 的具体布局与寻址方式。不同网络拓扑使用不同 FID 类型。','FID0–FID4','决定 TH 结构'],
    ['thlen','TH Length','传输头长度','1 字节','传输头标识',0,'传输头的字节数，用于接收方确定 RH 的起始位置。长度随 FID 类型与地址字段长度变化。','TH 的字节数','用于定位 RH'],
    ['seq','Sequence Number','序列号','2 字节','序列控制',1,'数据包的序号，用于会话内的排序、确认与流量控制，功能类似 TCP 的序列号。','会话内序号','排序与流控'],
    ['dafs','DAF / SAF','目的/源地址字段','变长','目标/源地址',2,'目标与源 NAU 地址，网络节点据此路由 BIU 到正确的 NAU。地址长度与格式由 FID 类型决定。','NAU 地址','用于网络路由'],
    ['rhtype','RH Type','请求头类型','1 字节','请求头',3,'标识这是请求（Request）还是响应（Response），以及是否期望响应、是否为异常响应等控制信息。','请求/响应','控制会话交互'],
    ['rhfmt','RH Format','请求头格式','1 字节','请求头',3,'指明 RH 的格式类型（FMH），决定后续字段的含义，如是否包含功能管理头（Function Management Header）。','决定 RH 布局','影响 FMH 解析'],
    ['data','User Data','用户数据','变长','用户数据',4,'上层应用的数据。对于 LU 6.2 会话，这里承载 APPC 的动词与参数；对于终端会话，则是 3270 数据流。','APPC 或 3270 数据','承载应用信息']
  ],
  secs: [
    { id: 'nau', num: '03', title: 'NAU 与会话模型', en: 'NAU & Sessions', intro: ['SNA 用 NAU 与会话构建整个网络的通信模型，所有通信都发生在两个 NAU 之间的会话中。'], table: { head: ['概念', '英文', '说明'], rows: [
      ['网络可寻址单元','NAU','网络中可通信的实体：LU（逻辑单元）、PU（物理单元）、SSCP（系统服务控制点）'],
      ['逻辑单元','LU','应用与终端之间的接口，LU 6.2 支持程序间通信'],
      ['物理单元','PU','节点的管理实体，负责链路与资源配置'],
      ['会话','Session','两个 NAU 之间的逻辑连接，数据传输的前提'],
      ['VTAM','VTAM','主机上的 SNA 核心软件，管理会话与网络资源']
    ] } },
    { id: 'lu62', num: '04', title: 'LU 6.2 与 APPC', en: 'LU 6.2 & APPC', intro: [
      'LU 6.2 是 SNA 中最重要的逻辑单元类型，支持<strong>程序到程序的对等通信</strong>（APPC，Advanced Program-to-Program Communication）。它不同于早期的主机—终端模式，允许两个应用程序直接对话。',
      'APPC 用「动词」（Verb）定义操作，如 ALLOCATE（分配会话）、SEND（发送数据）、RECEIVE（接收）、CONFIRM（确认）、DEALLOCATE（释放）。它支持事务 semantics 与同步点控制，是 DB2、CICS 等 IBM 产品互操作的基础。'
    ], callout: ['APPC 的现代回声', 'APPC 的对等通信与事务模型可视为现代 RPC 与消息队列的早期形态。理解它有助于把握 IBM 大型机应用集成的历史脉络。'] },
    { id: 'modern', num: '05', title: '现代化与遗留', en: 'Modernization', intro: [
      '随着 TCP/IP 普及，SNA 网络逐步迁移。<strong>Enterprise Extender（EE）</strong>把 SNA 的 LU 6.2 流量封装在 UDP/IP 中（RFC 1390/2353），让 SNA 会话穿越 IP 网络，成为大型机网络现代化的主流方案。',
      'DLSw（Data Link Switching）则通过 TCP 隧道桥接远端 SNA 与 NetBIOS 流量。这些技术让遗留大型机系统在现代 IP 网络中继续运行，保护了巨额的投资。'
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议都是 SNA 生态的组成部分，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['SDLC','同步数据链路控制','SNA 的数据链路层协议，HDLC 的前身，提供面向比特的可靠帧传输。','IBM SDLC'],
    ['Token Ring','令牌环','IBM 主导的局域网技术，SNA 网络常见的链路层承载。','IEEE 802.5'],
    ['VTAM','虚拟远程通信访问方法','主机上的 SNA 核心软件，管理会话、NAU 与网络资源。','IBM VTAM'],
    ['SNA Routing','SNA 路由','SNA 网络中的路径选择与拓扑更新机制。','IBM SNA'],
    ['APPC','高级程序间通信','基于 LU 6.2 的对等程序通信接口，用动词定义会话操作。','IBM APPC'],
    ['LU 6.2','逻辑单元类型 6.2','支持程序间通信的 LU 类型，APPC 的底层会话基础。','IBM LU 6.2'],
    ['APPN','高级对等网络','SNA 的对等网络扩展，支持动态路由与分布式会话管理。','IBM APPN'],
    ['HPR','高性能路由','APPN 的增强路由协议，提供快速会话建立与自适应路由。','IBM HPR'],
    ['AnyNet','任意网络','IBM 的 SNA/IP 互通方案，让 SNA 应用运行在 TCP/IP 网络上。','IBM AnyNet'],
    ['DLSw','数据链路交换','通过 TCP 隧道桥接远端 SNA/NetBIOS 流量，实现跨 IP 网络的链路层互联。','RFC 1795'],
    ['Enterprise Extender','企业扩展器','把 LU 6.2 流量封装在 UDP/IP 中，让 SNA 穿越现代 IP 网络。','RFC 2353']
  ] },
  relatedNum: '07',
  related: [['IBM MQ','IBM MQ · 消息中间件',0],['DRDA','DRDA · 数据库访问',1],['TN3270','TN3270 · 终端仿真',2],['CICS','CICS · 事务处理',3],['SDLC','SDLC · 链路层',4],['Token Ring','Token Ring · 局域网',5]],
  ref: 'IBM SNA Reference · LU 6.2 · RFC 2353 (Enterprise Extender)'
},
/* ============ 8. IBM MQ ============ */
{
  file: 'ibmmq.html', abbr: 'IBM MQ', titleCn: 'IBM 消息队列中间件', eyebrow: 'IBM MQ: Message Queue Middleware',
  crumb: 'IBM / MAINFRAME / LAYER 7 / IBM MQ',
  tagline: '企业级消息中间件的标杆。IBM MQ 用队列实现异步、可靠的消息传递，是金融与大型机系统间集成的关键基础设施。',
  facts: [['协议族', 'IBM'], ['OSI 层次', '第 7 层 · 应用'], ['标准', 'IBM MQ（原 MQSeries）'], ['默认端口', '1414 / TCP'], ['核心抽象', '队列 · 通道 · 队列管理器'], ['投递语义', '恰好一次（持久化）']],
  over: [[
    'IBM MQ（原 MQSeries）是 IBM 的<strong>企业级消息中间件</strong>。它让应用通过队列异步通信：发送方把消息放入队列即可返回，接收方按自己的节奏取走消息，双方无需同时在线，也无需知道对方的位置。',
    'IBM MQ 的核心抽象是<strong>队列管理器、队列与通道</strong>。队列管理器是消息服务实例；队列是消息的存储容器（本地队列、远程队列、别名队列）；通道（Channel）定义队列管理器之间的消息传输路径，使用 TCP  Socket 通信。',
    'IBM MQ 以<strong>可靠性</strong>著称：持久化消息写入磁盘日志，配合消息确认与死信队列，保证「恰好一次」投递。它被广泛用于银行、保险等要求高可靠集成的场景，是大型机与开放系统之间的桥梁。'
  ], ['MQ 与 JMS 的关系', 'JMS 是 Java 的消息 API 规范，IBM MQ 提供 JMS 实现。MQ 本身是具体的消息中间件产品，而 JMS 是应用编程接口——就像 JDBC 与数据库的关系。']],
  fmt: {
    title: 'MQ 消息描述符（MQMD）', en: 'MQ Message Descriptor',
    intro: ['IBM MQ 的每条消息都有一个 <strong>MQMD（Message Descriptor）</strong>，携带消息类型、优先级、持久化、消息 ID、关联 ID 等控制信息。下图展示核心字段的逻辑结构。'],
    diagramTitle: 'MQMD · IBM MQ MESSAGE DESCRIPTOR', diagramSub: '消息属性 · 投递控制 · 关联标识 · 视觉跨度',
    rows: [
      [['strucid','StrucId','4 B',3,0],['version','Version','4 B',3,0],['msgtype','MsgType','4 B',3,1],['expiry','Expiry','4 B',3,1]],
      [['encoding','Encoding','4 B',3,2],['format','Format','8 B',3,2],['priority','Priority','4 B',3,3],['persist','Persistence','4 B',3,3]],
      [['msgid','MsgId','24 B',5,4],['correlid','CorrelId','24 B',5,4]]
    ],
    legend: [[0,'结构标识'],[1,'消息类型'],[2,'数据格式'],[3,'投递控制'],[4,'关联标识']]
  },
  fields: [
    ['strucid','StrucId','结构标识','4 字节','结构标识',0,'固定为 "MQMD"，用于识别这是一个消息描述符结构。MQ 的各类结构（MQMD、MQOD、MQGMO 等）都有类似的四字符 StrucId。','固定值 MQMD','标识结构类型'],
    ['version','Version','版本号','4 字节','结构标识',0,'MQMD 结构的版本号，决定包含哪些字段。新版本增加字段但保持向后兼容。','决定字段集合','向后兼容'],
    ['msgtype','MsgType','消息类型','4 字节','消息类型',1,'区分普通消息（MQMT_REQUEST / MQMT_DATAGRAM）与报告消息（如 MQMT_REPLY、过期报告、异常报告）。','请求/数据报/报告','影响投递行为'],
    ['expiry','Expiry','有效期','4 字节','消息类型',1,'消息的生存时间（十分之一秒），-1 表示永不过期。超时的消息被丢弃或生成报告消息。','-1 = 永不过期','防止陈旧消息'],
    ['encoding','Encoding','数据编码','4 字节','数据格式',2,'消息体中数值数据的编码方式（字节序与格式），如 MQENC_NATIVE。接收方据此正确解析二进制数据。','字节序与表示','用于跨平台解析'],
    ['format','Format','消息格式名','8 字节','数据格式',2,'消息体的格式标识，如 MQFMT_STRING（字符串）、MQFMT_SMF（系统管理）或用户自定义格式。接收方据此选择解析器。','如 MQFMT_STRING','决定载荷解析'],
    ['priority','Priority','优先级','4 字节','投递控制',3,'0–9 的优先级，队列按优先级投递消息（高优先级先出队）。默认优先级继承自队列定义。','0–9','影响出队顺序'],
    ['persist','Persistence','持久化','4 字节','投递控制',3,'MQPER_PERSISTENT 表示消息写入磁盘日志，队列管理器重启后不丢失；MQPER_NOT_PERSISTENT 则仅存内存，性能高但可能丢失。','持久化 = 可靠','可靠性 vs 性能'],
    ['msgid','MsgId','消息标识','24 字节','关联标识',4,'MQ 自动生成的全局唯一消息 ID。应用可用它查询或追踪特定消息，是消息生命周期的唯一凭据。','24 字节唯一标识','用于追踪消息'],
    ['correlid','CorrelId','关联标识','24 字节','关联标识',4,'用于把请求与响应消息关联起来。响应方通常把请求的 MsgId 填入响应的 CorrelId，实现异步请求—响应的配对。','配对请求与响应','异步关联机制']
  ],
  secs: [
    { id: 'model', num: '03', title: '队列与通道模型', en: 'Queues & Channels', intro: ['IBM MQ 用队列存储消息、用通道传输消息，两者配合构成完整的异步通信基础设施。'], table: { head: ['概念', '说明', '用途'], rows: [
      ['本地队列','实际存储消息的队列','应用放入/取出消息'],
      ['远程队列','指向其它队列管理器的队列定义','应用无需知道目标位置'],
      ['别名队列','指向另一个队列的逻辑名称','解耦应用与物理队列'],
      ['传输队列','暂存待发送到远端的消息','通道发送前的缓冲'],
      ['消息通道','队列管理器间的单向 TCP 连接','实际传输消息'],
      ['死信队列','存放无法投递的消息','异常诊断与恢复']
    ] } },
    { id: 'reliability', num: '04', title: '可靠性机制', en: 'Reliability', intro: [
      'IBM MQ 的可靠性建立在<strong>持久化、日志与确认</strong>之上：持久化消息写入恢复日志，通道使用消息序号与确认保证不丢不重，配合死信队列处理异常。',
      '在事务中，消息的放入与取出可纳入 <strong>XA 分布式事务</strong>，与数据库操作一起提交或回滚，实现跨资源的强一致性。'
    ], callout: ['恰好一次投递', 'MQ 通过消息序号、确认与去重机制，在通道层面保证消息不丢失、不重复。这是它在金融核心系统中被广泛信任的关键原因。'] },
    { id: 'client', num: '05', title: '客户端与通道', en: 'Client & Channels', intro: [
      'MQ 客户端通过 <strong>MQCONN</strong> 通道连接到队列管理器，服务端监听 TCP 1414。通道定义（CHL）指定连接认证、SSL/TLS 配置与消息压缩等参数。',
      'MQ 支持多种认证机制（CHLAUTH、TLS 证书、LDAP），并提供 MQI（Message Queue Interface）API 供 C、Java、.NET 等语言调用。'
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['IBM MQ 是 IBM 中间件生态的核心，与下列协议在集成场景中协同工作。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['AMQP','高级消息队列协议','开放的消息中间件标准协议，IBM MQ 也支持 AMQP 接口，实现与现代应用的互通。','OASIS AMQP']
  ] },
  relatedNum: '07',
  related: [['SNA','SNA · 大型机网络',0],['DRDA','DRDA · 数据库访问',1],['CICS','CICS · 事务处理',2],['AMQP','AMQP · 开放消息协议',3],['TCP','TCP · 通道承载',4],['TLS','TLS · 通道加密',5]],
  ref: 'IBM MQ Documentation · MQI · MQSC'
},
/* ============ 9. DRDA ============ */
{
  file: 'drda.html', abbr: 'DRDA', titleCn: '分布式关系数据库架构', eyebrow: 'DRDA: Distributed Relational Database Architecture',
  crumb: 'IBM / MAINFRAME / LAYER 7 / DRDA',
  tagline: 'IBM DB2 的「SQL 语言」。DRDA 定义了客户端与远程 DB2 之间如何建立会话、绑定 SQL 语句与获取结果集，是大型机数据库访问的核心协议。',
  facts: [['协议族', 'IBM'], ['OSI 层次', '第 7 层 · 应用'], ['标准', 'IBM DRDA · DDM'], ['默认端口', '50000 / TCP（DB2 LUW）'], ['数据格式', 'DDM（分布式数据管理）'], ['典型应用', 'DB2 · z/OS 大型机']],
  over: [[
    'DRDA 是 IBM 制定的<strong>分布式数据库访问协议</strong>，让客户端访问远程 DB2 数据库就像访问本地一样。它定义了从连接建立、SQL 语句准备与执行，到结果集返回与事务管理的完整流程。',
    'DRDA 基于 <strong>DDM（Distributed Data Management）</strong>架构，用一种分层的命令—响应模型：客户端发送 DDM 命令（如 ACCSEC、BIND、EXCSQLSTT），服务器返回对应的响应与数据。SQL 语句与参数用 DRDA 的数据类型编码。',
    'DRDA 支持<strong>两阶段提交（2PC）</strong>，可协调跨多个 DB2 实例的分布式事务。它是 IBM 大型机数据库生态的关键，与 Microsoft 的 TDS（SQL Server）形成对应。'
  ], ['DRDA 与 TDS 的对应', 'DRDA 之于 DB2，正如 TDS 之于 SQL Server：都是数据库客户端—服务器协议，都处理连接、SQL 执行与结果返回。但 DRDA 基于 DDM 架构，编码方式不同。']],
  fmt: {
    title: 'DDM 命令结构', en: 'DDM Command Structure',
    intro: ['DRDA 的报文基于 <strong>DDM（Distributed Data Management）</strong>命令格式：每个命令由长度、魔术字节、格式类型、命令码与参数组成，参数本身也是嵌套的 DDM 结构。'],
    diagramTitle: 'DDM COMMAND · DRDA', diagramSub: '长度 · 命令码 · 嵌套参数 · 视觉跨度',
    rows: [
      [['len','Length','4 B',4,0],['magic','Magic','1 B',2,0],['fmt','Format','1 B',2,0],['cmd','Command','6 B',5,1]],
      [['rdbnam','RDBNAM','变长',4,2],['sqlstt','SQLSTT','变长',4,2],['parms','Parameters','变长',6,3]]
    ],
    legend: [[0,'DDM 头'],[1,'命令码'],[2,'关键参数'],[3,'嵌套参数']]
  },
  fields: [
    ['len','Length','长度','4 字节','DDM 头',0,'整个 DDM 命令的长度（含自身）。DDM 用长度前缀分帧，接收方据此从 TCP 流中切出完整命令。','含头的命令长度','用于 TCP 分帧'],
    ['magic','Magic','魔术字节','1 字节','DDM 头',0,'固定为 0x0A（D0 的编码），标识这是一个 DDM 数据流。接收方据此识别 DRDA 协议。','固定值 0x0A','标识 DDM 流'],
    ['fmt','Format','格式类型','1 字节','DDM 头',0,'指明命令的格式类别（如 DDM 命令、SQL 子命令等），决定后续命令码的解释方式。','决定命令解析','影响命令码含义'],
    ['cmd','Command','命令码','6 字节','命令码',1,'DDM 命令的唯一标识，如 0x200A（ACCSEC 安全协商）、0x2408（BIND）、0x240D（EXCSQLSTT 执行 SQL）。','如 EXCSQLSTT','决定操作类型'],
    ['rdbnam','RDBNAM','关系数据库名','变长','关键参数',2,'目标数据库的名称（Relational Database Name），用于标识要访问的 DB2 实例，特别是跨系统访问时。','目标 DB2 实例','用于数据库定位'],
    ['sqlstt','SQLSTT','SQL 语句','变长','关键参数',2,'要执行的 SQL 语句文本（或预处理后的语句），在 EXCSQLSTT 等命令中携带。支持参数化查询。','SQL 文本','执行的核心内容'],
    ['parms','Parameters','参数','变长','嵌套参数',3,'命令的参数集合，每个参数本身是嵌套的 DDM 结构（带长度与类型）。这种递归结构让 DDM 高度可扩展。','嵌套的 DDM 结构','递归可扩展']
  ],
  secs: [
    { id: 'flow', num: '03', title: 'DRDA 会话流程', en: 'Session Flow', intro: ['一次 DRDA 数据库访问经过安全协商、会话建立、SQL 绑定与执行、结果返回几个阶段。'], table: { head: ['阶段', 'DDM 命令', '作用'], rows: [
      ['1 · 安全协商','ACCSEC / ACCSEC RM','客户端与服务器协商认证方式与加密级别'],
      ['2 · 建立会话','BIND','建立 RDB 会话，交换产品与能力信息'],
      ['3 · 准备 SQL','PREPARE / BIND','准备 SQL 语句，生成访问计划'],
      ['4 · 执行','EXCSQLSTT / EXCSQLIMM','执行语句（带参数或不带）'],
      ['5 · 取结果','FETCH / QRYDSC','获取结果集描述与行数据'],
      ['6 · 提交','RDBCMM / RDBRLLBCK','提交或回滚事务']
    ] } },
    { id: 'twophase', num: '04', title: '分布式事务与两阶段提交', en: 'Distributed Transaction', intro: [
      'DRDA 支持跨多个 DB2 实例的<strong>分布式事务</strong>：一个事务可以更新多个数据库，通过两阶段提交（2PC）保证所有节点要么全部提交、要么全部回滚。',
      '协调者（通常是客户端所在的应用服务器）先向所有参与者发送 PREPARE，收集投票；全部同意后再发送 COMMIT。这个过程由 DRDA 的同步点管理器（Sync Point Manager）协调。'
    ], callout: ['2PC 的经典问题', '两阶段提交在网络分区时可能阻塞：如果协调者在发出 COMMIT 前崩溃，参与者处于「不确定」状态。XA 与三阶段提交等机制试图缓解这些问题。'] },
    { id: 'compare', num: '05', title: '与其它数据库协议对比', en: 'Comparison', intro: ['DRDA 是数据库协议家族中的 IBM 代表，与其它协议各有生态。'], table: { head: ['协议', '数据库', '特点'], rows: [
      ['DRDA','IBM DB2','基于 DDM，支持 2PC，大型机核心'],
      ['TDS','Microsoft SQL Server','令牌流编码，TDS 8.0 强制 TLS'],
      ['PostgreSQL 协议','PostgreSQL','简洁的消息格式，开源生态'],
      ['MySQL 协议','MySQL','紧凑的二进制协议']
    ] } }
  ],
  related: [['TDS','TDS · SQL Server 对应',0],['SNA','SNA · 大型机网络',1],['IBM MQ','IBM MQ · 消息中间件',2],['CICS','CICS · 事务处理',3],['TCP','TCP · 承载传输',4],['TLS','TLS · 加密通道',5]],
  ref: 'IBM DRDA · DDM Architecture · DB2 Protocol'
},
/* ============ 10. TN3270 ============ */
{
  file: 'tn3270.html', abbr: 'TN3270', titleCn: '3270 终端仿真协议', eyebrow: 'TN3270: Telnet 3270 Emulation',
  crumb: 'IBM / MAINFRAME / LAYER 7 / TN3270',
  tagline: '用 Telnet 把大型机的 3270 终端「搬」到现代网络。TN3270 在 Telnet 会话中传输 3270 数据流，让 PC 仿真传统终端访问主机应用。',
  facts: [['协议族', 'IBM'], ['OSI 层次', '第 7 层 · 应用'], ['标准', 'RFC 1576 / TN3270E'], ['默认端口', '23 / TCP（TLS 用 992）'], ['终端类型','IBM 3270 系列'], ['数据模型','屏幕缓冲 + 字段属性']],
  over: [[
    'TN3270 是<strong>在 Telnet 连接上仿真 IBM 3270 终端</strong>的协议。3270 是 IBM 大型机的经典「哑终端」，采用<strong>整屏传输</strong>模式：主机发送完整屏幕（含字段属性与数据），用户在本地编辑后把整个屏幕发回。',
    '标准 Telnet 面向字符终端（如 VT100），而 3270 面向屏幕缓冲。TN3270 通过 Telnet 选项协商把连接声明为 3270 终端类型，使主机发送 3270 数据流而非普通字符流。',
    '<strong>TN3270E</strong>（增强版）增加了多会话、打印机支持、设备类型协商与 SNA 服务（如 LU 名称）透传，成为访问 z/OS 主机（如 TSO、ISPF、CICS 屏幕）的标准方式。'
  ], ['3270 与 VT100 的根本区别', 'VT100 是字符流终端，主机逐字符输出、用户逐字符输入；3270 是块模式终端，主机发送整个屏幕格式，用户在字段内编辑后整块提交。这种差异让 TN3270 需要专门的选项协商。']],
  fmt: {
    title: '3270 数据流结构', en: '3270 Data Stream',
    intro: ['3270 数据流由<strong>写控制字符（WCC）与订单（Order）</strong>序列组成。WCC 控制打印机与键盘状态，订单（如 SBA 设置缓冲地址、SF 设置字段属性、DATA 写数据）描述屏幕内容。'],
    diagramTitle: '3270 DATA STREAM · TN3270E', diagramSub: 'WCC + 订单序列 · 屏幕缓冲更新 · 视觉跨度',
    rows: [
      [['w','W','WCC 标志','1 B',3,0],['r','R','复位','1 B',2,0],['c','C','起始地址','1 B',2,0],['cmd','Order','订单码','1 B',3,1]],
      [['sba','SBA 地址','2 B',4,2],['sf','SF 字段属性','1 B',3,3],['data','数据字符','变长',6,4]]
    ],
    legend: [[0,'写控制字符'],[1,'订单类型'],[2,'缓冲地址'],[3,'字段属性'],[4,'显示数据']]
  },
  fields: [
    ['w','WCC','写控制字符','1 字节','写控制字符',0,'Write Control Character 的高位标志：是否复位（R）、起始打印（C）、声音报警、键盘恢复等。它控制这次写操作的整体行为。','复位/报警/键盘','控制写入行为'],
    ['r','Reset','复位标志','1 bit','写控制字符',0,'指示是否复位设备状态（清除警告、恢复键盘）。在主机重新同步终端时使用。','复位设备','恢复终端状态'],
    ['c','Start Print','打印控制','1 bit','写控制字符',0,'控制打印操作（对 3280 打印机），指示是否开始打印或取消打印。普通显示终端中不使用。','打印控制','用于打印终端'],
    ['cmd','Order Code','订单码','1 字节','订单类型',1,'3270 订单类型：0x11=SBA（设置缓冲地址），0x1D=SF（设置字段属性），0x12=SA（设置属性），0x13=MF（修改字段），0x00=DATA（后续为数据字符）。','SBA/SF/MF/DATA','决定后续结构'],
    ['sba','Buffer Address','缓冲地址','2 字节','缓冲地址',2,'设置缓冲地址（Set Buffer Address）的目标位置，用 12 位编码指向屏幕缓冲区的一个位置（行×列）。','12 位屏幕位置','定位写入位置'],
    ['sf','Field Attribute','字段属性','1 字节','字段属性',3,'定义字段的属性：保护/非保护、可否输入、是否高亮、下划线、颜色（扩展属性）等。受保护字段不可编辑，非保护字段供用户输入。','保护/输入/高亮','定义字段行为'],
    ['data','Data Characters','数据字符','变长','显示数据',4,'实际显示的字符（EBCDIC 编码）或用户输入的数据。TN3270E 支持字符集转换，在 ASCII 网络中传输时做映射。','EBCDIC 字符','承载屏幕内容']
  ],
  secs: [
    { id: 'modes', num: '03', title: '3270 的工作模式', en: 'Terminal Modes', intro: ['3270 终端支持多种工作模式，理解它们有助于分析 TN3270 会话行为。'], table: { head: ['模式', '说明', '用途'], rows: [
      ['格式化模式（Formatted）','屏幕被划分为带属性的字段，用户只能在非保护字段输入','主机应用（ISPF、CICS 屏幕）'],
      ['非格式化模式（Unformatted）','整屏作为自由文本缓冲区','全屏编辑（如 TSO 编辑器）'],
      ['块模式（Block）','一次传输整个数据块','TN3270 的标准模式'],
      ['字符模式（Character）','逐字符传输，兼容老式终端','早期 3270 控制器']
    ] } },
    { id: 'tn3270e', num: '04', title: 'TN3270E 增强', en: 'TN3270E Enhancements', intro: [
      'TN3270E（RFC 1576）在原 TN3270 基础上增加了多项能力：',
      '<strong>设备类型协商</strong>（3270-2/3/4/5、3280 打印机）、<strong>多会话</strong>（一条 TCP 连接承载多个 LU 会话）、<strong>LU 名称传递</strong>（指定要访问的 SNA 逻辑单元）与 <strong>SNA 服务透传</strong>。'
    ], callout: ['端口 992 的含义', 'TN3270 传统使用 Telnet 端口 23；TN3270E over TLS（TN3270E with SSL）通常使用端口 992。访问 z/OS 主机时若要求加密连接，应使用 992。'] },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['TN3270 把 3270 数据流承载在 Telnet/TCP 之上，是典型的「旧终端 + 新网络」桥接协议。'], stack: [
      { label: 'L7 · 应用', names: '主机应用：TSO/ISPF · CICS · IMS（屏幕界面）' },
      { label: '3270', names: '屏幕缓冲 · 字段属性 · EBCDIC 数据 ← 当前层' },
      { label: 'TN3270E', names: '设备协商 · 多会话 · LU 名称透传' },
      { label: 'Telnet', names: '选项协商（DO/DONT/WILL/WONT）' },
      { label: 'L4 · 传输', names: 'TCP 23（明文）/ TCP 992（TLS）' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议与 TN3270 同属 IBM 大型机终端与打印生态，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['TN5250','5250 终端仿真','访问 IBM AS/400（iSeries）的终端仿真协议，与 TN3270 类似但面向 5250 终端。','RFC 2877']
  ] },
  relatedNum: '07',
  related: [['Telnet','Telnet · 承载协议',0],['TN5250','TN5250 · 同族终端',1],['SNA','SNA · 大型机网络',2],['CICS','CICS · 主机应用',3],['TLS','TLS · 加密通道',4],['TCP','TCP · 承载传输',5]],
  ref: 'RFC 1576 (TN3270E) · RFC 1041 · IBM 3270 Data Stream'
},
/* ============ 11. CICS ============ */
{
  file: 'cics.html', abbr: 'CICS', titleCn: '客户信息控制系统', eyebrow: 'CICS: Customer Information Control System',
  crumb: 'IBM / MAINFRAME / LAYER 7 / CICS',
  tagline: '大型机上的事务处理引擎。CICS 管理高并发的联机事务，支撑银行、保险的核心业务系统，是全球最关键软件基础设施之一。',
  facts: [['协议族', 'IBM'], ['OSI 层次', '第 7 层 · 应用'], ['标准', 'IBM CICS'], ['运行平台', 'z/OS 大型机'], ['核心能力', '联机事务处理（OLTP）'], ['外部接口', 'ECI · EXCI · CICS TG']],
  over: [[
    'CICS 是 IBM 的<strong>联机事务处理（OLTP）系统</strong>，运行在 z/OS 大型机上。它为应用提供事务管理、资源管理、并发控制与恢复能力，让成千上万的用户同时可靠地执行业务交易。',
    'CICS 的核心是<strong>事务（Transaction）</strong>：一个事务是一组不可分割的操作，要么全部成功提交，要么全部回滚。CICS 通过同步点（Syncpoint）与两阶段提交保证事务的 ACID 特性。',
    'CICS 应用传统上用 3270 终端交互（通过 TN3270），现代则通过 <strong>ECI/EXCI、Web 服务、MQ 或 CICS TG</strong> 与外部系统集成。全球大量银行的核心账务系统仍运行在 CICS 上，每天处理数十亿笔交易。'
  ], ['CICS 为什么如此可靠', 'CICS 诞生于 1968 年，历经数十年打磨，在事务一致性、故障恢复与高并发处理上极为成熟。它支撑着全球金融基础设施，可靠性是其不可替代的核心价值。']],
  fmt: {
    title: 'ECI 外部调用接口结构', en: 'External Call Interface',
    intro: ['外部系统通过 <strong>ECI（External Call Interface）</strong>调用 CICS 程序。ECI 控制块描述要调用的程序名、COMMAREA（数据区）与超时等参数，由 CICS Transaction Gateway 转发到主机。'],
    diagramTitle: 'CICS ECI REQUEST · EXTERNAL CALL INTERFACE', diagramSub: '程序名 · 数据区 · 事务控制 · 视觉跨度',
    rows: [
      [['ver','EciVersion','1 B',2,0],['cmd','EciCommand','1 B',2,0],['timeout','Timeout','4 B',3,1],['prog','Program Name','8 B',4,2]],
      [['comm','COMMAREA','变长',5,3],['tid','Transaction ID','4 B',3,4],['reply','Reply Data','变长',5,3]]
    ],
    legend: [[0,'接口标识'],[1,'超时控制'],[2,'目标程序'],[3,'数据区'],[4,'事务标识']]
  },
  fields: [
    ['ver','EciVersion','接口版本','1 字节','接口标识',0,'ECI 控制块的版本号，决定包含哪些字段与调用语义。不同 CICS TG 版本支持的 ECI 版本不同。','决定字段集合','版本兼容'],
    ['cmd','EciCommand','调用命令','1 字节','接口标识',0,'指明调用类型：ECI_CALL_PROGRAM（调用程序）、ECI_CALL_TRANSACTION（启动事务）等，决定后续字段的解释。','调用程序/事务','决定调用语义'],
    ['timeout','Timeout','超时时间','4 字节','超时控制',1,'等待 CICS 程序响应最长时间（毫秒）。超时后 CICS TG 返回错误，避免客户端无限等待。','毫秒为单位','防止无限等待'],
    ['prog','Program Name','程序名','8 字节','目标程序',2,'要调用的 CICS 程序名（8 字符）。ECI 通过这个名称定位并执行主机上的对应程序。','8 字符程序名','定位 CICS 程序'],
    ['comm','COMMAREA','通信区','变长','数据区',3,'调用方与 CICS 程序之间传递数据的缓冲区。请求时携带输入参数，返回时被程序写出的结果覆盖。','输入/输出数据区','双向数据传递'],
    ['tid','Transaction ID','事务标识','4 字节','事务标识',4,'为这次调用分配的 CICS 事务标识，用于事务跟踪、日志与恢复。CICS 用它关联相关操作。','用于事务追踪','关联日志与恢复'],
    ['reply','Reply Data','响应数据','变长','数据区',3,'CICS 程序返回的数据，通常写回 COMMAREA。包含业务结果、状态码与错误信息。','业务结果','返回调用方']
  ],
  secs: [
    { id: 'transaction', num: '03', title: '事务与同步点', en: 'Transactions & Syncpoints', intro: ['CICS 的事务模型是其可靠性的基石，通过同步点保证数据一致性。'], table: { head: ['概念', '说明'], rows: [
      ['事务（Transaction）','用户的一次业务操作，由 TRANSID 标识，是不可分割的工作单元'],
      ['任务（Task）','事务在 CICS 中的一次执行实例，拥有独立的执行环境'],
      ['同步点（Syncpoint）','事务的提交/回滚边界，EXEC CICS SYNCPOINT 触发'],
      ['两阶段提交','跨多个资源管理器（DB2、VSAM、MQ）时协调一致性'],
      ['UOW','Unit of Work，工作单元，与事务同义']
    ] }, callout: ['ACID 保证', 'CICS 事务具备原子性（全部提交或回滚）、一致性、隔离性与持久性。这是银行核心系统敢于把账务交给它的根本原因。'] },
    { id: 'integration', num: '04', title: '与外部系统集成', en: 'Integration', intro: [
      '现代系统通过多种方式访问 CICS：',
      '<strong>CICS Transaction Gateway（CTG）</strong>提供 ECI/EXCI 网关；Web 服务支持 SOAP/REST 直接调用 CICS 程序；IBM MQ 通过触发器启动 CICS 事务；z/OS Connect 把 CICS 程序暴露为 REST API。'
    ], table: { head: ['接口', '适用场景', '特点'], rows: [
      ['ECI / EXCI','传统客户端调用','高性能，需要 CTG 或同类网关'],
      ['CICS Web 服务','SOAP/REST 集成','标准化，跨平台友好'],
      ['IBM MQ 触发','异步消息驱动','解耦，削峰填谷'],
      ['z/OS Connect','现代化 REST API','把 CICS 资产开放给移动/云应用']
    ] } },
    { id: 'compare', num: '05', title: '与其它事务系统对比', en: 'Comparison', intro: ['CICS 是 OLTP 领域的先驱，与后来的事务系统有相似的模型。'], table: { head: ['系统', '平台', '特点'], rows: [
      ['CICS','IBM z/OS','高并发、强一致，金融核心系统'],
      ['IMS TM','IBM z/OS','层次数据库 + 事务管理，与 CICS 并列'],
      ['Tuxedo','Unix','分布式事务处理，电信/金融'],
      ['现代微服务','云原生','Saga/TCC 等柔性事务，最终一致']
    ] } }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下系统与 CICS 同属 IBM 大型机生态，在事务处理中扮演不同角色。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['IMS','信息管理系统','IBM 的层次数据库与事务管理系统，与 CICS 并列为大型机两大 OLTP 平台。','IBM IMS']
  ] },
  relatedNum: '07',
  related: [['SNA','SNA · 大型机网络',0],['IBM MQ','IBM MQ · 消息集成',1],['DRDA','DRDA · 数据库访问',2],['TN3270','TN3270 · 终端访问',3],['TLS','TLS · 通道加密',4],['TCP','TCP · 承载传输',5]],
  ref: 'IBM CICS Documentation · ECI · CICS TG'
}
];

let count = 0;
PAGES.forEach(P => {
  const json = JSON.stringify(build(P), null, 2);
  fs.writeFileSync(path.join(OUT, P.file.replace('.html', '.json')), json, 'utf8');
  console.log('生成', P.file.replace('.html', '.json'), '-', P.fields.length, '字段');
  count++;
});
console.log('第14批共生成', count, '个页面定义');
