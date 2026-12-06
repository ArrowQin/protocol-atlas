/* 拆分批次：路由协议族 OSPF / RIP / EIGRP / VRRP / HSRP */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'protocols', 'pages');
const C = ['#1f639e', '#25808e', '#74569c', '#a57322', '#2f7d5b', '#8396a9'];

const F = a => ({ key: a[0], name: a[1], zh: a[2], bits: a[3], group: a[4], color: C[a[5]], desc: a[6], points: [a[7], a[8]].filter(Boolean) });
const R = r => r.map(([key, name, bits, span, ci]) => ({ key, name, bits, span, color: C[ci] }));
const L = a => a.map(([ci, label]) => ({ color: C[ci], label }));
const REL = a => a.map(([abbr, label, ci]) => ({ abbr, label, color: C[ci] }));
const T = (head, rows) => ({ head, rows });
const S = (id, num, title, en, intro, extra) => Object.assign({ id, num, title, en, intro }, extra || {});

const PAGES = [
  {
    file: 'ospf.html', abbr: 'OSPF', titleCn: '开放最短路径优先',
    eyebrow: 'Open Shortest Path First · RFC 2328',
    crumb: 'TCP/IP SUITE / LAYER 3 / OSPF',
    tagline: '链路状态路由的标杆。每台路由器画出完整网络地图，用 Dijkstra 算出最短路径，收敛快、无环路。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 2328'], ['发布', '1998 年'], ['承载', 'IP 协议号 89'], ['算法', 'Dijkstra · SPF']],
    overview: {
      paras: [
        'OSPF 是典型的<strong>链路状态路由协议</strong>：路由器不交换「路由表」，而是泛洪自己掌握的链路状态（LSA），让区域内每台路由器都拥有一份完全相同的网络拓扑数据库（LSDB）。',
        '有了完整地图后，每台路由器以自己为根运行 Dijkstra 算法，独立算出到所有网段的最短路径。因为大家看到的是同一张图，所以不容易产生路由环路，收敛也比距离矢量协议快得多。'
      ],
      callout: { title: '区域划分是 OSPF 的规模化关键', text: '大型网络被分成骨干区域（Area 0）和非骨干区域，区域边界路由器（ABR）只在区域间通告汇总路由。这样 LSA 泛洪被限制在区域内，LSDB 规模与 SPF 计算开销都大幅下降。' }
    },
    format: {
      title: 'OSPF 报文头格式', en: 'OSPF Packet Header',
      intro: ['所有 OSPF 报文共用一个 24 字节头部。Type 字段决定后面跟的是 Hello、数据库描述、链路状态请求、更新还是确认。'],
      diagramTitle: 'OSPF HEADER · 24 OCTETS',
      diagramSub: 'Type 1–5 · IP 协议号 89',
      maxBits: 32,
      rows: [
        R([['ver', 'Version', '1 B', 1, 0], ['type', 'Type', '1 B', 1, 1], ['len', 'Packet Length', '2 B', 3, 2], ['rid', 'Router ID', '4 B', 5, 3]]),
        R([['aid', 'Area ID', '4 B', 5, 3], ['sum', 'Checksum', '2 B', 3, 2], ['auth', 'Auth Type', '2 B', 2, 4], ['data', 'Authentication', '8 B', 8, 5]])
      ],
      legend: L([[0, '版本号'], [1, '报文类型'], [2, '长度与校验'], [3, '路由器与区域标识'], [4, '认证类型'], [5, '认证数据']])
    },
    fields: [
      F(['ver', 'Version', '版本号', '1 B', '报文头', 0, 'OSPF 版本号，当前为 2（OSPFv2，IPv4）；IPv6 版本为 3。版本不匹配时报文被丢弃。', 'OSPFv2 = 2', 'OSPFv3 = 3']),
      F(['type', 'Type', '报文类型', '1 B', '报文头', 1, '1=Hello、2=Database Description、3=Link State Request、4=Link State Update、5=Link State Acknowledgment。五种报文完成邻居发现、数据库同步与泛洪确认。', '1–5 五种报文', 'Hello 建邻 · Update 泛洪']),
      F(['len', 'Packet Length', '报文长度', '2 B', '报文头', 2, '整个 OSPF 报文的字节长度，含头部。用于接收方确认报文边界。', '含头部的总长度', 'IP 分片时据此重组']),
      F(['rid', 'Router ID', '路由器标识', '4 B', '报文头', 3, '发送路由器的 32 位标识，通常取设备上最大的环回口 IP。它在整个 OSPF 域内唯一，是邻居关系与 LSA 的来源标识。', '域内唯一的 32 位 ID', '常取最大 Loopback 地址']),
      F(['aid', 'Area ID', '区域标识', '4 B', '报文头', 3, '报文所属区域。 backbone 为 0.0.0.0。区域标识决定了 LSA 的泛洪范围，两台路由器区域不匹配无法建立邻接。', '骨干区域 = 0.0.0.0', '区域不匹配则不建邻']),
      F(['sum', 'Checksum', '校验和', '2 B', '报文头', 2, '对除认证字段外的整个报文做校验，检测传输损坏。', '标准 Internet 校验和', '认证字段不参与计算']),
      F(['auth', 'Auth Type', '认证类型', '2 B', '报文头', 4, '0=不认证、1=简单口令、2=MD5。认证防止未授权路由器注入虚假 LSA。', '0 / 1 / 2 三种', 'MD5 认证最常用']),
      F(['data', 'Authentication', '认证数据', '8 B', '报文头', 5, '认证载荷：简单口令模式下填 8 字节密码，MD5 模式下填 Key ID、摘要长度与序列号。', '8 字节认证字段', 'MD5 模式含序列号防重放'])
    ],
    sections: [
      S('neighbor', '03', '邻居建立七状态', 'Adjacency States', ['OSPF 邻居从 Down 到 Full 经历七个状态：Hello 发现（Init）→ 双向通信（2-Way）→ 主从协商（ExStart）→ 数据库描述交换（Exchange）→ 数据库同步（Loading）→ 完全邻接（Full）。只有达到 Full 才算链路状态数据库同步完成。'], { table: T(['状态', '关键事件'], [['Down', '未收到邻居 Hello'], ['Init', '收到 Hello，但对方未列出自己'], ['2-Way', '双向通信建立，DR/BDR 选举'], ['ExStart', '协商主从与 DD 序列号'], ['Exchange', '交换数据库描述摘要'], ['Loading', '请求并接收缺失的 LSA'], ['Full', 'LSDB 完全同步']]) }),
      S('lsa', '04', '常见 LSA 类型', 'LSA Types', ['LSA 是 OSPF 传递链路状态的载体。类型 1、2 在区域内泛洪，类型 3、4 由 ABR 产生用于区域间，类型 5 是外部路由，类型 7 用于 NSSA 区域。'], { table: T(['类型', '名称', '泛洪范围'], [['1', 'Router LSA', '单个区域'], ['2', 'Network LSA', '单个区域'], ['3', 'Summary LSA', '区域间'], ['4', 'ASBR Summary', '区域间'], ['5', 'External LSA', '整个 AS'], ['7', 'NSSA External', 'NSSA 区域']]) }),
      S('area', '05', '区域设计与 DR 选举', 'Areas & DR', ['每台路由器与区域内所有邻居建立邻接会产生 O(n²) 条邻接关系。OSPF 在广播网络（如以太网）上选举 DR（指定路由器）和 BDR（备份），所有路由器只与 DR/BDR 建立邻接，把邻接数降到 O(n)。'], { callout: { title: 'DR 选举不可抢占', text: 'DR/BDR 通过优先级（默认 1）和 Router ID 选举，优先级 0 表示不参与。选举完成后即使有更高优先级的路由器加入也不会抢占，除非 DR 失效重启选举——这保证了网络稳定性。' } }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['OSPF 直接封装在 IP 报文中，不经过 TCP 或 UDP。'], { stack: [{ label: 'L3 · OSPF', names: 'OSPF 报文 ← 当前协议 · IP 协议号 89' }, { label: 'L3 · 网络', names: 'IPv4 头部 · Protocol = 89' }, { label: 'L2 · 链路', names: 'Ethernet · 组播 224.0.0.5/6' }] })
    ],
    relatedNum: '07',
    related: REL([['BGP', 'BGP · 域间路由', 0], ['RIP', 'RIP · 距离矢量', 1], ['EIGRP', 'EIGRP · 高级距离矢量', 2], ['IS-IS', 'IS-IS · 另一链路状态协议', 3], ['IP', 'IP · 承载 OSPF', 4]]),
    reference: 'RFC 2328 · RFC 3101 (NSSA)'
  },
  {
    file: 'rip.html', abbr: 'RIP', titleCn: '路由信息协议',
    eyebrow: 'Routing Information Protocol · RFC 1058',
    crumb: 'TCP/IP SUITE / LAYER 3 / RIP',
    tagline: '最古老的内部网关协议之一。用跳数衡量距离，每 30 秒广播一次路由表，简单但收敛慢。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 1058 / 2453'], ['发布', '1988 年'], ['承载', 'UDP 端口 520'], ['最大跳数', '15 · 16 表示不可达']],
    overview: {
      paras: [
        'RIP 是<strong>距离矢量路由协议</strong>：每台路由器定期把自己的整张路由表发给邻居，邻居在此基础上加上一跳的代价，形成自己的路由表。它只关心「到某个网络有几跳」，不知道完整拓扑。',
        'RIP 用跳数（hop count）作为唯一度量，最大 15 跳，16 跳视为不可达。这个限制让它只能用于小型网络，但实现简单、配置容易，至今仍在教学和简单场景中使用。'
      ],
      callout: { title: '好消息传得快，坏消息传得慢', text: '链路故障时，RIP 的坏消息需要逐跳扩散，可能出现路由环路和计数到无穷（count-to-infinity）。触发更新、水平分割、毒性逆转和保持计时器都是为此设计的防护机制。' }
    },
    format: {
      title: 'RIP 报文格式', en: 'RIP Packet Format',
      intro: ['RIP 报文由 4 字节头部加若干 20 字节的路由条目构成。一个报文最多携带 25 条路由（UDP 载荷 512 字节）。'],
      diagramTitle: 'RIP HEADER + ROUTE ENTRY',
      diagramSub: '头部 4 B · 每条路由 20 B · 最多 25 条',
      maxBits: 32,
      rows: [
        R([['cmd', 'Command', '1 B', 2, 0], ['ver', 'Version', '1 B', 2, 1], ['zero', 'Must be zero', '2 B', 4, 5]]),
        R([['family', 'Address Family', '2 B', 3, 2], ['tag', 'Route Tag', '2 B', 3, 5], ['addr', 'IP Address', '4 B', 5, 3]]),
        R([['mask', 'Subnet Mask', '4 B', 5, 3], ['next', 'Next Hop', '4 B', 5, 4], ['metric', 'Metric', '4 B', 5, 2]])
      ],
      legend: L([[0, '命令'], [1, '版本'], [2, '路由度量'], [3, '目的网络'], [4, '下一跳'], [5, '保留与标签']])
    },
    fields: [
      F(['cmd', 'Command', '命令', '1 B', '报文头', 0, '1=Request（请求路由）、2=Response（响应/定期更新）。启动时路由器发 Request 请求邻居的完整路由表。', '1=请求 · 2=响应', '定期更新用 Response']),
      F(['ver', 'Version', '版本', '1 B', '报文头', 1, 'RIPv1=1、RIPv2=2。v2 支持子网掩码、认证与组播更新，v1 只有有类路由。', 'RIPv1 / RIPv2', 'v2 改进了掩码与认证']),
      F(['zero', 'Reserved', '保留字段', '2 B', '报文头', 5, '必须为 0。RIPv2 里这个位置在认证场景下被认证信息占用。', '通常为 0', '认证时另作他用']),
      F(['family', 'Address Family', '地址族标识', '2 B', '路由条目', 2, 'IP 地址为 2。表示后面地址字段的地址族类型。', 'IP = 2', '预留给其他网络层协议']),
      F(['tag', 'Route Tag', '路由标签', '2 B', '路由条目', 5, 'RIPv2 新增，用于标记路由来源（如重分发标记），便于路由策略识别。', '标记路由来源', '用于路由策略匹配']),
      F(['addr', 'IP Address', '目的网络', '4 B', '路由条目', 3, '目的网络的 IP 地址。RIPv1 只能表示有类网络，RIPv2 配合掩码支持无类 CIDR。', '目的网络地址', 'v2 支持 VLSM']),
      F(['mask', 'Subnet Mask', '子网掩码', '4 B', '路由条目', 3, 'RIPv2 新增的子网掩码，让 RIP 支持变长子网掩码（VLSM）与无类域间路由。', 'v2 支持无类路由', 'v1 缺失此字段']),
      F(['next', 'Next Hop', '下一跳', '4 B', '路由条目', 4, '到目的网络应当发给的下一跳路由器。0.0.0.0 表示通告者自己就是下一跳。', '为 0 表示自己', '避免额外一跳']),
      F(['metric', 'Metric', '跳数度量', '4 B', '路由条目', 2, '到目的网络的跳数，范围 1–15，16 表示不可达。这是 RIP 唯一的度量方式。', '1–15 · 16 不可达', '最大 15 跳限制网络规模'])
    ],
    sections: [
      S('timer', '03', '四个计时器', 'Timers', ['RIP 用四个计时器维持路由状态：更新计时器（30 秒）、失效计时器（180 秒）、保持计时器（180 秒）、刷新计时器（240 秒）。超时没有更新的路由先标记为可能失效，最终从路由表删除。'], { table: T(['计时器', '默认值', '作用'], [['Update', '30 秒', '定期发送路由更新'], ['Invalid', '180 秒', '超时后标记路由失效'], ['Hold-down', '180 秒', '抑制期间不接受更差路由'], ['Flush', '240 秒', '超时后删除路由条目']]) }),
      S('loop', '04', '环路避免机制', 'Loop Prevention', ['距离矢量协议天然容易产生环路。RIP 用多种机制组合防护：水平分割（不向来源方向回告路由）、毒性逆转（回告但标记 16 跳）、触发更新（变化时立即通告）、保持计时器（抑制期内不接受劣质路由）。'], { callout: { title: '计数到无穷仍需限制', text: '即使有上述机制，复杂拓扑下仍可能出现计数到无穷。RIP 把最大跳数限定为 15，让环路最坏情况下在 16 跳时终止——这是简单性换取规模的典型折中。' } }),
      S('v12', '05', 'RIPv1 与 RIPv2', 'Version Comparison', ['RIPv1 用广播 255.255.255.255 更新，报文不含掩码，只支持有类路由；RIPv2 改用组播 224.0.0.9，携带掩码和下一跳，支持 VLSM、CIDR 与 MD5 认证。'], { table: T(['特性', 'RIPv1', 'RIPv2'], [['更新方式', '广播', '组播 224.0.0.9'], ['子网掩码', '不支持', '支持'], ['VLSM / CIDR', '不支持', '支持'], ['认证', '无', '简单口令 / MD5'], ['下一跳字段', '无', '有']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['RIP 封装在 UDP 数据报中，使用端口 520。'], { stack: [{ label: 'L7 · RIP', names: 'RIP 报文 ← 当前协议 · UDP 520' }, { label: 'L4 · 传输', names: 'UDP · 端口 520' }, { label: 'L3 · 网络', names: 'IPv4 · 组播 224.0.0.9' }] })
    ],
    relatedNum: '07',
    related: REL([['OSPF', 'OSPF · 链路状态路由', 0], ['EIGRP', 'EIGRP · 高级距离矢量', 1], ['BGP', 'BGP · 域间路由', 2], ['UDP', 'UDP · 承载协议', 3]]),
    reference: 'RFC 1058 · RFC 2453'
  },
  {
    file: 'eigrp.html', abbr: 'EIGRP', titleCn: '增强型内部网关路由协议',
    eyebrow: 'Enhanced Interior Gateway Routing Protocol · Cisco',
    crumb: 'TCP/IP SUITE / LAYER 3 / EIGRP',
    tagline: 'Cisco 私有的高级距离矢量协议。用 DUAL 算法保证无环路，收敛速度媲美链路状态协议。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 3 层'], ['标准', 'Cisco 专有（现部分开放）'], ['发布', '1994 年'], ['承载', 'IP 协议号 88'], ['算法', 'DUAL · 可行后继']],
    overview: {
      paras: [
        'EIGRP 虽属距离矢量家族，但做了大量增强：它维护邻居的拓扑表而非仅路由表，用复合度量（带宽、延迟、可靠性、负载、MTU）选路，并用 <strong>DUAL 算法</strong>保证无环路。',
        'DUAL 的核心是「可行条件」：只要备份路径的通告距离小于当前最优距离，就可确保无环。满足条件的备份路径称为可行后继（Feasible Successor），主路径故障时能立即切换，无需重新计算——这是 EIGRP 快速收敛的秘密。'
      ],
      callout: { title: '触发更新只发变化部分', text: 'EIGRP 不做周期性整表更新，只在拓扑变化时用触发更新通告受影响的路由，且更新只包含变化条目。这大大降低了带宽消耗，比 RIP 的 30 秒整表广播高效得多。' }
    },
    format: {
      title: 'EIGRP 报文头格式', en: 'EIGRP Packet Header',
      intro: ['EIGRP 头部之后是一串 TLV（类型-长度-值）结构，承载路由、参数、认证等信息。这种 TLV 设计让协议易于扩展。'],
      diagramTitle: 'EIGRP HEADER + TLV',
      diagramSub: 'IP 协议号 88 · 组播 224.0.0.10',
      maxBits: 32,
      rows: [
        R([['ver', 'Version', '1 B', 1, 0], ['opcode', 'Opcode', '1 B', 1, 1], ['cksum', 'Checksum', '2 B', 3, 2], ['flags', 'Flags', '4 B', 5, 5]]),
        R([['seq', 'Sequence', '4 B', 5, 3], ['ack', 'Ack', '4 B', 5, 3], ['asn', 'AS Number', '4 B', 5, 4]]),
        R([['tlv', 'TLV 列表', '变长', 12, 2]])
      ],
      legend: L([[0, '版本'], [1, '操作码'], [2, '校验与 TLV'], [3, '序列号'], [4, '自治系统号'], [5, '标志位']])
    },
    fields: [
      F(['ver', 'Version', '版本号', '1 B', '报文头', 0, 'EIGRP 版本号，经典实现为 4。', '版本 4', '标识协议版本']),
      F(['opcode', 'Opcode', '操作码', '1 B', '报文头', 1, '1=Update、2=Request、3=Query、4=Reply、5=Hello、6=IPX SAP。不同操作码完成邻居发现、路由更新与查询应答。', '1–6 六种操作', 'Hello 建邻 · Query/Reply 收敛']),
      F(['cksum', 'Checksum', '校验和', '2 B', '报文头', 2, '对整个 EIGRP 报文计算校验和。', '标准校验和', '检测传输损坏']),
      F(['flags', 'Flags', '标志位', '4 B', '报文头', 5, '0x00000001 表示 initiating（ initiating 新邻居关系），0x00000002 表示条件接收。', '首包置 initiating', '控制邻居建立流程']),
      F(['seq', 'Sequence', '序列号', '4 B', '报文头', 3, '可靠传输机制使用的序列号，保证更新按序送达。', '可靠传输序列号', '与 ACK 配对确认']),
      F(['ack', 'Ack', '确认号', '4 B', '报文头', 3, '对收到的可靠报文的确认号，0 表示本报文不含确认。', '0 表示无确认', '实现可靠组播']),
      F(['asn', 'AS Number', '自治系统号', '4 B', '报文头', 4, 'EIGRP 自治系统号，两端必须一致才能建立邻居。', '邻居必须匹配', '标识路由域']),
      F(['tlv', 'TLV 列表', '类型-长度-值', '变长', '载荷', 2, '一串 TLV 结构：0x0001 EIGRP 参数、0x0002 IP 内部路由、0x0003 IP 外部路由、0x0004 度量、0x0005 认证等。TLV 让协议可以平滑扩展新特性。', '类型 1–5 等', '扩展性好'])
    ],
    sections: [
      S('dual', '03', 'DUAL 算法与可行条件', 'DUAL Algorithm', ['DUAL（Diffusing Update Algorithm）保证无环路收敛。可行条件是：邻居通告的到某网络的距离（AD，通告距离）必须严格小于本地当前最优距离（FD，可行距离）。满足此条件的邻居成为可行后继（FS），是安全的无环备份。'], { table: T(['概念', '含义', '作用'], [['FD 可行距离', '当前最优路径总代价', '选路依据'], ['AD 通告距离', '邻居到目的的距离', '判断可行条件'], ['Successor 后继', '最优下一跳', '实际转发'], ['Feasible Successor', '满足可行条件的备份', '故障立即接管']]) }),
      S('metric', '04', '复合度量计算', 'Composite Metric', ['EIGRP 默认用带宽和延迟计算度量：metric = 256 × [(10⁷/最小带宽 kbps) + (总延迟 tens of μs)]。可靠性、负载、MTU 也可参与，但默认不启用。'], { callout: { title: '带宽取路径最小值', text: '公式中的带宽是路径上所有链路的最小带宽（瓶颈），延迟是路径延迟之和。K1–K5 是度量权重系数，默认 K1=K3=1、其余为 0，即只用带宽和延迟。' } }),
      S('query', '05', '查询与应答传播', 'Query & Reply', ['当失去后继且没有可行后继时，EIGRP 向所有邻居发 Query 询问是否有到该网络的路径，邻居逐级扩散并回 Reply。收到所有 Reply 后重新计算。这个过程叫「扩散计算」，范围受 Stub 区域限制。'], { table: T(['场景', '行为', '收敛速度'], [['有可行后继', '直接切换到 FS', '瞬间收敛'], ['无可行后继', '发 Query 扩散计算', '取决于查询范围'], ['Stub 路由器', '不转发 Query', '限制扩散范围']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['EIGRP 直接封装在 IP 报文中，不经过传输层。'], { stack: [{ label: 'L3 · EIGRP', names: 'EIGRP 报文 ← 当前协议 · IP 协议号 88' }, { label: 'L3 · 网络', names: 'IPv4 · 组播 224.0.0.10' }, { label: 'L2 · 链路', names: 'Ethernet · 可靠组播' }] })
    ],
    relatedNum: '07',
    related: REL([['OSPF', 'OSPF · 链路状态路由', 0], ['RIP', 'RIP · 距离矢量', 1], ['BGP', 'BGP · 域间路由', 2], ['IP', 'IP · 承载协议', 3]]),
    reference: 'Cisco EIGRP · RFC 7868'
  },
  {
    file: 'vrrp.html', abbr: 'VRRP', titleCn: '虚拟路由冗余协议',
    eyebrow: 'Virtual Router Redundancy Protocol · RFC 5798',
    crumb: 'TCP/IP SUITE / LAYER 3 / VRRP',
    tagline: '把多台路由器伪装成一台默认网关。主用故障时备用无缝接管，终端完全无感知。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 5798'], ['发布', '1998 年'], ['承载', 'IP 协议号 112'], ['组播地址', '224.0.0.18']],
    overview: {
      paras: [
        '终端通常只配一个默认网关，网关宕机就会导致整网段断网。VRRP 把一组路由器组成「虚拟路由器」，共享一个虚拟 IP（VIP）和虚拟 MAC。终端把网关指向 VIP，实际由组内的主用路由器（Master）转发。',
        'Master 周期性发送通告（默认 1 秒）宣告自己还活着。Backup 若连续多个周期收不到通告，就认为 Master 失效，按优先级选举新的 Master 并接管 VIP——切换对终端透明，因为 ARP 中的网关 MAC 没变。'
      ],
      callout: { title: '虚拟 MAC 让切换更平滑', text: '虚拟路由器使用固定格式的 MAC（00-00-5E-00-01-{VRID}）。即使 Master 更换，终端 ARP 缓存里的网关 MAC 仍是同一个，无需刷新 ARP 即可继续通信，这就是 VRRP 切换快的关键。' }
    },
    format: {
      title: 'VRRP 通告报文格式', en: 'VRRP Advertisement',
      intro: ['VRRPv3 通告报文简洁紧凑：版本、类型、虚拟路由器 ID、优先级和若干虚拟 IP 地址。'],
      diagramTitle: 'VRRP ADVERTISEMENT · V3',
      diagramSub: 'IP 协议号 112 · 组播 224.0.0.18',
      maxBits: 32,
      rows: [
        R([['ver', 'Version', '4 bit', 2, 0], ['type', 'Type', '4 bit', 2, 1], ['vrid', 'Virtual Rtr ID', '8 bit', 4, 2], ['prio', 'Priority', '8 bit', 4, 3]]),
        R([['count', 'Count IP Addrs', '8 bit', 4, 2], ['intv', 'Adver Int', '8 bit', 4, 4], ['sum', 'Checksum', '16 bit', 6, 5], ['ips', 'IP Addresses', '变长', 12, 6]])
      ],
      legend: L([[0, '版本'], [1, '报文类型'], [2, '虚拟路由器与地址数'], [3, '优先级'], [4, '通告间隔'], [5, '校验和'], [6, '虚拟 IP 列表']])
    },
    fields: [
      F(['ver', 'Version', '版本号', '4 bit', '报文头', 0, 'VRRP 版本，v2=2（IPv4）、v3=3（可承载 IPv4/IPv6）。', 'v2 / v3', 'v3 支持 IPv6']),
      F(['type', 'Type', '类型', '4 bit', '报文头', 1, '固定为 1，表示通告报文。VRRP 只有一种报文类型。', '固定为 1', '仅通告一种报文']),
      F(['vrid', 'Virtual Rtr ID', '虚拟路由器 ID', '8 bit', '报文头', 2, '1–255，标识一个 VRRP 备份组。同一网段上不同备份组用不同 VRID 区分。', '1–255', '决定虚拟 MAC 末字节']),
      F(['prio', 'Priority', '优先级', '8 bit', '报文头', 3, '1–254，值大者优先成为 Master。255 保留给 IP 地址拥有者（VIP 就是接口真实地址时）。优先级 0 表示 Master 退出。', '1–254 · 255 拥有者', '可追踪接口自动降优先级']),
      F(['count', 'Count IP Addrs', 'IP 地址数量', '8 bit', '报文头', 2, '本通告携带的虚拟 IP 地址个数。一个 VRRP 组可映射多个 VIP。', '携带 VIP 的个数', '支持多 IP 冗余']),
      F(['intv', 'Adver Int', '通告间隔', '8 bit', '报文头', 4, '发送通告的间隔，单位厘秒（1/100 秒），默认 100 即 1 秒。v2 中单位为秒。', '默认 100 = 1 秒', 'v2 与 v3 单位不同']),
      F(['sum', 'Checksum', '校验和', '16 bit', '报文头', 5, '对 VRRP 报文计算的校验和。', '标准校验和', '检测报文损坏']),
      F(['ips', 'IP Addresses', '虚拟 IP 列表', '变长', '载荷', 6, '该备份组对应的一个或多个虚拟 IP 地址，每个 4 字节（IPv4）或 16 字节（IPv6）。终端把这些地址配置为默认网关。', '终端的默认网关地址', '与虚拟 MAC 绑定'])
    ],
    sections: [
      S('elect', '03', '选举与抢占', 'Election & Preempt', ['初始时所有路由器处于 Initialize，按优先级等待选举超时后转为 Backup。优先级最高者成为 Master。默认开启抢占（Preempt）：更高优先级的 Backup 加入后会抢占成为 Master；关闭抢占则可避免频繁切换。'], { table: T(['因素', '规则'], [['优先级', '1–254，大者优先'], ['IP 地址拥有者', '优先级 255，必为 Master'], ['地址比较', '优先级相同时 IP 大者优先'], ['抢占', '默认开启，可按需关闭']]) }),
      S('track', '04', '接口追踪与联动', 'Interface Tracking', ['VRRP 可追踪上行接口状态：当 Master 的上联链路故障时，自动降低自身优先级（默认减 10），让备用路由器抢占接管。这避免了「网关还活着但已无法转发」的黑洞问题。'], { callout: { title: '抢占延迟避免震荡', text: '接口波动时若立即抢占会造成反复切换。配置抢占延迟（Preempt Delay）让 Backup 等待一段时间再接管，确认故障稳定后才切换。' } }),
      S('compare', '05', '与 HSRP 的对比', 'VRRP vs HSRP', ['VRRP 是 IETF 开放标准（RFC 5798），HSRP 是 Cisco 专有协议。两者机制几乎相同：都用虚拟 IP + 虚拟 MAC、都靠优先级选举、都支持抢占与接口追踪。主要差异在报文格式、组播地址与状态机命名。'], { table: T(['方面', 'VRRP', 'HSRP'], [['标准化', 'IETF 开放标准', 'Cisco 专有'], ['组播地址', '224.0.0.18', '224.0.0.2 / 224.0.0.102'], ['状态', 'Initialize/Backup/Master', 'Init/Learn/Listen/Speak/Standby/Active'], ['默认通告', '1 秒', '3 秒']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['VRRP 直接封装在 IP 报文中。'], { stack: [{ label: 'L3 · VRRP', names: 'VRRP 通告 ← 当前协议 · IP 协议号 112' }, { label: 'L3 · 网络', names: 'IPv4 · 组播 224.0.0.18' }, { label: 'L2 · 链路', names: 'Ethernet · 虚拟 MAC 00-00-5E-00-01-XX' }] })
    ],
    relatedNum: '07',
    related: REL([['HSRP', 'HSRP · Cisco 同类协议', 0], ['IP', 'IP · 承载协议', 1], ['ARP', 'ARP · 网关地址解析', 2], ['BGP', 'BGP · 网关高可用场景', 3]]),
    reference: 'RFC 5798 · RFC 3768 (v2)'
  },
  {
    file: 'hsrp.html', abbr: 'HSRP', titleCn: '热备份路由协议',
    eyebrow: 'Hot Standby Router Protocol · Cisco',
    crumb: 'TCP/IP SUITE / LAYER 3 / HSRP',
    tagline: 'Cisco 的网关冗余协议。一组路由器共享虚拟网关，主用故障时备份秒级接管。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 3 层'], ['标准', 'Cisco 专有'], ['发布', '1994 年'], ['承载', 'UDP 端口 1985'], ['组播地址', '224.0.0.2 / 224.0.0.102']],
    overview: {
      paras: [
        'HSRP 与 VRRP 目标一致：为终端提供一个永不宕机的默认网关。多个路由器组成 HSRP 组，共享虚拟 IP 和虚拟 MAC（v1 为 00-00-0C-07-AC-{组号}），由一个 Active 路由器负责转发，一个 Standby 待命。',
        'Active 每 3 秒（默认）发送 Hello 报文。Standby 若 10 秒（默认 Hold 时间）收不到 Hello，就认为 Active 失效，升为 Active 并接管虚拟地址。整个切换过程对终端透明。'
      ],
      callout: { title: 'HSRP v1 与 v2', text: 'v1 用组播 224.0.0.2、虚拟 MAC 00-00-0C-07-AC-XX、组号 0–255；v2 改用 224.0.0.102、MAC 00-00-0C-09-FC-XX、组号 0–4095，并支持 IPv6 与更短的 Hello 计时器（毫秒级）。' }
    },
    format: {
      title: 'HSRP Hello 报文格式', en: 'HSRP Hello Packet',
      intro: ['HSRP 通过 UDP 1985 发送 Hello 报文，字段涵盖版本、操作码、状态、计时器、优先级与虚拟 IP。'],
      diagramTitle: 'HSRP HELLO · V1',
      diagramSub: 'UDP 1985 · 组播 224.0.0.2',
      maxBits: 32,
      rows: [
        R([['ver', 'Version', '1 B', 2, 0], ['opcode', 'Opcode', '1 B', 2, 1], ['state', 'State', '1 B', 2, 2], ['hello', 'Hellotime', '1 B', 2, 3]]),
        R([['hold', 'Holdtime', '1 B', 2, 3], ['prio', 'Priority', '1 B', 2, 4], ['group', 'Group', '1 B', 2, 5], ['reserved', 'Reserved', '1 B', 2, 6]]),
        R([['auth', 'Auth Data', '8 B', 8, 7], ['vip', 'Virtual IP', '4 B', 6, 2]])
      ],
      legend: L([[0, '版本'], [1, '操作码'], [2, '状态与虚拟 IP'], [3, '计时器'], [4, '优先级'], [5, '组号'], [6, '保留'], [7, '认证']])
    },
    fields: [
      F(['ver', 'Version', '版本号', '1 B', '报文头', 0, 'HSRP 版本，v1=1、v2=2。', 'v1 / v2', 'v2 支持 IPv6 与毫秒计时']),
      F(['opcode', 'Opcode', '操作码', '1 B', '报文头', 1, '0=Hello（通告）、1=Coup（抢占请求）、2=Resign（退出）。', 'Hello / Coup / Resign', '抢占时发 Coup']),
      F(['state', 'State', '状态', '1 B', '报文头', 2, '发送方当前状态：6=Active、8=Standby 等。', '6=Active · 8=Standby', '让邻居知道自己角色']),
      F(['hello', 'Hellotime', 'Hello 间隔', '1 B', '报文头', 3, '发送 Hello 的间隔，默认 3 秒。v2 可用毫秒级。', '默认 3 秒', '越小切换越快、开销越大']),
      F(['hold', 'Holdtime', '保持时间', '1 B', '报文头', 3, '判定 Active 失效的超时时间，默认 10 秒，通常为 Hello 的 3 倍多。', '默认 10 秒', '超时未收 Hello 则重选']),
      F(['prio', 'Priority', '优先级', '1 B', '报文头', 4, '0–255，默认 100，大者成为 Active。可追踪接口自动降低。', '默认 100', '用于选举 Active']),
      F(['group', 'Group', '组号', '1 B', '报文头', 5, 'HSRP 组编号，决定虚拟 MAC 末字节。v1 范围 0–255。', '0–255', '同网段可多组并存']),
      F(['reserved', 'Reserved', '保留字段', '1 B', '报文头', 6, '必须为 0。', '固定为 0', '预留扩展']),
      F(['auth', 'Auth Data', '认证数据', '8 B', '报文头', 7, '明文认证口令（v1 最多 8 字符）。v2 改用 MD5 认证。', 'v1 明文 · v2 MD5', '防止伪造 Hello']),
      F(['vip', 'Virtual IP', '虚拟 IP', '4 B', '载荷', 2, '备份组共享的虚拟网关地址，终端默认网关指向它。', '终端的默认网关', 'Active 故障时不变'])
    ],
    sections: [
      S('state', '03', '六种状态机', 'State Machine', ['HSRP 定义 Init、Learn、Listen、Speak、Standby、Active 六种状态。路由器从 Learn（学习虚拟 IP）开始，经 Listen（监听 Hello）、Speak（参与选举），最终成为 Standby 或 Active。'], { table: T(['状态', '行为'], [['Init', '接口刚启用，尚未确定虚拟 IP'], ['Learn', '等待 Active 的 Hello 学习虚拟 IP'], ['Listen', '监听 Hello，判断是否有 Active/Standby'], ['Speak', '发送 Hello，参与选举'], ['Standby', '次优者，监控 Active'], ['Active', '转发目的为虚拟 MAC 的流量']]) }),
      S('track', '04', '抢占与接口追踪', 'Preempt & Tracking', ['HSRP 默认不抢占（可通过 standby preempt 开启）。接口追踪让 Active 在上联故障时降低优先级，触发 Standby 抢占。配合抢占延迟使用可避免链路抖动导致的频繁切换。'], { callout: { title: '默认不抢占是历史设计', text: '与 VRRP 默认抢占不同，HSRP 默认关闭抢占：即使 Backup 优先级更高，也不会取代当前 Active。这种设计避免新加入的高优先级路由器引起不必要的切换，但需要时可用 preempt 命令开启。' } }),
      S('compare', '05', '与 VRRP 的对比', 'HSRP vs VRRP', ['HSRP 是 Cisco 私有协议，VRRP 是 IETF 开放标准。功能几乎等价，但 HSRP 状态机更复杂（六状态 vs 三状态），报文封装不同（UDP vs 直接 IP），默认计时器也不同。'], { table: T(['方面', 'HSRP', 'VRRP'], [['标准化', 'Cisco 专有', 'IETF RFC 5798'], ['封装', 'UDP 1985', 'IP 协议号 112'], ['默认 Hello', '3 秒', '1 秒'], ['状态数', '6 种', '3 种'], ['默认抢占', '关闭', '开启']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['HSRP 封装在 UDP 数据报中。'], { stack: [{ label: 'L7 · HSRP', names: 'HSRP Hello ← 当前协议 · UDP 1985' }, { label: 'L4 · 传输', names: 'UDP · 端口 1985' }, { label: 'L3 · 网络', names: 'IPv4 · 组播 224.0.0.2' }] })
    ],
    relatedNum: '07',
    related: REL([['VRRP', 'VRRP · 开放标准同类协议', 0], ['IP', 'IP · 承载协议', 1], ['ARP', 'ARP · 网关地址解析', 2], ['BGP', 'BGP · 网关冗余场景', 3]]),
    reference: 'Cisco HSRP · RFC 2281 (历史参考)'
  }
];

PAGES.forEach(p => {
  const out = { file: p.file, abbr: p.abbr, titleCn: p.titleCn, eyebrow: p.eyebrow, crumb: p.crumb, tagline: p.tagline, facts: p.facts, overview: p.overview, format: p.format, fields: p.fields, sections: p.sections, relatedNum: p.relatedNum, related: p.related, reference: p.reference };
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '-', p.fields.length, '字段');
});
