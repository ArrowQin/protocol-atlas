/* L2 拆分批次 A：VLAN / VXLAN / STP / RSTP / MSTP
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
    file: 'vlan.html', abbr: 'VLAN', titleCn: '虚拟局域网',
    eyebrow: 'Virtual Local Area Network · IEEE 802.1Q',
    crumb: 'TCP/IP SUITE / LAYER 2 / VLAN',
    tagline: '在一根网线上切出多个逻辑网络。VLAN 让广播域不再被物理位置绑死，是二层分段的基本功。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 2 层'], ['标准', 'IEEE 802.1Q'], ['发布', '1998 年'], ['标签长度', '4 字节 · 32 bit'], ['VLAN 数', '4094 个可用 ID']],
    overview: {
      paras: [
        '以太网默认是共享广播域：一台机器发广播，同网段所有端口都能收到。VLAN 在以太网帧头里插入一个 <strong>4 字节标签</strong>，把端口按逻辑分组，不同 VLAN 的帧即使走同一根线也互不相通。',
        '交换机端口分为接入（Access）和中继（Trunk）两种：接入端口属于单一 VLAN，帧不带标签；中继端口承载多个 VLAN，帧必须带 802.1Q 标签才能区分归属。'
      ],
      callout: { title: '标签插在哪里', text: '802.1Q 标签插在源 MAC 地址之后、类型字段之前，携带 12 bit 的 VLAN ID。交换机靠它判断帧属于哪个广播域，转发时再按端口配置决定保留还是剥离标签。' }
    },
    format: {
      title: '802.1Q 标签格式', en: 'IEEE 802.1Q Tag',
      intro: ['标签共 4 字节，插在以太网帧的源 MAC 与长度/类型字段之间。TPID 固定为 0x8100，用来告诉交换机「后面跟的是标签」。'],
      diagramTitle: '802.1Q TAG · 32 BIT',
      diagramSub: 'TPID 0x8100 · 12 bit VLAN ID · 3 bit 优先级',
      maxBits: 32,
      rows: [
        R([
          ['tpid', 'TPID', '16 bit', 16, 0],
          ['tci', 'TCI', '16 bit', 16, 1]
        ]),
        R([
          ['pcp', 'PCP', '3 bit', 3, 1],
          ['dei', 'DEI', '1 bit', 2, 2],
          ['vid', 'VLAN ID', '12 bit', 12, 0],
          ['rest', '后续帧头', '—', 15, 5]
        ])
      ],
      legend: L([[0, 'VLAN 标识'], [1, '优先级与标签控制'], [2, '丢弃资格'], [5, '原以太网帧剩余部分']])
    },
    fields: [
      F(['tpid', 'TPID', '标签协议标识', '16 bit', '标签头', 0, '固定值 <strong>0x8100</strong>。交换机看到这个值与常规 EthernetType 不同，就知道接下来是 802.1Q 标签，而非 IPv4 或 ARP。也正因为这个固定值，带标签帧的「类型字段」被后移了 4 字节。', '固定 0x8100 · 与以太网类型字段同位置', '老设备会把它误读为长度 > 1500 的帧']),
      F(['tci', 'TCI', '标签控制信息', '16 bit', '标签头', 1, 'Tag Control Information，由优先级、丢弃资格和 VLAN ID 三部分构成。它把「属于哪个 VLAN」和「多拥塞时谁优先」打包进同一个 16 bit 字段。', 'PCP + DEI + VID 三段', '是 802.1Q 的核心载荷']),
      F(['pcp', 'PCP', '优先级码点', '3 bit', '标签控制', 1, 'Priority Code Point，802.1p 优先级，取值 0–7。交换机按它把帧放进不同队列：语音、视频等业务可享受低时延转发，普通上网走尽力而为队列。', '3 bit · 8 个优先级', '常用于 QoS 队列映射']),
      F(['dei', 'DEI', '丢弃资格指示', '1 bit', '标签控制', 2, 'Drop Eligible Indicator，早期叫 CFI。拥塞时交换机可优先丢弃 DEI=1 的帧，用于承载可容忍丢包的尽力而为流量。', '1 bit · 拥塞时优先丢弃', '早期用于令牌环/以太网桥接兼容']),
      F(['vid', 'VLAN ID', '虚拟局域网标识', '12 bit', '标签控制', 0, '12 bit 的 VLAN 编号，范围 1–4094（0 与 4095 保留）。交换机按 VID 隔离广播域：不同 VID 的帧不能互相转发，除非经过路由或单臂路由。', '12 bit · 4094 个可用 VLAN', 'VID=0 表示仅含优先级信息']),
      F(['rest', 'Payload', '原以太网帧', '变长', '载荷', 5, '标签之后的原始以太网帧内容——源/目的 MAC、类型字段（IPv4=0x0800 等）与数据。对交换机而言，插入和剥离标签不改变内层帧的任何字节。', '原 EthernetType 与数据载荷', 'MTU 需相应增加 4 字节'])
    ],
    sections: [
      { id: 'ports', num: '03', title: '接入端口与中继端口', en: 'Access & Trunk Ports', intro: ['理解 VLAN 的关键是区分两种端口角色：接入端口连接终端，帧不带标签；中继端口连接交换机，帧带标签以区分 VLAN 归属。'], table: T(['端口类型', '典型连接', '帧是否带标签', '行为'], [['Access 接入', 'PC、打印机、服务器', '不带', '收发时剥离/添加默认 VLAN 标签'], ['Trunk 中继', '交换机、路由器、AP', '带标签', '允许多个 VLAN 的帧通过'], ['Hybrid 混合', '复杂组网场景', '可带可不带', '按 VLAN 配置决定是否打标签']]) },
      { id: 'routing', num: '04', title: 'VLAN 间路由', en: 'Inter-VLAN Routing', intro: ['不同 VLAN 默认二层隔离，要通信必须经过三层。常见做法有三种，性能与成本各不相同。'], table: T(['方案', '实现方式', '适用场景'], [['传统路由', '每个 VLAN 占一个物理网口', '早期设备，端口充足'], ['单臂路由', '一个物理口配多个子接口（802.1Q）', '小型网络，预算有限'], ['三层交换机', '硬件 SVI 接口线速转发', '企业园区网主流方案']]) },
      { id: 'qinq', num: '05', title: 'Q-in-Q 与 VLAN 扩展', en: 'VLAN Stacking', intro: ['运营商 nets 需要把客户的 VLAN 透传，于是在原有 802.1Q 标签外再套一层标签（S-Tag / C-Tag），这就是 802.1ad Q-in-Q。它把可用的 VLAN 空间扩展到两层嵌套，也让不同客户的 VLAN ID 可以重复。'], callout: { title: '标签可以叠加', text: 'Q-in-Q 外层标签（Service Tag）由运营商分配，用于区分客户；内层标签（Customer Tag）由客户自己管理。转发时只看外层，客户的 VLAN 规划对运营商透明。' } },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Encapsulation', intro: ['VLAN 标签紧贴以太网帧头，对上层 IP 完全透明。'], stack: [{ label: 'L3 · 网络', names: 'IPv4 · IPv6 · ARP' }, { label: 'L2 · 链路', names: '802.1Q VLAN Tag ← 当前协议 · Ethernet MAC' }, { label: 'L1 · 物理', names: '1000BASE-T · 10GBASE-R' }] }
    ],
    relatedNum: '07',
    related: REL([['Ethernet', 'Ethernet · 承载帧', 0], ['VXLAN', 'VXLAN · 覆盖网络扩展', 1], ['STP', 'STP · 防止二层环路', 3], ['LACP', 'LACP · 链路聚合', 4], ['LLDP', 'LLDP · 邻居发现', 2]]),
    reference: 'IEEE 802.1Q · IEEE 802.1p · IEEE 802.1ad'
  },
  {
    file: 'vxlan.html', abbr: 'VXLAN', titleCn: '虚拟可扩展局域网',
    eyebrow: 'Virtual eXtensible Local Area Network · RFC 7348',
    crumb: 'TCP/IP SUITE / LAYER 2 / VXLAN',
    tagline: '把二层帧装进 UDP 包里，让虚拟机跨物理网络迁移时仍像在同一个局域网。云计算数据中心的覆盖网络基石。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 2 层（覆盖网络）'], ['标准', 'RFC 7348'], ['发布', '2014 年'], ['封装', 'UDP · 目的端口 4789'], ['VNI 空间', '24 bit · 约 1600 万段']],
    overview: {
      paras: [
        '传统 VLAN 只有 4094 个 ID，撑不起多租户云。VXLAN 把整个二层以太网帧封装进 UDP，外层用 IP 在物理网络上传输，内层保留原始帧。这样二层域不再受物理网络限制，虚拟机可以跨三层网络迁移而 IP 不变。',
        'VXLAN 用 24 bit 的 VNI（VXLAN Network Identifier）标识逻辑网络，约 1600 万个——比 VLAN 的 4094 个多出三个数量级。封装由 VTEP（VXLAN Tunnel Endpoint）完成，通常位于服务器虚拟交换机或支持 VXLAN 的物理交换机上。'
      ],
      callout: { title: 'MAC in UDP', text: 'VXLAN 的本质是 MAC-in-UDP：内层是完整的以太网帧（含内层 MAC），外层是 UDP/IP。物理网络只看见普通 UDP 包，靠外层 IP 路由把帧送到对端 VTEP，再由它解封装还原二层帧。' }
    },
    format: {
      title: 'VXLAN 头部与封装', en: 'VXLAN Header & Encapsulation',
      intro: ['VXLAN 头只有 8 字节，其中 24 bit 的 VNI 是核心。整帧封装在 UDP 数据报内，目的端口固定 4789（IANA 分配）。'],
      diagramTitle: 'VXLAN HEADER · 64 BIT',
      diagramSub: '8 字节固定头 + 外层 UDP/IP 封装',
      maxBits: 32,
      rows: [
        R([
          ['flags', 'Flags', '8 bit', 8, 0],
          ['reserved1', 'Reserved', '24 bit', 24, 5]
        ]),
        R([
          ['vni', 'VNI', '24 bit', 24, 1],
          ['reserved2', 'Reserved', '8 bit', 8, 5]
        ]),
        R([
          ['outer', '外层 UDP/IP 头', '—', 16, 3],
          ['inner', '内层以太网帧', '变长', 16, 4]
        ])
      ],
      legend: L([[0, '标志位'], [1, 'VXLAN 网络标识'], [3, '外层传输封装'], [4, '被封装的二层帧'], [5, '保留字段']])
    },
    fields: [
      F(['flags', 'Flags', '标志位', '8 bit', 'VXLAN 头', 0, '8 bit 标志位，RFC 7348 规定「I」位（第 5 位）必须为 1，表示 VNI 字段有效，其余位保留置 0。实现时应忽略未定义的标志位以兼容未来扩展。', 'I 位必须为 1 · 其余置 0', '8 bit 对齐到字节边界']),
      F(['reserved1', 'Reserved', '保留字段', '24 bit', 'VXLAN 头', 5, '三个字节的保留位，必须置 0。为将来的协议扩展留出空间，当前实现收到非零值也应忽略。', '24 bit · 必须为 0', '预留扩展空间']),
      F(['vni', 'VNI', 'VXLAN 网络标识', '24 bit', 'VXLAN 头', 1, 'VXLAN Network Identifier，24 bit，是 VXLAN 的核心。它标识一个逻辑二层网络，只有 VNI 相同的 VTEP 才能互相通信。约 1600 万个取值，解决了 VLAN ID 只有 4094 个的规模瓶颈。', '24 bit · 约 1677 万段', '替代 VLAN ID 的租户隔离标识']),
      F(['reserved2', 'Reserved', '保留字段', '8 bit', 'VXLAN 头', 5, '最后一个字节的保留位，同样必须置 0。它与前面的保留字段一起，让 VXLAN 头凑齐 8 字节。', '8 bit · 必须为 0', '收齐 8 字节固定头']),
      F(['outer', 'Outer UDP/IP', '外层传输封装', '—', '封装', 3, 'VXLAN 头连同内层帧作为 UDP 载荷，目的端口 4789，源端口通常由内层帧哈希算出以支持 ECMP 负载分担。外层 IP 头负责在物理 Underlay 网络上路由。', 'UDP 4789 · 源端口哈希', 'Underlay 只需支持普通 IP 路由']),
      F(['inner', 'Inner Ethernet', '内层以太网帧', '变长', '载荷', 4, '完整的原始二层帧，包括内层 MAC 地址、VLAN 标签（若启用）与 IP 分组。VTEP 解封装后把它原样投递给目标虚拟机，内层设备感知不到自己被封装过。', '完整二层帧 · 对 VM 透明', '典型 MTU 需预留 50 字节开销'])
    ],
    sections: [
      { id: 'vtep', num: '03', title: 'VTEP 与隧道', en: 'VTEP & Tunnels', intro: ['VTEP 是 VXLAN 的端点，负责封装和解封装。它维护一张 VNI 到远端 VTEP 的映射表，把内层 MAC 地址解析为外层 IP 地址。'], table: T(['环节', '动作', '查表依据'], [['封装', 'VTEP 给帧加 VXLAN 头 + 外层 UDP/IP', '目的 MAC → 远端 VTEP IP'], ['传输', 'Underlay 网络按外层 IP 路由', '普通 IP 转发表'], ['解封装', '远端 VTEP 剥去外层，还原二层帧', 'VNI + 目的 MAC']]) },
      { id: 'flood', num: '04', title: '泛洪与学习', en: 'Flood & Learn', intro: ['早期 VXLAN 纯靠组播泛洪来发现远端 MAC：未知目的地址时把帧发到组播组，所有 VTEP 都能收到并学习源 MAC。现代实现更多借助控制平面（如 EVPN）分发 MAC 表，避免泛洪。'], callout: { title: 'EVPN 是更优的控制平面', text: 'BGP EVPN 把 MAC 地址作为路由在 VTEP 间分发，未知单播不再依赖泛洪。它是当前数据中心 VXLAN 的主流控制平面，与 VXLAN 数据平面配合构成现代overlay方案。' } },
      { id: 'mtu', num: '05', title: 'MTU 与性能', en: 'MTU Considerations', intro: ['VXLAN 封装增加了 50 字节开销（外层以太网 14 + IP 20 + UDP 8 + VXLAN 8）。若 Underlay MTU 仍是 1500，内层 1500 字节的帧会被分片。生产环境应把 Underlay MTU 调到 1600 以上（jumbo frame），避免分片开销。'], table: T(['项目', '字节数', '说明'], [['外层以太网头', '14', 'Underlay 二层帧'], ['外层 IP 头', '20', 'IPv4 无选项'], ['UDP 头', '8', '目的端口 4789'], ['VXLAN 头', '8', '含 VNI'], ['总开销', '50', '建议 MTU ≥ 1550']]) },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Encapsulation', intro: ['VXLAN 是典型的覆盖网络：把二层帧藏在 UDP 里，用三层网络承载二层逻辑。'], stack: [{ label: 'Overlay · 内层', names: '内层以太网帧 · VLAN · VM MAC' }, { label: 'L2 · VXLAN', names: 'VXLAN 头 ← 当前协议 · VNI' }, { label: 'L4 · 传输', names: 'UDP 4789' }, { label: 'Underlay · 外层', names: '外层 IP 网络 · 物理路由' }] }
    ],
    relatedNum: '07',
    related: REL([['VLAN', 'VLAN · 传统二层分段', 0], ['Ethernet', 'Ethernet · 被封装的帧', 1], ['UDP', 'UDP · 承载封装', 3], ['BGP', 'BGP EVPN · 控制平面', 2], ['MPLS', 'MPLS · 另一种覆盖技术', 4], ['IP', 'IP · Underlay 承载', 0]]),
    reference: 'RFC 7348 · RFC 8365 (EVPN)'
  },
  {
    file: 'stp.html', abbr: 'STP', titleCn: '生成树协议',
    eyebrow: 'Spanning Tree Protocol · IEEE 802.1D',
    crumb: 'TCP/IP SUITE / LAYER 2 / STP',
    tagline: '以太网最怕环路，STP 用一棵树把冗余链路「逻辑阻塞」，故障时再自动唤醒——冗余与防环两全。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 2 层'], ['标准', 'IEEE 802.1D'], ['发布', '1990 年'], ['报文', 'BPDU · 桥协议数据单元'], ['收敛时间', '30–50 秒']],
    overview: {
      paras: [
        '交换机之间接冗余链路本是为了容错，但二层帧没有 TTL，环路一旦形成就会无限转发，瞬间把网络打垮。STP 通过选举根桥、计算最短路径，把冗余端口置为阻塞状态，从逻辑上把环形拓扑修剪成一棵树。',
        '交换机周期性发送 BPDU（Bridge Protocol Data Unit）交换拓扑信息。当活动链路故障时，阻塞端口被重新激活，网络在数十秒内恢复连通。'
      ],
      callout: { title: '被阻塞的端口仍在收听', text: '阻塞端口不转发用户帧，但继续接收 BPDU。一旦它不再收到根桥的 BPDU，就知道路径断了，会经过侦听和学习状态最终进入转发——这就是 STP 的故障切换机制。' }
    },
    format: {
      title: 'STP BPDU 格式', en: 'Bridge Protocol Data Unit',
      intro: ['BPDU 承载在 802.3 帧中，目的 MAC 是组播 01-80-C2-00-00-00。配置 BPDU 的核心字段用于根桥选举与路径代价计算。'],
      diagramTitle: 'STP CONFIG BPDU · 关键字段',
      diagramSub: '根桥 ID · 路径代价 · 桥 ID · 端口 ID',
      maxBits: 32,
      rows: [
        R([['pid', 'Protocol ID', '2 B', 6, 0], ['ver', 'Version', '1 B', 3, 1], ['type', 'Type', '1 B', 3, 2], ['flags', 'Flags', '1 B', 3, 3], ['rest', '…', '—', 17, 5]]),
        R([['rootid', 'Root Bridge ID', '8 B', 12, 0], ['cost', 'Root Path Cost', '4 B', 8, 4], ['bridgeid', 'Bridge ID', '8 B', 12, 1]]),
        R([['portid', 'Port ID', '2 B', 6, 2], ['age', 'Message Age', '2 B', 6, 3], ['maxage', 'Max Age', '2 B', 6, 4], ['hello', 'Hello Time', '2 B', 6, 5], ['fdelay', 'Fwd Delay', '2 B', 6, 1]])
      ],
      legend: L([[0, '根桥标识'], [1, '本桥与计时器'], [2, '端口标识'], [3, '报文标志与年龄'], [4, '路径代价'], [5, '协议头与保留']])
    },
    fields: [
      F(['pid', 'Protocol ID', '协议标识', '2 B', 'BPDU 头', 0, '固定为 0x0000，标识这是生成树协议的 BPDU。', '固定 0x0000', 'IEEE 802.1D 定义']),
      F(['ver', 'Version', '协议版本', '1 B', 'BPDU 头', 1, 'STP 为 0x00，RSTP 为 0x02，MSTP 为 0x03。通过版本号可区分三代生成树协议。', 'STP=0 · RSTP=2 · MSTP=3', '兼容旧设备的关键字段']),
      F(['type', 'Type', 'BPDU 类型', '1 B', 'BPDU 头', 2, '0x00 为配置 BPDU（正常拓扑通告），0x80 为拓扑变更通知（TCN）。不同类型触发不同的状态机处理。', '0x00 配置 · 0x80 TCN', 'TCN 用于通知拓扑变化']),
      F(['flags', 'Flags', '标志位', '1 B', 'BPDU 头', 3, ' STP 只用最低位（TC）和最高位（TCA）；RSTP 用满 8 位承载端口角色与状态信息，这是 RSTP 快速收敛的关键。', 'TC/TCA · RSTP 扩展端口角色', 'RSTP 靠它实现快速协商']),
      F(['rootid', 'Root Bridge ID', '根桥标识', '8 B', '拓扑信息', 0, '由 2 字节优先级 + 6 字节 MAC 地址组成。优先级最小（可配）的桥成为根桥，优先级相同时 MAC 地址小的胜出。所有交换机一致认同同一个根桥。', '优先级 + MAC · 最小者胜出', 'Priority 默认 32768']),
      F(['cost', 'Root Path Cost', '根路径代价', '4 B', '拓扑信息', 4, '本桥到根桥的路径代价总和，按沿途链路带宽累加。交换机用它选择最优路径：代价小的端口成为根端口，负责向根桥方向转发。', '带宽越高代价越小', '10Gbps 代价小于 1Gbps']),
      F(['bridgeid', 'Bridge ID', '发送桥标识', '8 B', '拓扑信息', 1, '发送该 BPDU 的交换机标识，同样是优先级 + MAC。与 Root ID 比较可判断自己是否就是根桥，也可检测环路。', '本桥优先级 + MAC', '用于根桥选举比较']),
      F(['portid', 'Port ID', '端口标识', '2 B', '拓扑信息', 2, '发送端口的标识，由 1 字节优先级 + 1 字节端口号组成。在路径代价相同时作为打破平局的依据。', '优先级 + 端口编号', '等价路径时的决胜字段']),
      F(['age', 'Message Age', '报文年龄', '2 B', '计时器', 3, 'BPDU 从根桥发出后经过的跳数，每经过一个桥加一。超过 Max Age 就被丢弃，防止过期拓扑信息污染网络。', '以 1/256 秒为单位', '超过 Max Age 视为失效']),
      F(['maxage', 'Max Age', '最大存活时间', '2 B', '计时器', 4, 'BPDU 的有效期，默认 20 秒。若根端口在这个时间内收不到 BPDU，就认为根桥路径失效，触发重新收敛。', '默认 20 秒', '用于检测链路故障']),
      F(['hello', 'Hello Time', '问候间隔', '2 B', '计时器', 5, '根桥发送配置 BPDU 的周期，默认 2 秒。其他桥收到后转发，形成全网的周期性拓扑通告。', '默认 2 秒', '由根桥统一设置']),
      F(['fdelay', 'Fwd Delay', '转发延迟', '2 B', '计时器', 1, '端口在侦听和学习状态各停留的时间，默认 15 秒。两段相加使 STP 收敛需要 30 秒以上——这也是 RSTP 要改进的地方。', '默认 15 秒 × 2 段', 'STP 慢收敛的主因']),
      F(['rest', 'Reserved', '未展开字段', '—', '保留', 5, 'BPDU 中还有若干保留与扩展字段，本图聚焦根桥选举与路径计算的核心字段，其余部分以省略号表示。完整格式参见 IEEE 802.1D 规范。', '本图未逐一展开', '省略不代表不存在'])
    ],
    sections: [
      { id: 'election', num: '03', title: '根桥选举与端口角色', en: 'Root Election & Port Roles', intro: ['STP 先选出一个根桥，再由每台交换机基于到根桥的最短路径确定各端口角色。'], table: T(['端口角色', '职责', '状态'], [['Root 根端口', '朝根桥方向转发', 'Forwarding'], ['Designated 指定端口', '每个网段向根桥转发', 'Forwarding'], ['Blocked 阻塞端口', '冗余链路，不转发用户帧', 'Blocking']]) },
      { id: 'states', num: '04', title: '端口状态机', en: 'Port States', intro: ['STP 定义了五种端口状态，端口从故障恢复到转发需依次经过侦听和学习，这是收敛慢的原因。'], table: T(['状态', '接收 BPDU', '学习 MAC', '转发帧'], [['Disabled 禁用', '否', '否', '否'], ['Blocking 阻塞', '是', '否', '否'], ['Listening 侦听', '是', '否', '否'], ['Learning 学习', '是', '是', '否'], ['Forwarding 转发', '是', '是', '是']]) },
      { id: 'tcn', num: '05', title: '拓扑变更通知', en: 'Topology Change', intro: ['当端口状态变化时，交换机会向根桥方向发送 TCN BPDU。根桥收到后广播设置 TC 位的配置 BPDU，让全网缩短 MAC 地址表的老化时间，尽快适应新拓扑。'], callout: { title: '为什么需要 TCN', text: '交换机靠 MAC 地址表转发。拓扑变了但表项没更新时，帧会被发往已失效的端口。TCN 触发全网把 MAC 表老化时间从 300 秒临时降到 15 秒，加速收敛。' } },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Encapsulation', intro: ['BPDU 是直接封装在以太网帧里的二层控制报文，不经过 IP 层。'], stack: [{ label: 'L3 · 网络', names: '不经过 · BPDU 是二层报文' }, { label: 'L2 · 链路', names: 'STP BPDU ← 当前协议 · Ethernet 802.3' }, { label: 'L1 · 物理', names: '以太网物理层' }] }
    ],
    relatedNum: '07',
    related: REL([['Ethernet', 'Ethernet · 承载 BPDU', 0], ['RSTP', 'RSTP · 快速收敛版本', 1], ['VLAN', 'VLAN · 广播域分段', 2], ['LLDP', 'LLDP · 邻居发现', 3]]),
    reference: 'IEEE 802.1D'
  },
  {
    file: 'rstp.html', abbr: 'RSTP', titleCn: '快速生成树协议',
    eyebrow: 'Rapid Spanning Tree Protocol · IEEE 802.1w',
    crumb: 'TCP/IP SUITE / LAYER 2 / RSTP',
    tagline: 'STP 的收敛要等 30 秒，RSTP 用主动协商把它压到秒级——链路故障几乎无感切换。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 2 层'], ['标准', 'IEEE 802.1w'], ['发布', '2001 年'], ['报文', 'RST BPDU'], ['收敛时间', '1–数秒']],
    overview: {
      paras: [
        'RSTP 保留了 STP 的根桥选举与阻塞冗余链路思路，但重新设计了端口角色与协商机制。它把 STP 的五种端口状态压缩成三种（丢弃/学习/转发），并引入边缘端口和链路类型概念。',
        '最关键的是 <strong>Proposal/Agreement 握手</strong>：指定端口主动向对端提出（proposal）进入转发，对端确认（agreement）后立即响应，无需等待计时器到期。点到点全双工链路上，收敛可在秒级完成。'
      ],
      callout: { title: '向后兼容 STP', text: 'RSTP 在收到 STP BPDU（Version=0）的端口上会自动退化为 STP 行为。因此它可以和老设备混合部署，只是那个端口失去快速收敛能力。' }
    },
    format: {
      title: 'RST BPDU 格式', en: 'Rapid STP Bridge Protocol Data Unit',
      intro: ['RSTP BPDU 版本号为 2，Type 为 0x20。它复用了 STP BPDU 的整体布局，但把 Flags 字节的 8 位全部利用起来，承载端口角色和状态。'],
      diagramTitle: 'RST BPDU · FLAGS 字节全解',
      diagramSub: 'Version=2 · Type=0x20 · 8 bit 全用满',
      maxBits: 32,
      rows: [
        R([['proto', 'Protocol ID', '2 B', 6, 0], ['ver', 'Version', '1 B', 3, 1], ['type', 'Type', '1 B', 3, 2], ['flags', 'Flags', '1 B', 3, 3], ['rest', '…', '—', 19, 5]]),
        R([['tc', 'TC', '1 bit', 4, 4], ['proposal', 'Proposal', '1 bit', 4, 2], ['role', 'Port Role', '2 bit', 5, 1], ['state', 'Forwarding/Learning', '2 bit', 5, 3], ['agreement', 'Agreement', '1 bit', 4, 0], ['tca', 'TCA', '1 bit', 4, 5]]),
        R([['rootid', 'Root ID', '8 B', 11, 0], ['cost', 'Path Cost', '4 B', 7, 4], ['bridgeid', 'Bridge ID', '8 B', 11, 1], ['portid', 'Port ID', '2 B', 3, 2]])
      ],
      legend: L([[0, '握手确认'], [1, '端口角色'], [2, '握手提议'], [3, '端口状态'], [4, '拓扑变更'], [5, '过时兼容位']])
    },
    fields: [
      F(['proto', 'Protocol ID', '协议标识', '2 B', 'BPDU 头', 0, '固定 0x0000，与 STP 相同。', '固定 0x0000', '协议家族标识']),
      F(['ver', 'Version', '协议版本', '1 B', 'BPDU 头', 1, 'RSTP 固定为 <strong>0x02</strong>，这是交换机判断对端运行 RSTP 还是 STP 的依据。', 'RSTP = 0x02', 'STP=0 · MSTP=3']),
      F(['type', 'Type', 'BPDU 类型', '1 B', 'BPDU 头', 2, 'RSTP 配置为 <strong>0x20</strong>（而非 STP 的 0x00）。收到 0x00 说明对端是 STP 设备，端口自动降级兼容。', 'RSTP = 0x20', '0x00 触发 STP 兼容模式']),
      F(['flags', 'Flags', '标志字节', '1 B', 'BPDU 头', 3, 'RSTP 把 8 bit 全部用满：TC、Proposal、Port Role(2bit)、Forwarding、Learning、Agreement、TCA。一个字节同时承载端口角色、状态与握手信号。', '8 bit 全部有意义', 'STP 只用了 2 bit']),
      F(['tc', 'TC', '拓扑变更', '1 bit', 'Flags', 4, 'Topology Change，通知网络拓扑发生变化。RSTP 中拓扑变化的定义更严格——只有非边缘端口进入转发才算。', '仅非边缘端口转发时置位', '边缘端口变化不触发 TC']),
      F(['proposal', 'Proposal', '握手提议', '1 bit', 'Flags', 2, '指定端口发出的提议，请求对端同意自己进入转发状态。这是 P/A 快速协商的第一步。', 'P/A 握手的发起信号', '点到点链路才有意义']),
      F(['role', 'Port Role', '端口角色', '2 bit', 'Flags', 1, '2 bit 编码四种角色：00=未知、01=根端口、10=指定端口、11=替代/备份端口。替代端口是根端口的备份，备份端口是指定端口的备份。', '根 / 指定 / 替代 / 备份', '替代与备份提供快速切换路径']),
      F(['state', 'Port State', '端口状态', '2 bit', 'Flags', 3, '由 Forwarding 和 Learning 两个 bit 组合表示三种状态：丢弃、学习、转发。RSTP 把它从 STP 的五种状态简化为三种。', '丢弃 / 学习 / 转发', '简化状态机']),
      F(['agreement', 'Agreement', '握手确认', '1 bit', 'Flags', 0, '对端同意提议后回置此位，发送方收到即可立即进入转发。整个 P/A 握手在一个往返内完成，无需等待计时器。', 'P/A 握手的响应信号', '秒级收敛的关键']),
      F(['tca', 'TCA', '拓扑变更确认', '1 bit', 'Flags', 5, 'Topology Change Acknowledgment，收到 TC 后回复确认。在 STP 兼容模式下使用。', '兼容 STP 的确认位', 'RSTP 模式下较少使用']),
      F(['rootid', 'Root ID', '根桥标识', '8 B', '拓扑信息', 0, '与 STP 语义相同：优先级 + MAC。RSTP 中所有交换机都主动周期性发送自己的 BPDU，而非仅由根桥转发。', '每台桥都发 BPDU', '不再依赖根桥逐跳转发']),
      F(['cost', 'Path Cost', '路径代价', '4 B', '拓扑信息', 4, '到根桥的路径代价，用于选根端口和指定端口。RSTP 建议使用新的代价计算标准，高速链路取值更精细。', '用于选最优路径', '新标准区分 10G/40G/100G']),
      F(['bridgeid', 'Bridge ID', '发送桥标识', '8 B', '拓扑信息', 1, '发送该 BPDU 的桥标识。', '优先级 + MAC', '用于选举与环路检测']),
      F(['portid', 'Port ID', '端口标识', '2 B', '拓扑信息', 2, '发送端口的优先级与编号。', '优先级 + 端口号', '平局决胜字段']),
      F(['rest', 'Reserved', '未展开字段', '—', '保留', 5, 'RST BPDU 中还有版本 1 兼容字段与保留位，本图聚焦快速收敛相关的核心字段，其余以省略号表示。完整格式参见 IEEE 802.1w。', '本图未逐一展开', '省略不代表不存在'])
    ],
    sections: [
      { id: 'pa', num: '03', title: 'Proposal / Agreement 握手', en: 'Rapid Convergence', intro: ['P/A 握手是 RSTP 快速收敛的核心。点到点链路上，指定端口发出 proposal 后对端阻塞非边缘端口、确认 agreement，指定端口随即进入转发——整个过程一次往返即可完成。'], table: T(['步骤', '发起方', '动作'], [['1', '上游指定端口', '发送 Proposal，请求进入转发'], ['2', '下游端口', '阻塞非边缘端口，同步状态'], ['3', '下游端口', '回送 Agreement 确认'], ['4', '上游指定端口', '立即进入 Forwarding，无需等计时器']]) },
      { id: 'roles', num: '04', title: '新增端口角色', en: 'New Port Roles', intro: ['RSTP 在 STP 的根端口/指定端口之外，新增了替代端口和备份端口，为故障切换提供现成的备用路径。'], table: T(['角色', '含义', '切换行为'], [['Root 根端口', '到根桥最优路径', '故障时替代端口立即接管'], ['Designated 指定端口', '网段到根桥的转发口', '故障时备份端口接管'], ['Alternate 替代端口', '根端口的备份路径', '根端口失效可立即转发'], ['Backup 备份端口', '指定端口的备份', '共享网段上的冗余']]) },
      { id: 'edge', num: '05', title: '边缘端口与链路类型', en: 'Edge Ports & Link Types', intro: ['连接终端（PC、服务器）的端口可配置为边缘端口：它不参与生成树计算，可直接进入转发，省去侦听/学习等待。但若误接交换机可能形成环路，因此常配合 BPDU Guard 使用。'], callout: { title: 'P/A 只对点到点链路有效', text: 'RSTP 根据端口是否全双工判断链路类型。共享式（半双工）链路无法做 P/A 握手，会退回到类似 STP 的慢收敛。现代网络全双工为主，因此 RSTP 通常能发挥快速收敛优势。' } },
      { id: 'stack', num: '06', title: '协议栈中的位置', en: 'Encapsulation', intro: ['与 STP 一样，BPDU 直接封装在 802.3 帧中。'], stack: [{ label: 'L3 · 网络', names: '不经过 · 二层控制报文' }, { label: 'L2 · 链路', names: 'RST BPDU ← 当前协议 · Ethernet 802.3' }, { label: 'L1 · 物理', names: '全双工点到点链路' }] }
    ],
    relatedNum: '07',
    related: REL([['STP', 'STP · 前代协议', 0], ['MSTP', 'MSTP · 多实例扩展', 1], ['VLAN', 'VLAN · 广播域', 2], ['Ethernet', 'Ethernet · 承载帧', 3]]),
    reference: 'IEEE 802.1w'
  }
];

PAGES.forEach(p => {
  const out = { file: p.file, abbr: p.abbr, titleCn: p.titleCn, eyebrow: p.eyebrow, crumb: p.crumb, tagline: p.tagline, facts: p.facts, overview: p.overview, format: p.format, fields: p.fields, sections: p.sections, relatedNum: p.relatedNum, related: p.related, reference: p.reference };
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '-', p.fields.length, '字段');
});
