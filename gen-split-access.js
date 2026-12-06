/* 接入与认证协议拆分：PPPoE / HDLC / TFTP / Syslog / DTLS / EAP
 * 这些协议各有独立报文格式，此前被合并为 PPP/FTP/SNMP/TLS/802.1X 的别名。
 */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'protocols', 'pages');
const C = ['#1f639e', '#25808e', '#74569c', '#a57322', '#2f7d5b', '#8396a9'];

const F = a => ({ key: a[0], name: a[1], zh: a[2], bits: a[3], group: a[4], color: C[a[5]], desc: a[6], points: [a[7], a[8]].filter(Boolean) });
const R = r => r.map(([key, name, bits, span, ci]) => ({ key, name, bits, span, color: C[ci] }));
const L = a => a.map(([ci, label]) => ({ color: C[ci], label }));
const REL = a => a.map(([abbr, label, ci]) => ({ abbr, label, color: C[ci] }));
const T = (head, rows) => ({ head, rows });

const PAGES = [
  {
    file: 'pppoe.html', abbr: 'PPPoE', titleCn: '以太网上的点对点协议',
    eyebrow: 'PPP over Ethernet · RFC 2516',
    crumb: 'TCP/IP / LAYER 2 / PPPoE',
    tagline: '把 PPP 会话封装进以太网帧，让宽带接入用户通过拨号完成认证并获取 IP 地址。',
    facts: [['协议族', 'TCP/IP · 宽带接入'], ['OSI 层次', '第 2 层'], ['标准', 'RFC 2516'], ['以太类型', '0x8863 发现 / 0x8864 会话'], ['承载', 'PPP 帧'], ['典型场景', 'DSL / FTTH 拨号']],
    overview: {
      paras: [
        'PPPoE 把点到点协议（PPP）跑在以太网之上，兼顾以太网的共享介质与 PPP 的认证、IP 分配能力。它分两个阶段：发现阶段（Discovery）确定对端 MAC 与会话 ID，会话阶段（Session）封装真正的 PPP 帧。',
        '发现阶段是广播—单播的四步握手：PADI（主动发现初始）、PADO（提供）、PADR（请求）、PADS（会话确认）。拿到会话 ID 后，双方进入会话阶段，用 LCP 协商链路、PAP/CHAP 认证、IPCP 分配地址，之后承载 IP 报文。'
      ],
      callout: { title: '为什么从 PPP 页拆出', text: 'PPP 定义的是点到点串行链路上的帧与 LCP/NCP 状态机；PPPoE 增加了独立的发现报文体系、以太类型与会话头，属于以太网接入层封装，两者报文结构与部署位置完全不同。' }
    },
    format: {
      title: 'PPPoE 发现 / 会话头', en: 'PPPoE Header',
      intro: ['发现报文与会话报文共用同一头部，由 Code 字段区分阶段；Version 固定为 1，Type 固定为 1。'],
      diagramTitle: 'PPPOE HEADER · VER / TYPE / CODE / SESSION-ID / LENGTH',
      diagramSub: '版本 · 类型 · 报文码 · 会话标识 · 载荷长度',
      maxBits: 32,
      legend: L([[0, '版本/类型'], [1, '报文码'], [2, '会话标识'], [3, '长度'], [4, '载荷'], [5, '预留']]),
      rows: [
        R([['ver', 'Ver', '4 bit', 4, 0], ['type', 'Type', '4 bit', 4, 0], ['code', 'Code', '8 bit', 8, 1], ['sid', 'Session ID', '16 bit', 16, 2]]),
        R([['length', 'Length', '16 bit', 16, 3], ['payload', 'Payload', '变长', 16, 4]])
      ]
    },
    fields: [
      F(['ver', 'Ver', '版本号', '4 bit', '头部', 0, 'PPPoE 协议版本，当前固定为 0x1。', '0x1', '固定值']),
      F(['type', 'Type', '类型', '4 bit', '头部', 0, '报文类型，当前固定为 0x1。', '0x1', '固定值']),
      F(['code', 'Code', '报文码', '8 bit', '头部', 1, '区分发现与会话阶段：0x09 PADI、0x07 PADO、0x19 PADR、0x65 PADS、0xA7 PADT；0x00 表示会话阶段的 PPP 数据。', '0x00 / 0x09 / 0x07', '决定报文阶段']),
      F(['sid', 'Session ID', '会话标识', '16 bit', '头部', 2, '发现阶段由接入服务器分配，唯一标识一条 PPPoE 会话；发现阶段未分配时为 0x0000。', '0x0000 或有效值', '会话唯一标识']),
      F(['length', 'Length', '载荷长度', '16 bit', '头部', 3, 'Payload 的字节数，不包含以太网头与 PPPoE 头本身。', '字节数', '不含头部']),
      F(['payload', 'Payload', '载荷', '变长', '载荷', 4, '发现阶段携带 Tag（如服务名、主机唯一标识）；会话阶段携带完整的 PPP 帧。', 'Tag 或 PPP 帧', '阶段不同内容不同'])
    ],
    sections: [
      { id: 'discovery', num: '03', title: '发现阶段四步握手', en: 'Discovery Stage', intro: '客户端通过广播找到接入服务器（BRAS），协商服务并拿到会话 ID。', table: T(['步骤', '报文', '以太类型 / 目的 MAC', '作用'], [['1', 'PADI (0x09)', '0x8863 / 广播', '客户端广播寻找可用 BRAS'], ['2', 'PADO (0x07)', '0x8863 / 单播', 'BRAS 回应可提供服务的 MAC'], ['3', 'PADR (0x19)', '0x8863 / 单播', '客户端选定 BRAS 请求会话'], ['4', 'PADS (0x65)', '0x8863 / 单播', 'BRAS 分配 Session ID，进入会话']]) },
      { id: 'session', num: '04', title: '会话阶段与 PPP 生命周期', en: 'Session Stage', intro: '拿到 Session ID 后，链路进入会话阶段，PPPoE 头之后封装标准 PPP 帧。', table: T(['阶段', '协议', '作用'], [['链路建立', 'LCP', '协商 MRU、认证协议、魔术字'], ['认证', 'PAP / CHAP', '用户名口令验证（多为 CHAP）'], ['网络层', 'IPCP', '分配 IP 地址、DNS'], ['数据传输', 'IP', '封装用户 IP 报文，MTU 通常 1492'], ['断开', 'PADT (0xA7)', '终止会话，释放资源']]) },
      { id: 'mtu', num: '05', title: 'MTU 与封装开销', en: 'MTU & Overhead', intro: '每一层封装都吃掉以太网的 1500 字节载荷，PPPoE 链路的可用 MTU 因此变小。', callout: { title: '为什么是 1492', text: '1500 字节以太网载荷减去 6 字节 PPPoE 头、2 字节 PPP 协议字段，剩 1492 字节给 IP。若不分片地发 1500 字节 IP 包会被丢弃，拨号网络常需把 TCP MSS 调到 1452。' }, table: T(['层', '开销', '剩余'], [['以太网载荷', '—', '1500 B'], ['PPPoE 头', '6 B', '1494 B'], ['PPP 协议字段', '2 B', '1492 B'], ['IP MTU', '—', '1492 B']]) },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Protocol Stack', intro: 'PPPoE 位于以太网与 PPP 之间，向上提供点到点链路。', stack: [{ label: 'L3', names: 'IP · IPv6' }, { label: 'L2 上层', names: 'PPP (LCP / IPCP / CHAP)' }, { label: 'L2 封装', names: 'PPPoE · 本页', focus: true }, { label: 'L2 下层', names: 'Ethernet · VLAN (802.1Q)' }, { label: 'L1', names: 'DSL / PON / 双绞线' }] }
    ],
    relatedNum: '07',
    related: REL([['PPP', 'PPP · 被封装的链路层', 0], ['Ethernet', 'Ethernet · 承载网络', 1], ['VLAN', 'VLAN · 运营商封装', 2], ['RADIUS', 'RADIUS · 后台认证', 3]]),
    reference: 'RFC 2516 · RFC 1661 · RFC 1994'
  },

  {
    file: 'hdlc.html', abbr: 'HDLC', titleCn: '高级数据链路控制',
    eyebrow: 'High-Level Data Link Control · ISO/IEC 13209',
    crumb: 'TCP/IP / LAYER 2 / HDLC',
    tagline: '同步串行链路上的经典成帧协议，用标志字节与位填充实现可靠的数据链路传输。',
    facts: [['协议族', 'TCP/IP · 数据链路'], ['OSI 层次', '第 2 层'], ['标准', 'ISO/IEC 13209'], ['成帧', '标志字节 0x7E + 位填充'], ['校验', 'FCS (CRC-16/32)'], ['衍生', 'PPP / LAPB / SDLC']],
    overview: {
      paras: [
        'HDLC 是 ISO 定义的同步数据链路层协议，用固定比特 pattern 01111110（0x7E）作帧边界，用“零比特插入”保证载荷中出现连续五个 1 时仍能透明传输。它在广域网串行链路上曾被广泛使用，也是许多现代协议的成帧基础。',
        '帧由地址、控制、信息与帧校验序列组成。控制字段区分三种帧：信息帧（I）承载数据并用 N(S)/N(R) 做编号与确认，监控帧（S）做流量与差错控制，无编号帧（U）做链路建立与断开。'
      ],
      callout: { title: '为什么从 PPP 页拆出', text: 'PPP 借用 HDLC 的成帧思想，但其帧结构、控制字段与状态机由 RFC 1661/1662 单独定义，且面向点到点链路；HDLC 是 ISO 的通用数据链路协议，有独立的地址/控制语义与帧类型体系，不应被当作 PPP 的附属名词。' }
    },
    format: {
      title: 'HDLC 帧结构', en: 'HDLC Frame',
      intro: '标准 HDLC 帧以标志字节开场与收尾，中间依次为地址、控制、信息与帧校验序列。',
      diagramTitle: 'HDLC FRAME · FLAG / ADDRESS / CONTROL / INFO / FCS',
      diagramSub: '标志 · 地址 · 控制 · 信息 · 帧校验',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '标志字节'], [1, '地址'], [2, '控制'], [3, '信息'], [4, '帧校验'], [5, '位置']]),
      rows: [
        R([['flag1', 'Flag', '8 bit', 8, 0], ['addr', 'Address', '8 bit', 8, 1], ['ctrl', 'Control', '8 bit', 8, 2], ['info', 'Information', '变长', 8, 3]]),
        R([['fcs', 'FCS', '16 bit', 16, 4], ['flag2', 'Flag', '8 bit', 8, 0]])
      ]
    },
    fields: [
      F(['flag1', 'Flag', '起始标志', '8 bit', '帧头', 0, '固定 01111110（0x7E），标识帧的开始；连续帧可共享一个标志字节。', '0x7E', '帧边界']),
      F(['addr', 'Address', '地址', '8 bit', '帧头', 1, '标识次站地址。点对点场景常为 0xFF（全站广播），多点链路中用于寻址。', '8 bit', '可为 0xFF']),
      F(['ctrl', 'Control', '控制', '8 bit', '帧头', 2, '按低两位区分帧类型：I 帧（数据+编号）、S 帧（监控）、U 帧（无编号控制）。', 'I / S / U', '决定帧类型']),
      F(['info', 'Information', '信息', '变长', '载荷', 3, '承载上层数据，仅 I 帧与部分 U 帧携带。经过位填充后对 0x7E 透明。', '变长', '位填充透明']),
      F(['fcs', 'FCS', '帧校验序列', '16 bit', '帧尾', 4, '对地址、控制与信息字段计算的 CRC（16 或 32 位），接收端校验失败即丢弃。', 'CRC-16 / 32', '差错检测']),
      F(['flag2', 'Flag', '结束标志', '8 bit', '帧尾', 0, '固定 0x7E，标识帧的结束。', '0x7E', '帧边界'])
    ],
    sections: [
      { id: 'stuffing', num: '03', title: '零比特填充', en: 'Bit Stuffing', intro: '为避免载荷中的 0x7E 被误当成帧边界，发送端在每出现连续五个 1 后插入一个 0。', table: T(['环节', '规则', '结果'], [['发送', '连续 5 个 1 后插入 1 个 0', '不会出现 01111110'], ['接收', '连续 5 个 1 后删除跟随的 0', '还原原始数据'], ['边界', '01111110 且不跟填充位', '识别为帧首尾']]) },
      { id: 'frames', num: '04', title: '三类控制帧', en: 'Frame Types', intro: '控制字段的最低两位决定帧类型，承载不同的链路层功能。', table: T(['类型', '最低两位', '用途'], [['I 信息帧', '0', '承载数据，N(S)/N(R) 编号与捎带确认'], ['S 监控帧', '01', 'RR/RNR/REJ/SREJ 做流量与差错控制'], ['U 无编号帧', '11', 'SABM/DISC/UA 等建立与释放链路']]) },
      { id: 'family', num: '05', title: 'HDLC 家族与衍生协议', en: 'HDLC Family', intro: '多家厂商在 HDLC 基础上做了子集或变体，构成了广域网链路层的主流协议。', table: T(['协议', '来源 / 标准', '特点'], [['LAPB', 'ITU-T X.25', 'X.25 的链路层，平衡模式'], ['LAPD', 'ITU-T I.441', 'ISDN D 信道链路层'], ['SDLC', 'IBM', 'HDLC 的商用前身，几乎相同'], ['PPP', 'IETF RFC 1662', '借用 HDLC 成帧，用于点到点']]) },
      { id: 'limit', num: '06', title: '地位与被替代', en: 'Legacy & Replacement', intro: 'HDLC 的可靠链路层能力在今天的 IP 网络中多被上移或简化。', callout: { title: '为什么逐渐淡出', text: '现代链路误码率低，可靠性由 TCP 等端到端协议负责，链路层只需成帧。PPP 保留了 HDLC 的成帧但简化掉了复杂的编号与监控机制；以太网则完全采用不同的 MAC 方式。HDLC 如今主要留在运营商与专用串行链路中。' } }
    ],
    relatedNum: '07',
    related: REL([['PPP', 'PPP · HDLC 成帧衍生', 0], ['SDLC', 'SDLC · IBM 前身', 1], ['Ethernet', 'Ethernet · 另一种链路层', 2], ['MPLS', 'MPLS · 广域网承载', 3]]),
    reference: 'ISO/IEC 13209 · RFC 1662 · ITU-T X.25'
  },

  {
    file: 'tftp.html', abbr: 'TFTP', titleCn: '简单文件传输协议',
    eyebrow: 'Trivial File Transfer Protocol · RFC 1350',
    crumb: 'TCP/IP / LAYER 7 / TFTP',
    tagline: 'UDP 上的极简文件传输协议，无认证、无目录浏览，常用于设备引导与固件烧写。',
    facts: [['协议族', 'TCP/IP · 文件传输'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 1350'], ['传输层', 'UDP 端口 69'], ['块大小', '512 字节'], ['认证', '无']],
    overview: {
      paras: [
        'TFTP 是为资源受限场景设计的最小化文件传输协议，基于 UDP 实现，协议本身只有五种报文。它没有认证与目录列表功能，靠简单的“请求—确认—数据—确认”流程传输文件。',
        '传输以 512 字节为一块：发送方发一个 DATA 块并等待 ACK，收到确认后再发下一块；不足 512 字节的块表示传输结束。这种停等机制简单可靠，但效率不高，适合小文件与局域网环境。'
      ],
      callout: { title: '为什么从 FTP 页拆出', text: 'FTP 使用 TCP 双通道（控制连接 + 数据连接），支持认证与丰富命令；TFTP 使用 UDP 单通道、五种报文、停等确认且无认证。除名称相似外，两者的报文格式与交互模型毫无共同之处。' }
    },
    format: {
      title: 'TFTP DATA 报文', en: 'TFTP DATA Packet',
      intro: '以最常用的 DATA 报文为例：前 2 字节是操作码，随后是块编号与文件数据块。不同操作码对应不同的后续字段。',
      diagramTitle: 'TFTP DATA · OPCODE / BLOCK / DATA',
      diagramSub: '操作码 · 块编号 · 数据块',
      maxBits: 32,
      legend: L([[0, '操作码'], [1, '块编号'], [2, '数据'], [3, '保留'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['opcode', 'Opcode', '16 bit', 16, 0], ['block', 'Block #', '16 bit', 16, 1]]),
        R([['data', 'Data', '变长 (≤512 B)', 32, 2]])
      ]
    },
    fields: [
      F(['opcode', 'Opcode', '操作码', '16 bit', '报文头', 0, '报文类型：1 RRQ、2 WRQ、3 DATA、4 ACK、5 ERROR。', '1–5', '决定报文类型']),
      F(['block', 'Block #', '块编号', '16 bit', '报文头', 1, 'DATA 与 ACK 报文中的块序号，从 1 开始逐一递增，用于停等确认与丢失重传。', '1 起递增', '停等确认']),
      F(['data', 'Data', '数据块', '变长', '载荷', 2, '文件数据，最多 512 字节；少于 512 字节表示文件传输结束。', '≤512 B', '短块即结束'])
    ],
    sections: [
      { id: 'types', num: '03', title: '五种报文类型', en: 'Packet Types', intro: 'TFTP 的全部协议交互由五种操作码定义。', table: T(['Opcode', '报文', '格式', '用途'], [['1', 'RRQ', '文件名 + 模式', '请求读取文件'], ['2', 'WRQ', '文件名 + 模式', '请求写入文件'], ['3', 'DATA', '块号 + 数据', '传输一个数据块'], ['4', 'ACK', '块号', '确认收到的数据块'], ['5', 'ERROR', '错误码 + 消息', '报告传输错误']]) },
      { id: 'flow', num: '04', title: '传输流程', en: 'Transfer Flow', intro: '读与写都遵循“块—确认”的停等节奏，只是发起方不同。', table: T(['场景', '客户端', '服务器'], [['读文件', '发 RRQ', '回 DATA #1'], ['', '回 ACK #1', '发 DATA #2 …'], ['写文件', '发 WRQ', '回 ACK #0'], ['', '发 DATA #1', '回 ACK #1 …'], ['结束', '收到短块并回 ACK', '发送 <512 B 的末块']]) },
      { id: 'mode', num: '05', title: '传输模式与局限', en: 'Modes & Limits', intro: '模式字段决定换行转换方式，协议本身没有认证与目录能力。', callout: { title: '无认证的代价', text: 'TFTP 不含用户名与口令，任何能访问 UDP 69 端口的主机都可按约定的文件名读写文件。因此它通常只用于受信任的局域网、PXE 网络引导或配合访问控制使用，绝不应对公网开放写入。' }, table: T(['模式', '含义', '典型用途'], [['netascii', 'ASCII 文本，转换换行符', '配置文件 / 脚本'], ['octet', '二进制，不做转换', '固件 / 镜像 / 引导文件'], ['mail', '早期保留，几乎不用', '历史兼容']]) },
      { id: 'compare', num: '06', title: '与 FTP 的对比', en: 'vs FTP', intro: '两者都为文件传输而生，但设计取向截然相反。', table: T(['维度', 'TFTP', 'FTP'], [['传输层', 'UDP', 'TCP'], ['连接', '无连接，停等确认', '控制 + 数据双连接'], ['认证', '无', '用户名 / 口令'], ['功能', '仅读写文件', '目录、删除、重命名等'], ['适用', '引导 / 固件 / 轻量', '通用文件交互']]) }
    ],
    relatedNum: '07',
    related: REL([['FTP', 'FTP · 功能完整的文件传输', 0], ['UDP', 'UDP · 承载协议', 1], ['DHCP', 'DHCP · 引导参数下发', 2], ['SSH', 'SSH · SFTP 的安全通道', 3]]),
    reference: 'RFC 1350 · RFC 2347 (选项扩展)'
  },

  {
    file: 'syslog.html', abbr: 'Syslog', titleCn: '系统日志协议',
    eyebrow: 'Syslog Protocol · RFC 5424',
    crumb: 'TCP/IP / LAYER 7 / Syslog',
    tagline: '把设备与主机的事件日志以标准化消息集中发送到日志服务器，是运维监控的基石。',
    facts: [['协议族', 'TCP/IP · 网络管理'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 5424 / RFC 3164'], ['传统端口', 'UDP 514'], ['安全传输', 'TCP 6514 (TLS)'], ['结构', 'PRI + HEADER + SD + MSG']],
    overview: {
      paras: [
        'Syslog 提供一种统一的日志消息格式，让路由器、交换机、服务器等设备把事件文本发送到集中日志服务器。每条消息以优先级 PRI 开头，由设施（Facility）与严重级别（Severity）组合而成，接收方据此分类与告警。',
        '早期 BSD Syslog（RFC 3164）格式宽松，只有时间戳、主机名与消息；RFC 5424 引入版本号、结构化数据（Structured Data）与更严格的时间格式，支持结构化的元数据与可靠的 TLS 传输。'
      ],
      callout: { title: '为什么从 SNMP 页拆出', text: 'SNMP 是面向 MIB/OID 的结构化查询—响应协议，用于取状态与设阈值；Syslog 是设备主动推送的文本事件流，用于记录发生了什么。两者报文格式、交互模型与用途都不同，只是常被部署在同一套运维体系中互补使用。' }
    },
    format: {
      title: 'RFC 5424 日志消息', en: 'Syslog Message (RFC 5424)',
      intro: '一条 RFC 5424 消息由 PRI、版本号、时间戳、主机名、应用名、进程 ID、消息 ID、结构化数据与消息正文组成。此处用视觉分块展示各组成部分（文本协议，无真实位宽）。',
      diagramTitle: 'SYSLOG RFC5424 · PRI / HEADER / STRUCTURED-DATA / MSG',
      diagramSub: '优先级 · 头部 · 结构化数据 · 消息正文',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '优先级'], [1, '头部字段'], [2, '结构化数据'], [3, '消息正文'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['pri', 'PRI', '变长', 6, 0], ['version', 'VERSION', '数字', 6, 1], ['timestamp', 'TIMESTAMP', 'ISO 8601', 10, 1], ['hostname', 'HOSTNAME', '变长', 10, 1]]),
        R([['appname', 'APP-NAME', '变长', 8, 1], ['procid', 'PROCID', '变长', 8, 1], ['msgid', 'MSGID', '变长', 8, 1], ['structured', 'STRUCTURED-DATA', '变长', 8, 2]]),
        R([['msg', 'MSG', '变长', 32, 3]])
      ]
    },
    fields: [
      F(['pri', 'PRI', '优先级', '变长', '头部', 0, '写在尖括号内，数值 = 设施号 × 8 + 严重级别，如 <34> 表示 facility 4（安全）、severity 2（严重）。', 'Facility×8+Severity', '分类与告警']),
      F(['version', 'VERSION', '版本号', '数字', '头部', 1, 'Syslog 协议版本，RFC 5424 固定为 1。', '1', '固定为 1']),
      F(['timestamp', 'TIMESTAMP', '时间戳', 'ISO 8601', '头部', 1, '事件产生时间，RFC 5424 使用带时区与亚秒精度的 ISO 8601 格式，NIL 值可用 - 表示。', 'ISO 8601', '精确到亚秒']),
      F(['hostname', 'HOSTNAME', '主机名', '变长', '头部', 1, '产生日志的主机标识，通常为域名或 IP，可用 - 表示未知。', '主机名 / IP', '来源主机']),
      F(['appname', 'APP-NAME', '应用名', '变长', '头部', 1, '产生日志的应用或进程名称，如 sshd、kernel。', '如 sshd', '来源应用']),
      F(['procid', 'PROCID', '进程 ID', '变长', '头部', 1, '进程标识符，帮助区分同一应用的多个实例。', '数字 / -', '进程标识']),
      F(['msgid', 'MSGID', '消息 ID', '变长', '头部', 1, '标识消息类型的字符串，用于归类同类事件。', '如 TCPBD', '事件类型']),
      F(['structured', 'STRUCTURED-DATA', '结构化数据', '变长', '数据', 2, '一组带 SD-ID 的键值对参数（如 [exampleSDID@0 iut="3"]），为日志提供机器可解析的元数据；无数据用 - 表示。', '键值对参数', '机器可解析']),
      F(['msg', 'MSG', '消息正文', '变长', '数据', 3, '人类可读的日志文本，可带 BOM 指定 UTF-8 编码，是日志的具体内容。', 'UTF-8 文本', '日志内容'])
    ],
    sections: [
      { id: 'pri', num: '03', title: '优先级：设施与级别', en: 'Facility & Severity', intro: 'PRI 数值编码了日志来源类别与紧急程度，接收端据此路由与告警。', table: T(['Severity', '名称', '含义', 'Facility 示例'], [['0', 'Emergency', '系统不可用', '0 kern / 4 security'], ['1', 'Alert', '需立即处理', '2 mail / 3 daemon'], ['2', 'Critical', '严重状况', '5 syslog / 16–23 local0-7'], ['3–4', 'Error / Warning', '错误 / 警告', '—'], ['5–7', 'Notice/Info/Debug', '提示 / 信息 / 调试', '—']]) },
      { id: 'versions', num: '04', title: 'RFC 3164 与 RFC 5424', en: 'BSD vs RFC 5424', intro: '现网中两种格式并存，新系统多支持 5424 并兼容旧的 3164。', table: T(['维度', 'RFC 3164 (BSD)', 'RFC 5424'], [['格式', 'PRI + 时间戳 + 主机 + 消息', '版本 + 严格 HEADER + SD + MSG'], ['时间', 'Mmm dd hh:mm:ss', 'ISO 8601 带时区'], ['结构化数据', '无', '支持 SD-ID 键值对'], ['可靠性', 'UDP 514 为主', '可经 TCP/TLS 6514']]) },
      { id: 'transport', num: '05', title: '传输与可靠性', en: 'Transport', intro: 'Syslog 本身不保证送达，可靠性取决于底层传输。', callout: { title: 'UDP 简单但会丢日志', text: '传统 Syslog 走 UDP 514，开销小但无确认，拥塞时可能丢日志——而日志往往在故障时最宝贵。对可靠性有要求的场景应改用 RFC 6587 的 TCP 传输或 RFC 5425 的 TLS（端口 6514），获得有序、加密、可认证的日志流。' }, table: T(['传输', '端口', '特点'], [['UDP', '514', '无连接、开销小、可能丢失'], ['TCP', '601 / 6514', '有序可靠，TLS 加密可选'], ['本地', '/dev/log', '本机守护进程收集']]) },
      { id: 'arch', num: '06', title: '典型部署架构', en: 'Deployment', intro: '设备把日志发给收集器，再进入存储、检索与告警管线。', stack: [{ label: '产生', names: '路由器 / 交换机 / 服务器 / 应用' }, { label: '传输', names: 'Syslog over UDP / TCP / TLS' }, { label: '收集', names: 'rsyslog · syslog-ng · Fluent Bit' }, { label: '处理', names: '解析 · 过滤 · 富化', focus: true }, { label: '存储分析', names: 'Elasticsearch · Loki · SIEM' }] }
    ],
    relatedNum: '07',
    related: REL([['SNMP', 'SNMP · 结构化网络管理', 0], ['UDP', 'UDP · 传统承载', 1], ['TLS', 'TLS · 安全日志传输', 2], ['NTP', 'NTP · 统一时间基准', 3]]),
    reference: 'RFC 5424 · RFC 3164 · RFC 6587 · RFC 5425'
  },

  {
    file: 'dtls.html', abbr: 'DTLS', titleCn: '数据报传输层安全',
    eyebrow: 'Datagram Transport Layer Security · RFC 6347',
    crumb: 'VPN / LAYER 6 / DTLS',
    tagline: '为 UDP 量身打造的安全协议，在不可靠的数据报链路上提供与 TLS 相当的机密性与完整性。',
    facts: [['协议族', 'VPN / 安全'], ['OSI 层次', '第 6 层'], ['标准', 'RFC 6347 (1.2) / RFC 9147 (1.3)'], ['传输层', 'UDP'], ['对应协议', 'TLS'], ['典型应用', 'CoAP / WebRTC / VPN']],
    overview: {
      paras: [
        'DTLS 是 TLS 在数据报环境下的对应版本。TLS 依赖 TCP 的可靠、有序交付，UDP 却会丢包与乱序，因此 DTLS 在记录层加入显式的 epoch 与序列号，在握手层加入超时重传、分片重组与无状态 Cookie，以适应不可靠链路。',
        'DTLS 与同版本 TLS 提供同等的安全强度：握手协商密钥、证书认证、记录加密与消息认证。它广泛用于 IoT（CoAP over UDP）、实时通信（WebRTC 的 SRTP 密钥协商）以及 OpenVPN 等 VPN 的数据通道。'
      ],
      callout: { title: '为什么从 TLS 页拆出', text: '虽然 DTLS 复用 TLS 的握手消息与密码套件，但它的记录头多了 epoch 与 48 位序列号，握手有独立的重传与 Cookie 机制，且直接跑在 UDP 上。这些差异是协议行为层面的，不能仅当作 TLS 的一个别名。' }
    },
    format: {
      title: 'DTLS 记录头', en: 'DTLS Record Header',
      intro: '与 TLS 记录头相比，DTLS 在版本与长度之间插入了 epoch 与序列号，用于抗重放与乱序重组。',
      diagramTitle: 'DTLS RECORD · TYPE / VERSION / EPOCH / SEQ / LENGTH',
      diagramSub: '内容类型 · 版本 · 纪元 · 序列号 · 长度',
      maxBits: 32,
      legend: L([[0, '内容类型'], [1, '版本'], [2, '纪元'], [3, '序列号'], [4, '长度'], [5, '密文']]),
      rows: [
        R([['ctype', 'Content Type', '8 bit', 8, 0], ['version', 'Version', '16 bit', 8, 1], ['epoch', 'Epoch', '16 bit', 8, 2], ['seq', 'Sequence', '48 bit', 8, 3]]),
        R([['length', 'Length', '16 bit', 16, 4], ['fragment', 'Fragment', '变长', 16, 5]])
      ]
    },
    fields: [
      F(['ctype', 'Content Type', '内容类型', '8 bit', '记录头', 0, '记录承载的类型：20 ChangeCipherSpec、21 Alert、22 Handshake、23 Application Data。', '20–23', '记录类型']),
      F(['version', 'Version', '版本', '16 bit', '记录头', 1, '协议版本，DTLS 1.2 记录层为 0xFEFT (254,253)，握手体中携带真实版本。', '0xFEFT', '记录版本']),
      F(['epoch', 'Epoch', '纪元', '16 bit', '记录头', 2, '每完成一次密钥变更递增，与序列号共同构成记录序号，区分不同密码上下文。', '密钥代数', '抗重放']),
      F(['seq', 'Sequence', '序列号', '48 bit', '记录头', 3, '记录序号，配合 epoch 检测重放并排序乱序到达的记录；TLS 中该序号是隐式的，DTLS 必须显式携带。', '48 bit', '乱序重组']),
      F(['length', 'Length', '长度', '16 bit', '记录头', 4, 'Fragment 的字节长度。', '字节数', '载荷长度']),
      F(['fragment', 'Fragment', '载荷', '变长', '载荷', 5, '加密后的握手消息或应用数据；握手消息可跨多个记录分片传输。', '密文 / 握手', '可分片'])
    ],
    sections: [
      { id: 'diff', num: '03', title: 'DTLS 与 TLS 的关键差异', en: 'DTLS vs TLS', intro: '为了在 UDP 上工作，DTLS 对 TLS 做了几处针对数据报的调整。', table: T(['方面', 'TLS (TCP)', 'DTLS (UDP)'], [['记录序号', '隐式维护', '显式携带 epoch + 序列号'], ['丢包处理', 'TCP 重传', '握手定时器 + 重传'], ['乱序', 'TCP 保证有序', '序列号重组 + 抗重放窗口'], ['握手消息', '可很长', '分片 + 重组'], ['防放大攻击', '不需要', 'HelloVerifyRequest Cookie']]) },
      { id: 'cookie', num: '04', title: '无状态 Cookie 防放大', en: 'Stateless Cookie', intro: 'UDP 无连接，攻击者可伪造源地址发起握手，把响应放大到无辜主机。', callout: { title: 'HelloVerifyRequest 的作用', text: '服务器收到 ClientHello 后不立即分配状态，而是回一个带 Cookie 的 HelloVerifyRequest。客户端必须带着这个 Cookie 再次请求，服务器才继续握手。只有能收到响应的真实源地址才能通过，从而阻断地址伪造的放大攻击。' }, table: T(['步骤', '消息', '说明'], [['1', 'ClientHello（无 Cookie）', '客户端发起'], ['2', 'HelloVerifyRequest + Cookie', '服务器不建状态'], ['3', 'ClientHello（带 Cookie）', '证明源地址可达'], ['4', 'ServerHello …', '进入正常握手']]) },
      { id: 'retransmit', num: '05', title: '丢包重传与抗重放', en: 'Retransmission & Anti-replay', intro: 'DTLS 用定时器与滑动窗口弥补 UDP 的不可靠。', table: T(['机制', '做法'], [['握手重传', '每个 flight 启动定时器，超时重发整组消息'], ['序号递增', '重传消息使用新序列号，避免被当成重复'], ['抗重放窗口', '接收端维护滑动窗口，丢弃旧/重复记录'], ['分片重组', '按 message_seq + fragment 偏移拼接']]) },
      { id: 'apps', num: '06', title: '典型应用', en: 'Use Cases', intro: 'DTLS 在需要加密但又依赖 UDP 的场景中不可替代。', table: T(['场景', '用法'], [['CoAP', 'IoT 受限设备的 REST 协议，加密即 DTLS'], ['WebRTC', '为 SRTP 媒体流协商密钥（DTLS-SRTP）'], ['OpenVPN', 'UDP 模式下的数据通道加密'], ['QUIC 之前', '部分实时协议用 DTLS 保护数据报']]) }
    ],
    relatedNum: '07',
    related: REL([['TLS', 'TLS · TCP 上的对应版本', 0], ['UDP', 'UDP · 承载协议', 1], ['CoAP', 'CoAP · IoT 应用', 2], ['SRTP', 'SRTP · 媒体加密', 3]]),
    reference: 'RFC 6347 (DTLS 1.2) · RFC 9147 (DTLS 1.3)'
  },

  {
    file: 'eap.html', abbr: 'EAP', titleCn: '可扩展认证协议',
    eyebrow: 'Extensible Authentication Protocol · RFC 3748',
    crumb: 'VPN / LAYER 7 / EAP',
    tagline: '承载多种认证方法的通用框架，定义请求/响应的统一骨架，把认证机制与底层传输解耦。',
    facts: [['协议族', 'VPN / 认证'], ['OSI 层次', '第 7 层（认证框架）'], ['标准', 'RFC 3748'], ['常见承载', 'EAPOL / RADIUS / PPP'], ['报文', 'Code / ID / Length / Type'], ['典型方法', 'EAP-TLS / PEAP / EAP-SIM']],
    overview: {
      paras: [
        'EAP 本身不规定具体的认证算法，而是提供一个可扩展的请求—响应框架：认证端发 Request，对端回 Response，通过多轮交互完成某种认证方法。具体方法由 Type 字段标识，如 EAP-TLS、PEAP、EAP-SIM 等。',
        'EAP 消息可以承载在不同链路与协议之上：局域网中用 EAPOL（802.1X）在客户端与交换机/AP 间传递，再经 RADIUS 封装传到后台认证服务器；PPP 链路中则直接把 EAP 作为 LCP 的认证协议。这种解耦让同一套认证方法可用于无线、有线与拨号等多种接入场景。'
      ],
      callout: { title: '为什么从 802.1X 页拆出', text: '802.1X 是基于端口的网络访问控制协议，定义了客户端/认证者/认证服务器三角关系与端口状态；EAP 只是它承载的认证报文框架，还能跑在 PPP、RADIUS 等其他地方。把 EAP 当作 802.1X 的别名会掩盖它作为独立认证框架的通用性。' }
    },
    format: {
      title: 'EAP 数据包格式', en: 'EAP Packet',
      intro: '所有 EAP 报文共享一个四字段头部，Type-Data 的内容由具体认证方法定义。',
      diagramTitle: 'EAP PACKET · CODE / ID / LENGTH / TYPE / DATA',
      diagramSub: '代码 · 标识 · 长度 · 类型 · 类型数据',
      maxBits: 32,
      legend: L([[0, '代码'], [1, '标识'], [2, '长度'], [3, '类型'], [4, '类型数据'], [5, '保留']]),
      rows: [
        R([['code', 'Code', '8 bit', 8, 0], ['id', 'Identifier', '8 bit', 8, 1], ['length', 'Length', '16 bit', 8, 2], ['type', 'Type', '8 bit', 8, 3]]),
        R([['data', 'Type-Data', '变长', 32, 4]])
      ]
    },
    fields: [
      F(['code', 'Code', '代码', '8 bit', '头部', 0, '报文类型：1 Request、2 Response、3 Success、4 Failure。', '1–4', '决定报文角色']),
      F(['id', 'Identifier', '标识符', '8 bit', '头部', 1, '用于匹配请求与响应，并检测重传；同一轮交互中请求与其响应使用相同 ID。', '8 bit', '请求响应配对']),
      F(['length', 'Length', '长度', '16 bit', '头部', 2, '整个 EAP 包的字节数，含 Code/ID/Length/Type/Data 全部字段。', '字节数', '含头部']),
      F(['type', 'Type', '类型', '8 bit', '头部', 3, '标识认证方法或特殊报文：1 Identity、2 Notification、3 NAK、4 MD5-Challenge、13 EAP-TLS、25 PEAP 等。', '1 / 4 / 13 / 25 …', '选择认证方法']),
      F(['data', 'Type-Data', '类型数据', '变长', '载荷', 4, '具体认证方法的数据，如身份字符串、挑战值、TLS 握手消息等；NAK 中则列出期望的方法列表。', '方法相关', '承载方法数据'])
    ],
    sections: [
      { id: 'codes', num: '03', title: '四种报文代码', en: 'Packet Codes', intro: 'EAP 的交互由请求、响应与两种结果报文构成。', table: T(['Code', '名称', '方向', '作用'], [['1', 'Request', '认证端 → 对端', '发起一次认证提问'], ['2', 'Response', '对端 → 认证端', '回答提问，携带方法数据'], ['3', 'Success', '认证端 → 对端', '认证通过'], ['4', 'Failure', '认证端 → 对端', '认证失败']]) },
      { id: 'methods', num: '04', title: '常见 EAP 方法', en: 'EAP Methods', intro: 'Type 字段让 EAP 成为一个可插拔的认证框架。', table: T(['方法', 'Type', '特点'], [['EAP-MD5', '4', '口令挑战，已不安全'], ['EAP-TLS', '13', '双向证书认证，安全性高'], ['EAP-TTLS / PEAP', '21 / 25', '外层 TLS 隧道内跑 inner 方法'], ['EAP-SIM / AKA', '18 / 23', '移动网络 SIM 卡认证']]) },
      { id: 'encap', num: '05', title: '承载：EAPOL 与 RADIUS', en: 'Encapsulation', intro: 'EAP 消息在不同网段的实体间传递，需要不同承载协议。', stack: [{ label: '客户端', names: 'EAP · 认证方法实现' }, { label: '本地链路', names: 'EAPOL (802.1X)', focus: true }, { label: '接入设备', names: 'Authenticator · 端口控制' }, { label: '后台', names: 'RADIUS 封装 EAP (Attribute 79)' }, { label: '认证服务器', names: 'AS · 校验证书/口令' }] },
      { id: 'flow', num: '06', title: '一次典型认证流程', en: 'Auth Flow', intro: '以 802.1X + EAP-TLS 为例，端口在认证完成前只允许 EAPOL 流量。', table: T(['步骤', '消息', '说明'], [['1', 'EAPOL-Start / Identity Request', '客户端触发，认证端索取身份'], ['2', 'Identity Response', '客户端返回用户名'], ['3', 'EAP-TLS 握手（多轮）', '证书双向验证并派生密钥'], ['4', 'EAP Success', '认证通过，端口放行'], ['5', '密钥安装', '派生 PMK，用于 WPA2 数据加密']]) }
    ],
    relatedNum: '07',
    related: REL([['802.1X', '802.1X · 端口访问控制', 0], ['RADIUS', 'RADIUS · 后台认证承载', 1], ['TLS', 'TLS · EAP-TLS 的证书通道', 2], ['WPA2', 'WPA2 · 企业版认证', 3]]),
    reference: 'RFC 3748 · RFC 5247 · IEEE 802.1X'
  }
];

PAGES.forEach(p => {
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  if (typeof p.format.intro === 'string') p.format.intro = [p.format.intro];
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
