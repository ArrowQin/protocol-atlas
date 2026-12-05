/* L2 拆分批次 B：MSTP / LACP / LLDP / CDP
 * 紧凑定义 → protocols/pages/*.json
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
    file: 'mstp.html', abbr: 'MSTP', titleCn: '多生成树协议',
    eyebrow: 'Multiple Spanning Tree Protocol · IEEE 802.1s',
    crumb: 'TCP/IP SUITE / LAYER 2 / MSTP',
    tagline: 'STP 一棵树管所有 VLAN，浪费链路；MSTP 把 VLAN 映射到多个实例，每个实例一棵树，冗余链路也能跑流量。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 2 层'], ['标准', 'IEEE 802.1s'], ['发布', '2002 年'], ['基础', 'RSTP 快速收敛'], ['核心概念', 'MST 域 · VLAN 到实例映射']],
    overview: {
      paras: [
        'STP/RSTP 全网只有一棵生成树，所有 VLAN 共享同一条转发路径——被阻塞的链路对任何 VLAN 都不能用，带宽浪费严重。MSTP 引入「多生成树实例」：把多个 VLAN 映射到一个实例（MSTI），每个实例独立计算生成树。',
        '这样不同 VLAN 组可以走不同路径：VLAN 10–20 走链路 A，VLAN 30–40 走链路 B，互为备份又都能承载流量，实现负载均衡。MSTP 基于 RSTP 的 P/A 机制，因此保留秒级收敛能力。'
      ],
      callout: { title: 'MST 域必须配置一致', text: '同一 MST 域内的所有交换机必须配置相同的域名、修订级别和 VLAN→实例映射表。配置不一致会被视为不同域，域间链路退化为 CST（公共生成树），失去多实例优势。' }
    },
    format: {
      title: 'MSTP BPDU 格式', en: 'Multiple STP Bridge Protocol Data Unit',
      intro: ['MSTP BPDU 版本号为 3，Type 为 0x20。它在 RSTP BPDU 基础上扩展了 MST 域配置标识和每个实例的路径代价字段。'],
      diagramTitle: 'MST BPDU · 关键字段',
      diagramSub: 'Version=3 · MST 域配置 · 多实例状态',
      maxBits: 32,
      rows: [
        R([['proto', 'Protocol ID', '2 B', 6, 0], ['ver', 'Version', '1 B', 3, 1], ['type', 'Type', '1 B', 3, 2], ['flags', 'Flags', '1 B', 3, 3], ['rest', '…', '—', 19, 5]]),
        R([['rootid', 'Root ID', '8 B', 11, 0], ['cost', 'Path Cost', '4 B', 7, 4], ['bridgeid', 'Bridge ID', '8 B', 11, 1], ['portid', 'Port ID', '2 B', 3, 2]]),
        R([['domain', 'MST 域标识', '4 B', 10, 2], ['rev', '修订级别', '2 B', 6, 3], ['digest', '配置摘要', '16 B', 16, 5]]),
        R([['msti', 'MSTI 状态字段', '变长', 32, 1]])
      ],
      legend: L([[0, '根桥标识'], [1, '多实例状态'], [2, '域配置'], [3, '版本与修订'], [4, '路径代价'], [5, '协议头与摘要']])
    },
    fields: [
      F(['proto', 'Protocol ID', '协议标识', '2 B', 'BPDU 头', 0, '固定 0x0000。', '固定 0x0000', '与 STP/RSTP 一致']),
      F(['ver', 'Version', '协议版本', '1 B', 'BPDU 头', 1, 'MSTP 固定为 <strong>0x03</strong>，区分于 RSTP 的 0x02 与 STP 的 0x00。', 'MSTP = 0x03', '三代生成树版本号']),
      F(['type', 'Type', 'BPDU 类型', '1 B', 'BPDU 头', 2, '配置为 0x20，与 RSTP 相同。', '0x20 配置 BPDU', '沿用 RSTP 类型值']),
      F(['flags', 'Flags', '标志字节', '1 B', 'BPDU 头', 3, '沿用 RSTP 的 8 bit 用法：TC、Proposal、Port Role、Forwarding/Learning、Agreement、TCA。MSTP 的 fast 收敛靠它实现。', '8 bit 与 RSTP 一致', 'P/A 握手信号']),
      F(['rootid', 'Root ID', '根桥标识', '8 B', 'CST 信息', 0, '公共生成树（CST）的根桥 ID，即实例 0（IST）的根。MSTP 把整个域看成一个逻辑桥参与外部 CST 计算。', '实例 0 的根桥', 'IST 对外代表整个域']),
      F(['cost', 'Path Cost', '路径代价', '4 B', 'CST 信息', 4, '到 CST 根桥的路径代价，用于域间公共树计算。', '域间路径代价', 'CST 层面使用']),
      F(['bridgeid', 'Bridge ID', '发送桥标识', '8 B', 'CST 信息', 1, '发送 BPDU 的交换机标识。', '优先级 + MAC', '标准桥 ID 格式']),
      F(['portid', 'Port ID', '端口标识', '2 B', 'CST 信息', 2, '发送端口标识。', '优先级 + 端口号', '平局决胜']),
      F(['domain', 'MST 域标识', '域名', '4 B', 'MST 域配置', 2, '域名（Configuration Name），32 字节区域，标识这个交换机所属的 MST 域。只有域名、修订级别和 VLAN 映射表完全一致的交换机才属于同一个域。', '最多 32 字节域名', '三要素之一']),
      F(['rev', '修订级别', 'Revision Level', '2 B', 'MST 域配置', 3, '2 字节手工配置的修订号，用于区分同一域名的不同配置版本。配置变更时应手动递增。', '0–65535 · 手工配置', '配置变更时递增']),
      F(['digest', '配置摘要', 'Configuration Digest', '16 B', 'MST 域配置', 5, 'VLAN→实例映射表的 MD5 摘要。接收方用它快速判断对端映射表是否与自己一致，无需逐项比较。摘要不同则视图为不同域。', '16 字节 MD5 摘要', 'VLAN 映射表的指纹']),
      F(['msti', 'MSTI 状态字段', '实例状态', '变长', '多实例', 1, '每个 MST 实例（MSTI）一组状态字段，包含该实例的根桥 ID、路径代价、桥 ID、端口 ID 和 Flags。实例 1–4094 各独立计算生成树。', '每实例独立路径代价', '实现 VLAN 组负载均衡']),
      F(['rest', 'Reserved', '未展开字段', '—', '保留', 5, 'MST BPDU 还包含版本 1 兼容字段与每实例的扩展状态，本图聚焦域配置与多实例核心字段，其余以省略号表示。', '本图未逐一展开', '省略不代表不存在'])
    ],
    sections: [
      { id: 'domain', num: '03', title: 'MST 域与三要素', en: 'MST Region', intro: ['MST 域是一组配置完全相同的交换机。判断 Are 否同域靠三个要素：域名、修订级别、VLAN→实例映射表。'], table: T(['要素', '来源', '作用'], [['域名', '手工配置字符串', '标识逻辑域'], ['修订级别', '手工配置数字', '区分配置版本'], ['VLAN 映射表', 'VLAN→MSTI 对应关系', '摘要比对，生成配置摘要']]) },
      { id: 'ist', num: '04', title: 'IST 与 CST', en: 'IST & CST', intro: ['MSTP 有两层生成树：域内的 IST（内部生成树，实例 0）和域间的 CST（公共生成树）。整个 MST 域在外部 CST 中表现得像一台逻辑桥。'], callout: { title: 'IST 是域内的根', text: '实例 0 称为 IST（Internal Spanning Tree），它连接域内所有交换机，并通过域名标识向外部宣告。域间只跑一棵 CST，域内才跑多个 MSTI——这种分层设计让 MSTP 可以大规模扩展。' } },
      { id: 'balance', num: '05', title: 'VLAN 负载均衡', en: 'Load Balancing', intro: ['把不同 VLAN 映射到不同 MSTI，每个实例独立选举根桥和阻塞链路，就能让原本闲置的冗余链路承载流量。'], table: T(['实例', 'VLAN 范围', '根桥', '转发路径'], [['MSTI 1', 'VLAN 10–20', '交换机 A', '链路 A 主用'], ['MSTI 2', 'VLAN 30–40', '交换机 B', '链路 B 主用'], ['失败切换', '任一链路故障', '另一实例接管', 'RSTP 秒级收敛']]) },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Encapsulation', intro: ['MSTP BPDU 封装在 802.3 帧内，不经过 IP 层。'], stack: [{ label: 'L3 · 网络', names: '不经过 · 二层控制报文' }, { label: 'L2 · 链路', names: 'MST BPDU ← 当前协议 · Ethernet 802.3' }, { label: 'L1 · 物理', names: '全双工点到点链路' }] }
    ],
    relatedNum: '07',
    related: REL([['STP', 'STP · 单实例前代', 0], ['RSTP', 'RSTP · 快速收敛基础', 1], ['VLAN', 'VLAN · 被映射的广播域', 2], ['Ethernet', 'Ethernet · 承载帧', 3]]),
    reference: 'IEEE 802.1s · IEEE 802.1Q'
  },
  {
    file: 'lacp.html', abbr: 'LACP', titleCn: '链路聚合控制协议',
    eyebrow: 'Link Aggregation Control Protocol · IEEE 802.3ad',
    crumb: 'TCP/IP SUITE / LAYER 2 / LACP',
    tagline: '把多条物理链路绑成一条逻辑链路，带宽叠加、互为备份——LACP 让「加网线」变成「加带宽」。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 2 层'], ['标准', 'IEEE 802.3ad / 802.1AX'], ['发布', '2000 年'], ['报文', 'LACPDU'], ['组播地址', '01-80-C2-00-00-02']],
    overview: {
      paras: [
        '单条以太网链路带宽有限，链路聚合把多条物理链路捆绑成一个逻辑接口（Aggregate Port / LAG），对上层表现为一条高带宽链路。流量按哈希分担到各成员链路，某条链路故障时其余链路自动接管。',
        'LACP 是链路聚合的<strong>动态协商协议</strong>：两端通过交换 LACPDU 自动发现可用成员、检测链路故障、确认双方配置一致。相比静态手工聚合，它能防止错接（一端聚合另一端未聚合导致的环路）并支持故障自动切换。'
      ],
      callout: { title: '聚合不是简单的带宽相加', text: 'LACP 按流（flow）做哈希分担：同一 TCP 连接的所有帧走同一条成员链路，保证不乱序。单条大流仍受限于单链路带宽，只有多流并发才能用满聚合带宽。' }
    },
    format: {
      title: 'LACPDU 格式', en: 'Link Aggregation Control Protocol Data Unit',
      intro: ['LACPDU 是以太网慢协议帧（Slow Protocols，EtherType 0x8809），目的地址 01-80-C2-00-00-02。它在成员链路上周期性发送，用于协商和维护聚合组。'],
      diagramTitle: 'LACPDU · 关键字段',
      diagramSub: '系统优先级 · 端口优先级 · 激活/同步/聚合状态',
      maxBits: 32,
      rows: [
        R([['ver', 'Version', '1 B', 4, 0], ['actor', 'Actor Type', '1 B', 4, 1], ['actorlen', 'Actor Length', '1 B', 4, 2], ['syspri', 'Actor System Priority', '2 B', 6, 3], ['sysid', 'Actor System ID', '6 B', 14, 5]]),
        R([['key', 'Actor Key', '2 B', 6, 3], ['portpri', 'Actor Port Priority', '2 B', 6, 1], ['portno', 'Actor Port Number', '2 B', 6, 2], ['state', 'Actor State', '1 B', 4, 4], ['rest', '…', '—', 10, 5]]),
        R([['peer', 'Partner 信息', '多字节', 16, 0], ['peerstate', 'Partner State', '1 B', 4, 4], ['timeout', 'Timeout', '2 B', 6, 2], ['churn', 'Churn', '2 B', 6, 5]])
      ],
      legend: L([[0, '本端/对端系统标识'], [1, '端口优先级'], [2, '端口编号与超时'], [3, '操作 Key'], [4, '状态位'], [5, '协议头与保留']])
    },
    fields: [
      F(['ver', 'Version', '协议版本', '1 B', 'LACPDU 头', 0, 'LACP 版本号，当前为 1。', '当前版本 = 1', '慢协议帧']),
      F(['actor', 'Actor Type', '发送方类型', '1 B', 'LACPDU 头', 1, '值 1 表示 Actor 信息，2 表示 Partner 信息。LACPDU 同时携带本端和对端的信息。', '1=Actor · 2=Partner', '成对出现']),
      F(['actorlen', 'Actor Length', '信息长度', '1 B', 'LACPDU 头', 2, 'Actor 信息 TLV 的长度，固定为 20 字节。', '固定 20 字节', 'TLV 结构']),
      F(['syspri', 'System Priority', '系统优先级', '2 B', 'Actor 信息', 3, '本端设备的 LACP 优先级，与系统 MAC 一起构成 LACP 系统 ID。优先级数值小的设备在聚合协商中占主导——决定哪端选择活动端口。', '数值小者优先', '默认 32768']),
      F(['sysid', 'System ID', '系统标识', '6 B', 'Actor 信息', 5, '通常是设备的 MAC 地址。与系统优先级组合成全局唯一的 LACP 系统 ID，用于识别对端是否同一台设备。', '设备 MAC 地址', '与优先级构成系统 ID']),
      F(['key', 'Actor Key', '操作 Key', '2 B', 'Actor 信息', 3, '标识端口属于哪个聚合组。Key 相同的端口可以被聚合到一起。它由设备根据端口速率、双工模式等能力自动生成。', '同 Key 才能聚合', '速率/双工决定 Key 值']),
      F(['portpri', 'Port Priority', '端口优先级', '2 B', 'Actor 信息', 1, '本端端口的优先级，数值小的端口优先被选为活动端口（当成员数超过聚合上限时）。', '数值小者优先', '用于选择活动端口']),
      F(['portno', 'Port Number', '端口号', '2 B', 'Actor 信息', 2, '本端端口的编号。与端口优先级组合成端口标识。', '端口物理编号', '唯一标识成员端口']),
      F(['state', 'Actor State', '状态位', '1 B', 'Actor 信息', 4, '5 个标志位：LACP_Activity（主动/被动）、Synchronization（同步完成）、Aggregation（可聚合）、Collecting/Distributing（收发状态）、Defaulted（使用默认配置）。', '活动/同步/聚合/收发', '5 bit 状态机']),
      F(['peer', 'Partner 信息', '对端系统信息', '多字节', 'Partner 信息', 0, '对端设备通过 LACPDU 告知的系统优先级、系统 ID、Key、端口优先级与端口号。两端信息比对一致，聚合组才算协商成功。', '对端 LACP 系统 ID 与 Key', '双方信息必须匹配']),
      F(['peerstate', 'Partner State', '对端状态', '1 B', 'Partner 信息', 4, '对端报告的状态位，本端据此判断对端是否已同步、是否愿意聚合。', '对端 5 bit 状态', '确认双端一致']),
      F(['timeout', 'Timeout', '超时时间', '2 B', '聚合参数', 2, 'LACPDU 发送周期：短超时（1 秒，快检测）或长超时（30 秒，省开销）。超时未收到对端 LACPDU 则认为链路失效。', '短=1s · 长=30s', '快检测适合关键链路']),
      F(['churn', 'Churn', '抖动计数', '2 B', '聚合参数', 5, '聚合组变化的频繁程度，用于网络管理统计。频繁变化（churn）通常意味着链路不稳定或配置错误。', '统计聚合组变更次数', '运维排障指标']),
      F(['rest', 'Reserved', '未展开字段', '—', '保留', 5, 'LACPDU 还包含 Partner 端口信息与若干保留字节，本图聚焦 Actor 侧协商字段，其余以省略号表示。完整格式参见 IEEE 802.1AX。', '本图未逐一展开', '省略不代表不存在'])
    ],
    sections: [
      { id: 'mode', num: '03', title: '主动模式与被动模式', en: 'Active & Passive', intro: ['LACP 端口有主动（Active）和被动（Passive）两种模式：主动端周期性发送 LACPDU，被动端只在收到 LACPDU 时才回应。两端至少有一方是主动模式，聚合才能建立。'], table: T(['本端 \\ 对端', 'Active', 'Passive'], [['Active', '建立聚合 ✓', '建立聚合 ✓'], ['Passive', '建立聚合 ✓', '不建立 ✗']]) },
      { id: 'hash', num: '04', title: '流量分担机制', en: 'Load Balancing', intro: ['聚合链路上，流量按哈希算法分担到各成员。常见哈希因子包括源/目的 MAC、源/目的 IP、源/目的端口及其组合。同一「流」的帧走同一条成员链路，避免乱序。'], callout: { title: '哈希不对称问题', text: '如果哈希因子选得不好（比如只用源 MAC），大量流量可能集中到同一条成员链路。生产环境常用「源 IP + 目的 IP + 端口」五元组哈希，让分担更均匀。' } },
      { id: 'failover', num: '05', title: '故障检测与切换', en: 'Failure Detection', intro: ['LACP 通过 LACPDU 超时检测链路故障。短超时模式下 1 秒收不到就标记链路失效，流量立即切到其他成员。成员链路恢复后重新参与协商并加入聚合组。'], table: T(['事件', 'LACP 动作', '业务影响'], [['成员链路 down', '标记端口不可用，流量重哈希', '毫秒级切换'], ['LACPDU 超时', '判定对端失效，退出聚合', '秒级切换'], ['成员恢复', '重新协商，加入聚合组', '自动纳入分担']]) },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Encapsulation', intro: ['LACPDU 是慢协议帧， EtherType 0x8809，不经过 IP 层。'], stack: [{ label: 'L3 · 网络', names: '不经过 · 二层慢协议' }, { label: 'L2 · 链路', names: 'LACPDU ← 当前协议 · 802.3 慢协议 0x8809' }, { label: 'L1 · 物理', names: '多条成员物理链路' }] }
    ],
    relatedNum: '07',
    related: REL([['Ethernet', 'Ethernet · 被聚合的链路', 0], ['VLAN', 'VLAN · 逻辑分段', 1], ['STP', 'STP · 聚合后被视作单链路', 2], ['LLDP', 'LLDP · 邻居发现', 3]]),
    reference: 'IEEE 802.3ad · IEEE 802.1AX'
  },
  {
    file: 'lldp.html', abbr: 'LLDP', titleCn: '链路层发现协议',
    eyebrow: 'Link Layer Discovery Protocol · IEEE 802.1AB',
    crumb: 'TCP/IP SUITE / LAYER 2 / LLDP',
    tagline: '让交换机「自我介绍」：我是谁、在哪个端口、支持什么能力——LLDP 自动画出网络拓扑，告别手工记账。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 2 层'], ['标准', 'IEEE 802.1AB'], ['发布', '2005 年'], ['报文', 'LLDPDU'], ['组播地址', '01-80-C2-00-00-0E']],
    overview: {
      paras: [
        'LLDP 让网络设备周期性向邻居广播自己的身份与能力：设备名、端口描述、管理地址、VLAN 能力、PoE 供电能力等。邻居收到后存入 MIB 库，网络管理系统据此自动生成拓扑图，无需人工维护端口连接表。',
        'LLDP 是厂商中立的行业标准，取代了各家私有的发现协议（如 Cisco CDP）。每个 LLDPDU 由一系列 TLV（Type-Length-Value）组成，前四个 TLV 是强制的，后面可按需扩展。'
      ],
      callout: { title: '被动发现，不改变转发', text: 'LLDP 只做信息通告，不参与生成树计算、不影响数据转发。被阻塞的 STP 端口仍可收发 LLDP。它更像设备的「自我介绍广播」，为运维和自动化提供数据。' }
    },
    format: {
      title: 'LLDPDU 结构', en: 'LLDP Data Unit · TLV Chain',
      intro: ['LLDPDU 由一串 TLV 构成，每个 TLV 前 2 字节编码类型与长度。四个强制 TLV 必须排在最前面，后面跟可选 TLV 与结束标记。'],
      diagramTitle: 'LLDPDU · TLV 链',
      diagramSub: '强制 TLV × 4 + 可选 TLV + End',
      maxBits: 32,
      rows: [
        R([['tlvhead', 'TLV Header', 'Type(7b) + Length(9b)', 16, 0], ['chassis', 'Chassis ID', '变长', 16, 1]]),
        R([['portid', 'Port ID TLV', '变长', 10, 1], ['ttl', 'Time to Live TLV', '2 B', 8, 2], ['end', 'End of LLDPDU', '2 B', 6, 3], ['opt', '可选 TLV', '变长', 8, 5]]),
        R([['name', 'System Name TLV', '变长', 10, 4], ['desc', 'Port Description TLV', '变长', 10, 4], ['cap', 'System Capabilities TLV', '4 B', 12, 1]])
      ],
      legend: L([[0, 'TLV 通用头'], [1, '强制标识类 TLV'], [2, '存活时间'], [3, '结束标记'], [4, '描述类可选 TLV'], [5, '其他可选 TLV']])
    },
    fields: [
      F(['tlvhead', 'TLV Header', '类型与长度', '16 bit', 'TLV 结构', 0, '每个 TLV 的前 2 字节：高 7 位为 Type，低 9 位为 Length。解析时先读头，再按长度取出 Value。', '7 bit Type + 9 bit Length', '所有 TLV 统一格式']),
      F(['chassis', 'Chassis ID TLV', '设备标识', '变长', '强制 TLV', 1, 'Type=1，强制。标识发送设备本身，常见形式为设备 MAC 地址，也可用网络地址、接口名或本地字符串。是邻居识别设备的关键字段。', 'Type=1 · 必须第一个', '通常为设备 MAC']),
      F(['portid', 'Port ID TLV', '端口标识', '变长', '强制 TLV', 1, 'Type=2，强制。标识发送端口，通常是接口名称或 MAC。与 Chassis ID 组合可唯一定位「哪台设备的哪个端口」。', 'Type=2 · 第二个 TLV', '与 Chassis ID 组合唯一定位']),
      F(['ttl', 'Time to Live TLV', '存活时间', '2 B', '强制 TLV', 2, 'Type=3，强制。告诉邻居本条 LLDP 信息的有效秒数，默认 120 秒。收到 TTL=0 表示设备即将下线，邻居应立即清除其信息。', 'Type=3 · 默认 120 秒', 'TTL=0 表示下线通告']),
      F(['end', 'End of LLDPDU', '结束标记', '2 B', '强制 TLV', 3, 'Type=0，Length=0，强制的最后一个 TLV，标记 LLDPDU 结束。解析器遇到它即停止解析。', 'Type=0 · Length=0', '必须是最后一个 TLV']),
      F(['name', 'System Name TLV', '系统名称', '变长', '可选 TLV', 4, 'Type=5，设备的系统名称（hostname）。网络拓扑图通常用它作为节点显示名，比 MAC 地址直观。', 'Type=5 · 设备 hostname', '拓扑图友好显示名']),
      F(['desc', 'Port Description TLV', '端口描述', '变长', '可选 TLV', 4, 'Type=4，端口的文本描述，如「GigabitEthernet0/1 · 连接核心交换机」。运维人员可据此理解端口用途。', 'Type=4 · 端口文本说明', '便于人工识别端口']),
      F(['cap', 'System Capabilities TLV', '系统能力', '4 B', '可选 TLV', 1, 'Type=6，用位图声明设备能力：桥接、路由、交换机、WLAN AP、电话等。网管系统据此自动识别设备类型，给拓扑节点画不同图标。', 'Type=6 · 能力位图', '自动识别设备类型']),
      F(['opt', 'Optional TLVs', '可选 TLV 集合', '变长', '可选 TLV', 5, '除强制四件套外，LLDPDU 可携带管理地址、端口速率、PoE 能力、VLAN 名称等可选 TLV。它们按需追加在 End TLV 之前，让设备能力描述可扩展。', '按需追加 · End 之前', '新能力靠新增 TLV 类型支持'])
    ],
    sections: [
      { id: 'tlv', num: '03', title: 'TLV 体系', en: 'Type-Length-Value', intro: ['LLDP 全部信息都用 TLV 编码：类型决定含义，长度决定取值字节数。这种可扩展结构让新能力可以通过新增 TLV 类型加入，无需改动基本格式。'], table: T(['TLV', '名称', '是否强制'], [['0', 'End of LLDPDU', '强制（末尾）'], ['1', 'Chassis ID', '强制'], ['2', 'Port ID', '强制'], ['3', 'Time to Live', '强制'], ['4', 'Port Description', '可选'], ['5', 'System Name', '可选'], ['6', 'System Capabilities', '可选'], ['8', 'Management Address', '可选']]) },
      { id: 'mib', num: '04', title: '邻居信息与拓扑', en: 'Neighbor MIB', intro: ['收到的 LLDP 信息存入本地 MIB（管理信息库），每条记录以 Chassis ID + Port ID 为索引。网管系统通过 SNMP 或 API 读取这张表，自动生成网络连接拓扑。'], callout: { title: '拓扑自动化的基石', text: '数据中心布线往往缺乏准确文档。LLDP 让网管系统直接读出「A 设备 3 口连着 B 设备 7 口」，自动生成拓扑图——这是网络自动化和故障定位的重要数据源。' } },
      { id: 'vs-cdp', num: '05', title: 'LLDP 与 CDP', en: 'Vendor Neutral', intro: ['CDP 是 Cisco 私有协议，只在 Cisco 设备间工作。LLDP 是 IEEE 标准，各家设备都支持。很多设备可同时运行两者，但信息互不兼容。'], table: T(['对比', 'LLDP', 'CDP'], [['标准化', 'IEEE 802.1AB 国际标准', 'Cisco 私有'], ['兼容性', '跨厂商通用', '仅 Cisco 设备'], ['组播地址', '01-80-C2-00-00-0E', '01-00-0C-CC-CC-CC']]) },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Encapsulation', intro: ['LLDPDU 直接封装在 802.3 帧中， EtherType 0x88CC。'], stack: [{ label: 'L3 · 网络', names: '不经过 · 二层发现协议' }, { label: 'L2 · 链路', names: 'LLDPDU ← 当前协议 · EtherType 0x88CC' }, { label: 'L1 · 物理', names: '直连链路' }] }
    ],
    relatedNum: '07',
    related: REL([['CDP', 'CDP · Cisco 私有对应协议', 0], ['Ethernet', 'Ethernet · 承载帧', 1], ['VLAN', 'VLAN · 可通告的能力', 2], ['LACP', 'LACP · 链路聚合邻居', 3]]),
    reference: 'IEEE 802.1AB'
  },
  {
    file: 'cdp.html', abbr: 'CDP', titleCn: '思科发现协议',
    eyebrow: 'Cisco Discovery Protocol',
    crumb: 'TCP/IP SUITE / LAYER 2 / CDP',
    tagline: 'LLDP 的思科私有前身。在纯 Cisco 网络里，CDP 自动发现邻居设备与端口，为排障和拓扑提供第一手信息。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 2 层'], ['标准', 'Cisco 私有'], ['发布', '1990 年代'], ['报文', 'CDP 帧'], ['组播地址', '01-00-0C-CC-CC-CC']],
    overview: {
      paras: [
        'CDP 是 Cisco 在 LLDP 标准化之前推出的邻居发现协议，工作在二层，运行在 Cisco 设备之间。它周期性向直连邻居广播设备标识、端口、能力、IP 地址、IOS 版本等信息。',
        'CDP 的报文由一系列 TLV 构成，与 LLDP 思路相似但编码格式不同（长度字段只有 1 字节）。虽然 CDP 是私有协议，但它在 Cisco 生态里根深蒂固，很多排障命令（如 show cdp neighbors）至今仍是运维日常。'
      ],
      callout: { title: '安全提示：CDP 会泄露信息', text: 'CDP 明文广播设备型号、IOS 版本、管理 IP 等敏感信息，且无认证机制。在面向不可信设备的端口上应关闭 CDP（no cdp enable），避免被攻击者利用。LLDP 同样有此风险，生产环境按需启用。' }
    },
    format: {
      title: 'CDP 帧格式', en: 'Cisco Discovery Protocol Frame',
      intro: ['CDP 帧封装在 802.3/SNAP 帧中，目的地址 01-00-0C-CC-CC-CC。头部之后是一串 TLV，每个 TLV 前 4 字节为类型与长度。'],
      diagramTitle: 'CDP FRAME · TLV 结构',
      diagramSub: '版本 · 存活时间 · 校验和 · TLV 链',
      maxBits: 32,
      rows: [
        R([['ver', 'Version', '1 B', 4, 0], ['ttl', 'TTL', '1 B', 4, 2], ['checksum', 'Checksum', '2 B', 8, 3], ['devid', 'Device ID TLV', '变长', 16, 1]]),
        R([['addr', 'Addresses TLV', '变长', 12, 4], ['port', 'Port ID TLV', '变长', 12, 1], ['cap', 'Capabilities TLV', '4 B', 8, 0]]),
        R([['platform', 'Platform TLV', '变长', 12, 5], ['ios', 'Software Version', '变长', 12, 5], ['duplex', 'Duplex TLV', '1 B', 8, 3]])
      ],
      legend: L([[0, '版本与能力'], [1, '设备与端口标识'], [2, '存活时间'], [3, '校验与双工'], [4, '地址列表'], [5, '平台与软件版本']])
    },
    fields: [
      F(['ver', 'Version', '协议版本', '1 B', 'CDP 头', 0, 'CDP 版本号，当前为 2。', '当前版本 = 2', '与 LLDP 版本独立']),
      F(['ttl', 'TTL', '存活时间', '1 B', 'CDP 头', 2, '邻居信息的有效秒数，默认 180 秒。超时未收到更新则清除该邻居记录。', '默认 180 秒', 'TTL=0 表示下线']),
      F(['checksum', 'Checksum', '校验和', '2 B', 'CDP 头', 3, 'CDP 帧的校验和，用于检测报文损坏。', '16 bit 校验和', '保证报文完整性']),
      F(['devid', 'Device ID TLV', '设备标识', '变长', 'CDP TLV', 1, 'Type=1，发送设备的名称（hostname）。是识别邻居的核心字段。', 'Type=1 · 设备名', '对应 LLDP 的 System Name']),
      F(['addr', 'Addresses TLV', '地址列表', '变长', 'CDP TLV', 4, 'Type=2，设备的一个或多个网络层地址（通常是管理 IP）。运维可据此远程登录邻居设备。', 'Type=2 · 管理 IP 列表', '便于直接 SSH 到邻居']),
      F(['port', 'Port ID TLV', '端口标识', '变长', 'CDP TLV', 1, 'Type=3，发送端口的名称，如 GigabitEthernet0/1。与 Device ID 组合定位拓扑连接。', 'Type=3 · 接口名', '对应 LLDP 的 Port ID']),
      F(['cap', 'Capabilities TLV', '能力位图', '4 B', 'CDP TLV', 0, 'Type=4，声明设备能力：路由器、交换机、网桥、主机等。Cisco 设备据此识别邻居类型。', 'Type=4 · 能力位图', '类似 LLDP 能力 TLV']),
      F(['platform', 'Platform TLV', '平台型号', '变长', 'CDP TLV', 5, 'Type=5，设备的硬件型号，如 Catalyst 3750、Nexus 9000。', 'Type=5 · 硬件型号', '用于资产识别']),
      F(['ios', 'Software Version', '软件版本', '变长', 'CDP TLV', 5, 'Type=6，设备运行的 IOS/NX-OS 版本字符串。安全审计时可用于识别需要升级的设备。', 'Type=6 · IOS 版本', '版本审计信息']),
      F(['duplex', 'Duplex TLV', '双工模式', '1 B', 'CDP TLV', 3, 'Type=9，端口工作模式：半双工、全双工或自动协商。用于排查双工不匹配问题。', 'Type=9 · 半/全双工', '排障常用字段'])
    ],
    sections: [
      { id: 'tlv', num: '03', title: 'CDP TLV 类型', en: 'TLV Types', intro: ['CDP 报文由 TLV 链组成，类型字段标识信息类别，长度字段只有 1 字节（LLDP 是 9 bit）。'], table: T(['Type', '名称', '含义'], [['1', 'Device ID', '设备名'], ['2', 'Addresses', '地址列表'], ['3', 'Port ID', '端口名'], ['4', 'Capabilities', '能力位图'], ['5', 'Platform', '硬件平台'], ['6', 'Software Version', 'IOS 版本'], ['9', 'Duplex', '双工模式']]) },
      { id: 'commands', num: '04', title: '常用排障命令', en: 'Troubleshooting', intro: ['CDP 的价值在于把拓扑信息直接呈现给运维人员，几条命令就能看到直连邻居的情况。'], table: T(['命令', '作用'], [['show cdp neighbors', '显示直连邻居摘要（设备/端口/能力/平台）'], ['show cdp neighbors detail', '显示详细信息（含管理 IP、IOS 版本）'], ['show cdp traffic', '查看 CDP 报文收发统计'], ['no cdp enable', '在端口上关闭 CDP']]) },
      { id: 'lldp', num: '05', title: 'CDP 与 LLDP 的取舍', en: 'CDP vs LLDP', intro: ['现代网络推荐优先使用标准 LLDP——跨厂商兼容、同样被主流网管系统支持。纯 Cisco 环境可同时运行两者，或按需只保留一个。'], callout: { title: '混合厂商环境的现实', text: '在 Cisco 与华为、H3C 等设备混跑的网络里，CDP 只能发现 Cisco 设备，LLDP 才能发现全部。因此很多运维会同时启用两者，用 LLDP 做全局拓扑，CDP 辅助 Cisco 设备细节。' } },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Encapsulation', intro: ['CDP 帧在二层发送，不经过 IP 层。'], stack: [{ label: 'L3 · 网络', names: '不经过 · 二层发现协议' }, { label: 'L2 · 链路', names: 'CDP 帧 ← 当前协议 · SNAP 封装' }, { label: 'L1 · 物理', names: '直连链路' }] }
    ],
    relatedNum: '07',
    related: REL([['LLDP', 'LLDP · 标准化替代协议', 0], ['Ethernet', 'Ethernet · 承载帧', 1], ['VLAN', 'VLAN · 逻辑分段', 2], ['STP', 'STP · 生成树', 3]]),
    reference: 'Cisco Discovery Protocol Specification'
  }
];

PAGES.forEach(p => {
  const out = { file: p.file, abbr: p.abbr, titleCn: p.titleCn, eyebrow: p.eyebrow, crumb: p.crumb, tagline: p.tagline, facts: p.facts, overview: p.overview, format: p.format, fields: p.fields, sections: p.sections, relatedNum: p.relatedNum, related: p.related, reference: p.reference };
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '-', p.fields.length, '字段');
});
