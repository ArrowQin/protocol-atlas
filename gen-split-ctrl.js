/* 拆分批次：网络控制协议 ICMPv6 / MLD / ESP / AH / IKEv2 */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'protocols', 'pages');
const C = ['#1f639e', '#25808e', '#74569c', '#a57322', '#2f7d5b', '#8396a9', '#a04444'];

const F = a => ({ key: a[0], name: a[1], zh: a[2], bits: a[3], group: a[4], color: C[a[5]], desc: a[6], points: [a[7], a[8]].filter(Boolean) });
const R = r => r.map(([key, name, bits, span, ci]) => ({ key, name, bits, span, color: C[ci] }));
const L = a => a.map(([ci, label]) => ({ color: C[ci], label }));
const REL = a => a.map(([abbr, label, ci]) => ({ abbr, label, color: C[ci] }));
const T = (head, rows) => ({ head, rows });
const S = (id, num, title, en, intro, extra) => Object.assign({ id, num, title, en, intro }, extra || {});

const PAGES = [
  {
    file: 'icmpv6.html', abbr: 'ICMPv6', titleCn: '互联网控制报文协议 v6',
    eyebrow: 'Internet Control Message Protocol for IPv6 · RFC 4443',
    crumb: 'TCP/IP SUITE / LAYER 3 / ICMPV6',
    tagline: 'IPv6 的控制台。邻居发现、路径 MTU、错误报告全靠它——它是 IPv6 能自动组网的关键。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 4443'], ['发布', '2006 年'], ['承载', 'IPv6 Next Header = 58'], ['核心用途', 'NDP · 错误报告 · PMTUD']],
    overview: {
      paras: [
        'ICMPv6 是 IPv6 体系中不可或缺的组成部分，功能远超 IPv4 的 ICMP。它承载错误报告（目的不可达、超时、参数问题）、诊断（Ping），以及<strong>邻居发现协议（NDP）</strong>——IPv6 无状态自动配置、地址解析、重复地址检测全靠 NDP 实现。',
        'NDP 用五种 ICMPv6 报文取代了 IPv4 的 ARP、DHCP 部分功能和路由器发现：RS（路由请求）、RA（路由通告）、NS（邻居请求）、NA（邻居通告）、Redirect（重定向）。它跑在组播上，比 ARP 广播更高效。'
      ],
      callout: { title: 'ICMPv6 不是可选组件', text: 'IPv6 主机必须完整实现 ICMPv6。没有它就无法做地址解析（无 ARP）、无法获得默认网关（无 DHCP 也能通过 RA 自动配置）、无法发现路径 MTU。IPv6 的即插即用正是建立在 ICMPv6 之上。' }
    },
    format: {
      title: 'ICMPv6 通用报文头', en: 'ICMPv6 Message Header',
      intro: ['所有 ICMPv6 报文共享 4 字节头部：Type 决定报文类别，Code 细化原因，Checksum 覆盖整个报文。'],
      diagramTitle: 'ICMPV6 HEADER · 32 BIT',
      diagramSub: 'IPv6 Next Header = 58',
      maxBits: 32,
      rows: [
        R([['type', 'Type', '8 bit', 8, 0], ['code', 'Code', '8 bit', 8, 1], ['cksum', 'Checksum', '16 bit', 16, 2]])
      ],
      legend: L([[0, '报文类型'], [1, '类型细化码'], [2, '校验和']])
    },
    fields: [
      F(['type', 'Type', '类型', '8 bit', '报文头', 0, '报文类型。最高位为 0 表示错误报文（1=目的不可达、2=包过大、3=超时、4=参数问题），为 1 表示信息报文（128=回显请求、129=回显应答、133–137=NDP 系列）。', '错误类 0–127 · 信息类 128–255', 'NDP 报文在 133–137']),
      F(['code', 'Code', '代码', '8 bit', '报文头', 1, '对 Type 的细化。如目的不可达（Type=1）的 Code 0=无路由、1=管理禁止、3=地址不可达、4=端口不可达。错误报文的 Code 语义由 Type 决定。', '细化错误原因', '不同 Type 下含义不同']),
      F(['cksum', 'Checksum', '校验和', '16 bit', '报文头', 2, '对 ICMPv6 头与载荷计算的校验和，伪首部包含 IPv6 源/目的地址、载荷长度与 Next Header。', '含 IPv6 伪首部', '检测报文损坏'])
    ],
    sections: [
      S('ndp', '03', '邻居发现协议 NDP', 'Neighbor Discovery', ['NDP 是 ICMPv6 最重要的应用。它通过五种报文完成地址解析（取代 ARP）、路由器发现（取代 DHCP 默认网关）、地址自动配置（SLAAC）与重复地址检测（DAD）。NDP 使用链路本地组播地址，避免 ARP 的广播风暴问题。'], { table: T(['报文', 'Type', '用途'], [['RS 路由请求', '133', '主机请求路由器通告'], ['RA 路由通告', '134', '路由器通告前缀与默认网关'], ['NS 邻居请求', '135', '解析邻居链路层地址'], ['NA 邻居通告', '136', '回应 NS 或主动通告'], ['Redirect 重定向', '137', '告知更优下一跳']]) }),
      S('errors', '04', '错误报文', 'Error Messages', ['ICMPv6 定义四类错误报文：目的不可达（Type 1）、包过大（Type 2，PMTUD 的核心）、超时（Type 3，TTL 耗尽）、参数问题（Type 4）。错误报文载荷中包含触发错误的原始 IPv6 报文的前若干字节，便于发送方定位。'], { callout: { title: 'PTB 支撑路径 MTU 发现', text: '当包超过链路 MTU 时，路由器回 Type=2「包过大」并携带可用 MTU 值。发送方据此调整包大小，避免分片——IPv6 中间路由器不分片，PMTUD 完全依赖 ICMPv6。' } }),
      S('slaac', '05', '无状态地址自动配置', 'SLAAC', ['主机收到 RA 后，取其中的网络前缀，结合自己的接口标识（EUI-64 或随机值）自动生成全球单播地址。地址生成后先做 DAD：发 NS 询问是否有人使用，无应答才启用。整个过程无需 DHCP 服务器。'], { table: T(['步骤', '动作'], [['1', '主机发 RS 请求配置'], ['2', '路由器发 RA 携带前缀'], ['3', '主机组合前缀 + 接口标识'], ['4', 'DAD 检测地址冲突'], ['5', '无冲突则启用地址']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['ICMPv6 直接封装在 IPv6 报文中。'], { stack: [{ label: 'L3 · ICMPv6', names: 'ICMPv6 报文 ← 当前协议 · Next Header 58' }, { label: 'L3 · 网络', names: 'IPv6 · 组播 ff02::1/2' }, { label: 'L2 · 链路', names: 'Ethernet · 邻居发现' }] })
    ],
    relatedNum: '07',
    related: REL([['IPv6', 'IPv6 · 承载协议', 0], ['MLD', 'MLD · 组播成员管理', 1], ['ICMP', 'ICMP · IPv4 对应协议', 2], ['NDP', 'NDP · 邻居发现', 3], ['DHCP', 'DHCP · 有地址分配对比', 4]]),
    reference: 'RFC 4443 · RFC 4861 (NDP) · RFC 4862 (SLAAC)'
  },
  {
    file: 'mld.html', abbr: 'MLD', titleCn: '组播监听发现协议',
    eyebrow: 'Multicast Listener Discovery · RFC 3810',
    crumb: 'TCP/IP SUITE / LAYER 3 / MLD',
    tagline: 'IPv6 组播的成员管理机制。主机告诉路由器「我要听哪个组」，路由器才知道往哪转发组播。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 3810'], ['发布', '2004 年'], ['承载', 'ICMPv6 类型 130–143'], ['版本', 'MLDv1 / MLDv2']],
    overview: {
      paras: [
        'MLD 是 IPv6 网络上管理组播成员的标准协议，功能对应 IPv4 的 IGMP。主机用 MLD 向本地路由器声明希望加入的组播组，路由器据此维护每张接口的组成员表，只向有成员的链路转发组播流量。',
        'MLD 直接构建在 ICMPv6 之上（Type 130–143），使用链路本地组播地址。MLDv2 增加了源过滤能力（INCLUDE/EXCLUDE 模式），主机可以精确声明「只接收来自某些源的组播」。'
      ],
      callout: { title: 'MLD 与 IGMP 的关键差异', text: 'MLD 基于 ICMPv6 而非直接封装 IP，使用 IPv6 组播地址（ff02:: 链路本地），并借助 ICMPv6 的校验和与扩展头机制。概念上与 IGMPv2/v3 一一对应，但报文格式是 ICMPv6 风格。' }
    },
    format: {
      title: 'MLDv2 报告报文格式', en: 'MLDv2 Report Message',
      intro: ['MLDv2 报告包含若干组播地址记录，每条记录声明对某个组的订阅状态与源过滤模式。'],
      diagramTitle: 'MLDV2 REPORT',
      diagramSub: 'ICMPv6 Type 143 · 组播地址记录',
      maxBits: 32,
      rows: [
        R([['type', 'Type', '8 bit', 4, 0], ['reserved', 'Reserved', '8 bit', 4, 5], ['cksum', 'Checksum', '16 bit', 8, 1]]),
        R([['nrg', 'Nr of Group Records', '16 bit', 6, 2], ['reserved2', 'Reserved', '16 bit', 6, 5]]),
        R([['record', '组播地址记录', '变长', 18, 3]])
      ],
      legend: L([[0, '报文类型'], [1, '校验和'], [2, '记录数量'], [3, '组播地址记录'], [5, '保留字段']])
    },
    fields: [
      F(['type', 'Type', '类型', '8 bit', '报文头', 0, 'MLDv2 报告为 143。其他类型：130=MLDv1 查询、131=v1 报告、132=v1 离开、133=v2 查询。', '143 = v2 报告', '基于 ICMPv6 类型空间']),
      F(['cksum', 'Checksum', '校验和', '16 bit', '报文头', 1, 'ICMPv6 校验和，含 IPv6 伪首部。', 'ICMPv6 风格校验和', '伪首部含源目的地址']),
      F(['nrg', 'Group Records', '记录数量', '16 bit', '报文头', 2, '本报告中携带的组播地址记录条数。一个报告可以同时声明多个组的订阅状态。', '可携带多条记录', '批量报告减少报文数']),
      F(['record', 'Multicast Address Record', '组播地址记录', '变长', '载荷', 3, '每条记录包含记录类型（当前状态/过滤模式改变/源列表改变）、组播地址与源地址列表。记录类型决定路由器如何更新组成员状态。', '记录类型 + 组地址 + 源列表', '支持源过滤 INCLUDE/EXCLUDE']),
      F(['reserved', 'Reserved', '保留', '16 bit', '报文头', 5, 'MLD 报文头中的保留字段，必须置 0。接收端忽略该字段。', '恒为 0', '协议扩展预留']),
      F(['reserved2', 'Reserved', '保留', '16 bit', '报文头', 5, 'MLD 报文头的第二个保留字段，同样必须置 0。', '恒为 0', '协议扩展预留'])
    ],
    sections: [
      S('query', '03', '查询与报告机制', 'Query & Report', ['路由器周期性发送组播地址查询（Type 133）询问链路上有哪些组播组有成员。主机在随机延时后回报告，避免多台主机同时响应冲突。MLDv1 还定义离开报文（Type 132），主机退出组时主动通告。'], { table: T(['报文', '方向', '用途'], [['Query 133', '路由器→主机', '查询组成员'], ['Report 143', '主机→路由器', '报告订阅状态'], ['Done 132', '主机→路由器', 'MLDv1 离开组']]) }),
      S('filter', '04', '源过滤模式', 'Source Filtering', ['MLDv2 支持 INCLUDE 和 EXCLUDE 两种过滤模式：INCLUDE 表示只接收指定源的组播，EXCLUDE 表示接收除指定源外的所有组播。这让主机可以精确控制组播来源，避免接收不需要的流量。'], { callout: { title: '报告聚合减少开销', text: 'MLDv2 主机会合并多个组的订阅状态到一个报告里，并用随机延时错开响应。路由器只需按记录类型增量更新状态，不必每次全量重算组成员表。' } }),
      S('compare', '05', '与 IGMP 的对应', 'MLD vs IGMP', ['MLD 与 IGMP 在设计上高度对应：MLDv1≈IGMPv2、MLDv2≈IGMPv3。差别主要在承载方式——MLD 是 ICMPv6 的一部分，IGMP 直接封装在 IPv4 中。'], { table: T(['IPv4', 'IPv6', '功能'], [['IGMPv1', 'MLDv1', '基本查询报告'], ['IGMPv2', 'MLDv1', '离开报文'], ['IGMPv3', 'MLDv2', '源过滤']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['MLD 作为 ICMPv6 的一类报文承载。'], { stack: [{ label: 'L3 · MLD', names: 'MLD 报文 ← 当前协议 · ICMPv6 143' }, { label: 'L3 · 网络', names: 'ICMPv6 · IPv6 组播 ff02::' }, { label: 'L2 · 链路', names: 'Ethernet · 组播 MAC 映射' }] })
    ],
    relatedNum: '07',
    related: REL([['ICMPv6', 'ICMPv6 · 承载协议', 0], ['IPv6', 'IPv6 · 网络层', 1], ['IGMP', 'IGMP · IPv4 对应协议', 2], ['RTP', 'RTP · 组播媒体应用', 3]]),
    reference: 'RFC 3810 · RFC 4604 (SSM)'
  },
  {
    file: 'esp.html', abbr: 'ESP', titleCn: '封装安全载荷',
    eyebrow: 'Encapsulating Security Payload · RFC 4303',
    crumb: 'TCP/IP SUITE / LAYER 3 / ESP',
    tagline: 'IPsec 的加密主力。把数据装进加密信封，同时提供机密性、完整性与防重放。',
    facts: [['协议族', 'IPsec'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 4303'], ['发布', '2005 年'], ['承载', 'IP 协议号 50'], ['服务', '加密 · 认证 · 防重放']],
    overview: {
      paras: [
        'ESP 是 IPsec 中真正负责数据保护的协议。它把上层数据（或整个 IP 包）加密后封装，附加序列号防重放，并用 HMAC 校验完整性。与只做认证的 AH 不同，ESP 提供<strong>机密性</strong>——这是绝大多数 VPN 场景的核心需求。',
        'ESP 有传输模式和隧道模式两种：传输模式只加密传输层载荷，IP 头保持明文，适合主机到主机；隧道模式把整个原始 IP 包加密后套上新的 IP 头，适合网关到网关的站点互联。'
      ],
      callout: { title: 'SPI 定位安全关联', text: 'ESP 头里的 SPI（安全参数索引）与目的 IP、安全协议一起唯一确定一条 SA（Security Association）。接收方靠 SPI 查到对应的加密算法、密钥与序列号窗口，才能正确解密验证。' }
    },
    format: {
      title: 'ESP 报文格式', en: 'ESP Packet Format',
      intro: ['ESP 由固定头部（SPI + 序列号）、加密载荷和尾部认证数据组成。密文部分覆盖载荷与尾部，认证覆盖从头到尾。'],
      diagramTitle: 'ESP PACKET',
      diagramSub: 'IP 协议号 50 · 传输 / 隧道模式',
      maxBits: 32,
      rows: [
        R([['spi', 'SPI', '32 bit', 10, 0], ['seq', 'Sequence Number', '32 bit', 12, 1]]),
        R([['payload', 'Payload', '变长', 16, 2]]),
        R([['pad', 'Padding', '变长', 7, 4], ['padlen', 'Pad Length', '8 bit', 4, 4], ['next', 'Next Header', '8 bit', 4, 3]]),
        R([['icv', 'Authentication Data', '变长', 32, 5]])
      ],
      legend: L([[0, '安全参数索引'], [1, '防重放序列号'], [2, '加密载荷'], [3, '下一头部'], [4, '填充'], [5, '完整性校验值']])
    },
    fields: [
      F(['spi', 'SPI', '安全参数索引', '32 bit', 'ESP 头', 0, '目的 IP + 安全协议（ESP=50）+ SPI 三元组唯一标识一条 SA。接收方据此找到解密所需的密钥与算法。', '32 bit · 定位 SA', '唯一标识安全关联']),
      F(['seq', 'Sequence Number', '序列号', '32 bit', 'ESP 头', 1, '发送方递增的计数器，从 1 开始。接收方维护滑动窗口检测重放攻击：窗口内的包按序列号查重，重复包丢弃。', '递增计数 · 防重放', '滑动窗口检测重放']),
      F(['payload', 'Encrypted Payload', '加密载荷', '变长', '密文', 2, '被加密的上层数据。传输模式下是 TCP/UDP 段，隧道模式下是完整 IP 包。加密算法常用 AES-GCM、AES-CBC、ChaCha20。', '传输模式=传输段 · 隧道模式=整包', '机密性核心']),
      F(['pad', 'Padding', '填充', '变长', 'ESP 尾', 4, '填充字节让密文长度满足分组密码的块对齐要求（如 AES 的 16 字节），也可隐藏真实载荷长度提供流量分析防护。', '满足块对齐', '可混淆真实长度']),
      F(['padlen', 'Pad Length', '填充长度', '8 bit', 'ESP 尾', 4, '指示填充字节数，接收方据此去除填充。', '0–255 字节', '解密后去除填充']),
      F(['next', 'Next Header', '下一头部', '8 bit', 'ESP 尾', 3, '指明被封装的协议类型：传输模式下是 TCP(6)/UDP(17)，隧道模式下是 IPv4(4)/IPv6(41)。', 'TCP/UDP/IPv4/IPv6', '加密但不在明文头里']),
      F(['icv', 'Authentication Data', '认证数据', '变长', '认证尾', 5, 'HMAC 校验值（ICV），覆盖从 SPI 到 ESP 尾的整个报文。验证数据未被篡改。GCM 等 AEAD 模式下认证与加密一体完成。', 'HMAC / AEAD 标签', '覆盖整个 ESP 报文'])
    ],
    sections: [
      S('mode', '03', '传输模式与隧道模式', 'Transport vs Tunnel', ['传输模式把 ESP 插在 IP 头与传输层之间，只加密 TCP/UDP 载荷，IP 头明文可见——适合主机间通信。隧道模式把整个原始 IP 包加密后作为载荷，外加新的 IP 头——适合安全网关间建立加密隧道。'], { table: T(['方面', '传输模式', '隧道模式'], [['加密范围', '仅传输层载荷', '整个原始 IP 包'], ['IP 头', '原头明文', '新增外层 IP 头'], ['典型场景', '主机到主机', '网关到网关（站点互联）'], ['开销', '较小', '较大（多一层 IP 头）']]) }),
      S('sa', '04', '安全关联 SA', 'Security Association', ['SA 是 IPsec 的单向安全"连接"，规定加密算法、密钥、认证算法、序列号与生存期。一条双向通信需要两条 SA。SA 由 IKE 自动协商建立，也可手工配置。SPI 是 SA 在接收方的索引。'], { callout: { title: 'SA 是单向的', text: 'A→B 和 B→A 各有独立的 SA，各自的 SPI、密钥与序列号。IKE 协商时一次性建立一对 SA（称为 SA 束），分别保护两个方向的数据流。' } }),
      S('replay', '05', '防重放与 AEAD', 'Anti-replay & AEAD', ['序列号配合滑动窗口防重放：接收方维护一个窗口，窗口内已收到的序列号记录在 bitmap 中，重复的直接丢弃，超窗的按策略处理。现代 ESP 多用 AES-GCM 等 AEAD 模式，把加密和认证合并，效率更高且避免"先解密后认证"的安全隐患。'], { table: T(['机制', '作用'], [['序列号 + 滑动窗口', '检测并重放'], ['HMAC', '独立完整性校验'], ['AEAD（GCM/ChaCha20）', '加密认证一体'], ['生命期（时间/字节数）', '触发 SA 重协商']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['ESP 直接封装在 IP 中。'], { stack: [{ label: 'L3 · ESP', names: 'ESP 头 + 密文 ← 当前协议 · IP 50' }, { label: 'L3 · 网络', names: 'IPv4/IPv6 · 外层 IP 头' }, { label: 'L2 · 链路', names: 'Ethernet · 承载' }] })
    ],
    relatedNum: '07',
    related: REL([['IPsec', 'IPsec · 协议族', 0], ['AH', 'AH · 仅认证组件', 1], ['IKEv2', 'IKEv2 · 密钥协商', 2], ['WireGuard', 'WireGuard · 现代 VPN', 3], ['TLS', 'TLS · 传输层加密对比', 4]]),
    reference: 'RFC 4303 · RFC 8221 (算法)'
  },
  {
    file: 'ah.html', abbr: 'AH', titleCn: '认证头',
    eyebrow: 'Authentication Header · RFC 4302',
    crumb: 'TCP/IP SUITE / LAYER 3 / AH',
    tagline: 'IPsec 的认证组件。不加密数据，但确保数据来源可信、未被篡改。',
    facts: [['协议族', 'IPsec'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 4302'], ['发布', '2005 年'], ['承载', 'IP 协议号 51'], ['服务', '完整性 · 来源认证 · 防重放']],
    overview: {
      paras: [
        'AH 为 IP 数据报提供无连接完整性、数据来源认证与防重放保护，但<strong>不提供机密性</strong>——数据以明文传输。它用 HMAC 对整个 IP 包（包括 IP 头中不变的字段）计算认证值，任何篡改都会被发现。',
        'AH 与 ESP 的区别在于认证范围：ESP 只认证 ESP 头之后的载荷，AH 的认证范围覆盖整个 IP 包（含源/目的地址等头部字段）。这使 AH 能防止 IP 头被篡改，但也导致它与 NAT 冲突——NAT 修改 IP 地址会使 AH 校验失败。'
      ],
      callout: { title: '为什么 AH 很少用', text: '现实网络中 NAT 无处不在，而 AH 认证覆盖 IP 地址字段，经过 NAT 后校验必然失败。加上 ESP 也能提供认证，AH 的独立价值有限，现代 IPsec 部署几乎都用 ESP（可加 NULL 加密实现纯认证）。' }
    },
    format: {
      title: 'AH 报文格式', en: 'Authentication Header',
      intro: ['AH 头结构紧凑：下一头部、载荷长度、保留、SPI、序列号与认证数据。'],
      diagramTitle: 'AH HEADER',
      diagramSub: 'IP 协议号 51 · 认证覆盖整个 IP 包',
      maxBits: 32,
      rows: [
        R([['next', 'Next Header', '8 bit', 4, 0], ['len', 'Payload Len', '8 bit', 4, 1], ['reserved', 'Reserved', '16 bit', 8, 5]]),
        R([['spi', 'SPI', '32 bit', 10, 2], ['seq', 'Sequence Number', '32 bit', 10, 3]]),
        R([['icv', 'Authentication Data', '变长', 32, 4]])
      ],
      legend: L([[0, '下一头部'], [1, '载荷长度'], [2, '安全参数索引'], [3, '序列号'], [4, '认证数据'], [5, '保留']])
    },
    fields: [
      F(['next', 'Next Header', '下一头部', '8 bit', 'AH 头', 0, '标识 AH 之后的协议类型：传输模式下是 TCP/UDP，隧道模式下是 IPv4/IPv6。', 'TCP/UDP/IP', '紧跟 AH 头的协议']),
      F(['len', 'Payload Len', '载荷长度', '8 bit', 'AH 头', 1, 'AH 头长度，以 32 位字为单位减 2。认证数据长度可变，因此头长也可变。', '以 4 字节字计', '认证数据变长']),
      F(['reserved', 'Reserved', '保留字段', '16 bit', 'AH 头', 5, '必须为 0。', '固定为 0', '预留扩展']),
      F(['spi', 'SPI', '安全参数索引', '32 bit', 'AH 头', 2, '与目的 IP、协议号 51 一起标识 SA。接收方据此选择认证算法与密钥。', '定位 AH 安全关联', '与 ESP 的 SPI 空间独立']),
      F(['seq', 'Sequence Number', '序列号', '32 bit', 'AH 头', 3, '递增计数器，用于防重放检测，机制与 ESP 相同。', '递增 · 防重放', '滑动窗口查重']),
      F(['icv', 'Authentication Data', '认证数据', '变长', '认证尾', 4, 'HMAC 计算出的完整性校验值（ICV / MAC）。AH 的认证范围覆盖整个 IP 包，包括 IP 头中传输时不改变的字段。', '覆盖整个 IP 包', '含源目的地址等头字段'])
    ],
    sections: [
      S('scope', '03', '认证范围', 'Authentication Scope', ['AH 的 ICV 覆盖整个 IP 数据报，包括 IP 头。但 IP 头中会在传输中改变的字段（TTL、校验和、分片标志、选项）被置零后再计算，否则正常路由就会被误判为篡改。这叫"可变字段置零"规则。'], { table: T(['IP 头字段', '认证时处理'], [['版本、长度、源/目的地址', '参与认证'], ['TTL、Hop Limit', '置零'], ['头校验和', '置零'], ['分片标志与偏移', '置零']]) }),
      S('nat', '04', '与 NAT 的冲突', 'AH & NAT', ['NAT 会修改 IP 源/目的地址与端口，而 AH 认证覆盖这些字段。经过 NAT 后，接收方计算的 ICV 与发送方不符，认证失败。这是 AH 在 NAT 环境下无法工作的根本原因，也是它被 ESP 取代的主要理由。'], { callout: { title: 'ESP 不受此限', text: 'ESP 的认证只覆盖 ESP 头之后的载荷，不认证外层 IP 头，因此能穿过 NAT（配合 NAT-T 的 UDP 封装更是彻底解决端口映射问题）。这就是实际部署几乎全用 ESP 的原因。' } }),
      S('compare', '05', 'AH 与 ESP 对比', 'AH vs ESP', ['AH 提供认证但不加密，认证范围含 IP 头；ESP 提供加密与认证，认证范围不含外层 IP 头。两者可单独使用，也可嵌套组合，但现代实践基本只用 ESP。'], { table: T(['能力', 'AH', 'ESP'], [['机密性（加密）', '不支持', '支持'], ['完整性认证', '支持 · 含 IP 头', '支持 · 不含外层头'], ['防重放', '支持', '支持'], ['穿透 NAT', '不支持', '支持（NAT-T）'], ['IP 协议号', '51', '50']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['AH 直接封装在 IP 中。'], { stack: [{ label: 'L3 · AH', names: 'AH 头 ← 当前协议 · IP 协议号 51' }, { label: 'L3 · 网络', names: 'IPv4/IPv6 · IP 头' }, { label: 'L2 · 链路', names: 'Ethernet · 承载' }] })
    ],
    relatedNum: '07',
    related: REL([['IPsec', 'IPsec · 协议族', 0], ['ESP', 'ESP · 加密组件', 1], ['IKEv2', 'IKEv2 · 密钥协商', 2], ['NAT', 'NAT · 地址转换冲突', 3]]),
    reference: 'RFC 4302 · RFC 4301 (IPsec 架构)'
  },
  {
    file: 'ikev2.html', abbr: 'IKEv2', titleCn: '互联网密钥交换 v2',
    eyebrow: 'Internet Key Exchange v2 · RFC 7296',
    crumb: 'TCP/IP SUITE / LAYER 5 / IKEV2',
    tagline: 'IPsec 的协商大脑。自动建立安全关联、交换密钥，让 VPN 不用手工配置密钥。',
    facts: [['协议族', 'IPsec'], ['OSI 层次', '第 5 层'], ['标准', 'RFC 7296'], ['发布', '2014 年'], ['承载', 'UDP 端口 500 / 4500'], ['交换', 'IKE_SA + CREATE_CHILD_SA']],
    overview: {
      paras: [
        'IKEv2 负责在 IPsec 通信双方之间自动协商安全关联（SA）：认证对端身份、协商加密算法、通过 DH 交换生成会话密钥。没有 IKE，IPsec 的密钥就得手工配置，无法大规模部署。',
        'IKEv2 相比 v1 大幅简化：初始交换只需两个往返（4 条报文）就能建立 IKE SA 和第一个 Child SA，而 IKEv1 需要 6–9 条报文。它还内建 NAT 穿越（UDP 4500）、死对端检测（DPD）与完整性检查，更适合移动场景。'
      ],
      callout: { title: 'MOBIKE 让移动更顺畅', text: 'IKEv2 的 MOBIKE 扩展允许 VPN 客户端在 IP 地址变化时（如 Wi-Fi 切蜂窝）保持隧道不中断，只需更新 IKE SA 的地址信息，无需重新协商——这是手机 VPN 体验好的关键。' }
    },
    format: {
      title: 'IKEv2 报文头格式', en: 'IKEv2 Message Header',
      intro: ['IKEv2 报文由固定头部与若干载荷（Payload）组成。头部含 SPI、版本、交换类型与消息 ID。'],
      diagramTitle: 'IKEV2 HEADER',
      diagramSub: 'UDP 500 · NAT-T 时 4500',
      maxBits: 32,
      rows: [
        R([['ispi', 'Initiator SPI', '8 B', 12, 0], ['rspi', 'Responder SPI', '8 B', 12, 1]]),
        R([['ver', 'Version', '1 B', 2, 2], ['flags', 'Flags', '1 B', 2, 5], ['exchange', 'Exchange Type', '1 B', 2, 3], ['reserved', 'Reserved', '1 B', 2, 5]]),
        R([['msgid', 'Message ID', '4 B', 7, 4], ['len', 'Length', '4 B', 7, 2]]),
        R([['payloads', 'Payloads', '变长', 32, 6]])
      ],
      legend: L([[0, '发起方 SPI'], [1, '响应方 SPI'], [2, '版本与长度'], [3, '交换类型'], [4, '消息 ID'], [5, '标志与保留'], [6, '协商载荷']])
    },
    fields: [
      F(['ispi', 'Initiator SPI', '发起方 SPI', '8 B', '报文头', 0, '发起方生成的 64 位 Cookie，标识 IKE SA。与响应方 SPI 一起唯一确定一条 IKE 安全关联。', '64 位 · IKE SA 标识', '与响应 SPI 配对']),
      F(['rspi', 'Responder SPI', '响应方 SPI', '8 B', '报文头', 1, '响应方生成的 64 位 Cookie。初始请求中此字段为 0，响应方回复后填入。', '初始请求为 0', '响应后确定']),
      F(['ver', 'Version', '版本', '1 B', '报文头', 2, '高 4 位主版本、低 4 位次版本，IKEv2 为 2.0。', '2.0', 'IKEv1 不兼容']),
      F(['flags', 'Flags', '标志位', '1 B', '报文头', 5, '最高位 I=1 表示发起方（Initiator），最低位 V=1 表示版本协商响应。', 'I 位标识发起方', 'V 位用于版本协商']),
      F(['exchange', 'Exchange Type', '交换类型', '1 B', '报文头', 3, '33=IKE_SA_INIT、34=IKE_AUTH、35=CREATE_CHILD_SA、36=INFORMATIONAL。不同交换完成 SA 建立、认证、密钥更新与状态维护。', '33–36 四种交换', '两往返完成初始建立']),
      F(['msgid', 'Message ID', '消息 ID', '4 B', '报文头', 4, '标识同一 IKE SA 内的消息序号，用于匹配请求与响应、检测重放。', '请求响应配对', '防重放检测']),
      F(['len', 'Length', '报文长度', '4 B', '报文头', 2, '整个 IKE 报文的长度，含头与所有载荷。', '总字节长度', '载荷边界依据']),
      F(['payloads', 'Payloads', '协商载荷', '变长', '载荷', 6, '串接的载荷链：SA（安全关联提议）、KE（DH 密钥交换）、N（Nonce）、ID（身份）、AUTH（认证）、TS（流量选择子）等。每个载荷有 Next Payload 字段串成链。', 'SA/KE/Nonce/ID/AUTH/TS', '载荷链式组织']),
      F(['reserved', 'Reserved', '保留', '8 bit', '报文头', 5, 'IKEv2 头中的保留字段，必须置 0。接收端忽略。', '恒为 0', '协议扩展预留'])
    ],
    sections: [
      S('exchange', '03', '初始交换流程', 'Initial Exchanges', ['IKEv2 建立隧道只需两个往返：第一个往返 IKE_SA_INIT 协商加密算法、做 DH 交换生成共享密钥；第二个往返 IKE_AUTH 认证对端身份并建立第一个 Child SA（承载 ESP/AH）。之后用 CREATE_CHILD_SA 增删 SA、用 INFORMATIONAL 做 DPD 与通知。'], { table: T(['往返', '交换', '完成内容'], [['1', 'IKE_SA_INIT', '算法协商、DH 交换、Nonce'], ['2', 'IKE_AUTH', '身份认证、建立 Child SA'], ['后续', 'CREATE_CHILD_SA', '新增/更新 SA 与密钥'], ['后续', 'INFORMATIONAL', 'DPD、删除 SA、通知']]) }),
      S('auth', '04', '认证方式', 'Authentication', ['IKEv2 支持预共享密钥（PSK）、数字证书（RSA/ECDSA）与 EAP 认证。认证用 AUTH 载荷中的签名或 MAC 证明身份，同时验证整个初始交换的完整性——防止中间人篡改 DH 公钥。'], { callout: { title: 'NAT-T 用 UDP 4500', text: '检测到路径上有 NAT 时，IKE 从 UDP 500 切到 UDP 4500，并给 ESP 包加一层 UDP 封装。这样 NAT 能正常做端口映射，ESP 流量得以穿越。IKEv2 还用 UDP 封装的 keepalive 维持 NAT 映射。' } }),
      S('rekey', '05', '密钥更新与 MOBIKE', 'Rekey & MOBIKE', ['SA 有生存期（时间或流量），到期前用 CREATE_CHILD_SA 重新协商密钥（rekey），保证前向保密。MOBIKE 扩展让客户端 IP 变化时无需重建隧道，只更新 IKE SA 的地址与端口。'], { table: T(['特性', '作用'], [['PFS 完美前向保密', '每次 rekey 做新 DH 交换'], ['DPD 死对端检测', '通过 INFORMATIONAL 探活'], ['MOBIKE', 'IP 变化时保持隧道'], ['NAT-T', 'UDP 4500 封装穿透 NAT']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['IKEv2 用 UDP 承载。'], { stack: [{ label: 'L7 · IKEv2', names: 'IKEv2 报文 ← 当前协议 · UDP 500' }, { label: 'L4 · 传输', names: 'UDP · 500 / 4500 (NAT-T)' }, { label: 'L3 · 网络', names: 'IPv4/IPv6 · 协商 ESP SA' }] })
    ],
    relatedNum: '07',
    related: REL([['IPsec', 'IPsec · 协议族', 0], ['ESP', 'ESP · 被协商的数据协议', 1], ['AH', 'AH · 被协商的认证协议', 2], ['NAT', 'NAT · NAT-T 穿越场景', 3], ['TLS', 'TLS · 另一密钥协商体系', 4]]),
    reference: 'RFC 7296 · RFC 4555 (MOBIKE) · RFC 3947 (NAT-T)'
  }
];

PAGES.forEach(p => {
  const out = { file: p.file, abbr: p.abbr, titleCn: p.titleCn, eyebrow: p.eyebrow, crumb: p.crumb, tagline: p.tagline, facts: p.facts, overview: p.overview, format: p.format, fields: p.fields, sections: p.sections, relatedNum: p.relatedNum, related: p.related, reference: p.reference };
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '-', p.fields.length, '字段');
});
