/* 错位归置协议拆分：SOCKS / SCCP / DirectAccess / EtherNet/IP / ControlNet */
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
    file: 'socks.html', abbr: 'SOCKS', titleCn: '套接字安全协议',
    eyebrow: 'SOCKS Protocol Version 5 · RFC 1928',
    crumb: 'VPN / LAYER 4 / SOCKS',
    tagline: '在客户端与目标之间建立代理隧道，把连接请求转发给代理服务器，隐藏客户端真实地址。',
    facts: [['协议族', 'VPN / 代理'], ['OSI 层次', '第 4 层'], ['标准', 'RFC 1928'], ['默认端口', 'TCP 1080'], ['认证方式', '无 / 用户名口令 / GSSAPI'], ['地址类型', 'IPv4 / 域名 / IPv6']],
    overview: {
      paras: [
        'SOCKS5 是一种会话层代理协议。客户端不直接连接目标服务器，而是先连代理服务器，再由代理代为建立连接。目标看到的是代理的地址，客户端的源地址被隐藏。',
        '协议分四个阶段：问候（交换支持的认证方法）、方法选择与认证、连接请求、请求应答。握手完成后进入数据中继，代理在客户端与目标之间双向转发字节流。SOCKS5 相比 SOCKS4 增加了 IPv6、域名解析代理和 UDP 转发。'
      ],
      callout: { title: '为什么归到 UDP 页不合适', text: 'SOCKS5 用 TCP 1080 建立控制会话，UDP ASSOCIATE 只是它的一个命令，用来为 UDP 流量建立中继。它是独立的会话层协议，有自己的握手报文体系，不是 UDP 的附属封装。' }
    },
    format: {
      title: 'SOCKS5 连接请求报文', en: 'SOCKS5 CONNECT Request',
      intro: ['客户端完成认证后发送连接请求，指定目标地址与端口；代理服务器用同样结构的应答报文返回结果。'],
      diagramTitle: 'SOCKS5 REQUEST · VER / CMD / RSV / ATYP / DST / PORT',
      diagramSub: '版本号 · 命令 · 保留 · 地址类型 · 目标地址 · 目标端口',
      maxBits: 32,
      legend: L([[0, '协议版本'], [1, '命令'], [2, '保留字段'], [3, '地址类型'], [4, '目标地址'], [5, '目标端口']]),
      rows: [
        R([['ver', 'VER', '8 bit', 8, 0], ['cmd', 'CMD', '8 bit', 8, 1], ['rsv', 'RSV', '8 bit', 8, 2], ['atyp', 'ATYP', '8 bit', 8, 3]]),
        R([['dstaddr', 'DST.ADDR', '变长', 16, 4], ['dstport', 'DST.PORT', '16 bit', 16, 5]])
      ]
    },
    fields: [
      F(['ver', 'VER', '版本号', '8 bit', '请求头', 0, 'SOCKS 协议版本，SOCKS5 固定为 0x05。', '0x05', '版本不匹配直接断开']),
      F(['cmd', 'CMD', '命令', '8 bit', '请求头', 1, '请求类型：0x01 CONNECT 建立 TCP 连接、0x02 BIND 绑定监听、0x03 UDP ASSOCIATE 建立 UDP 中继。', '0x01 / 0x02 / 0x03', '决定代理后续行为']),
      F(['rsv', 'RSV', '保留', '8 bit', '请求头', 2, '保留字段，固定为 0x00。', '0x00', '必须为 0']),
      F(['atyp', 'ATYP', '地址类型', '8 bit', '请求头', 3, '目标地址格式：0x01 IPv4（4 字节）、0x03 域名（1 字节长度 + 域名）、0x04 IPv6（16 字节）。', '0x01 / 0x03 / 0x04', '决定 DST.ADDR 长度']),
      F(['dstaddr', 'DST.ADDR', '目标地址', '变长', '地址', 4, '目标主机地址，长度由 ATYP 决定。域名形式由代理侧做 DNS 解析，可隐藏客户端的 DNS 查询。', '4 B / 1+N B / 16 B', '支持远端 DNS 解析']),
      F(['dstport', 'DST.PORT', '目标端口', '16 bit', '地址', 5, '目标服务端口，网络字节序。与地址一起构成完整的连接终点。', '0–65535', '与地址配对'])
    ],
    sections: [
      { id: 'handshake', num: '03', title: '四阶段握手', en: 'Handshake', intro: 'SOCKS5 的连接建立是严格有序的四步，任何一步失败都会终止会话。', table: T(['阶段', '客户端 → 代理', '代理 → 客户端'], [['1 问候', 'VER=5, NMETHODS, METHODS', 'VER=5, METHOD（选定方法）'], ['2 认证', '用户名 / 口令或 GSSAPI 令牌', '认证结果（0x00 成功）'], ['3 请求', 'CONNECT / BIND / UDP ASSOCIATE', 'REP + BND.ADDR + BND.PORT'], ['4 中继', '双向转发字节流', '双向转发字节流']]) },
      { id: 'cmd', num: '04', title: '三种命令', en: 'Commands', intro: 'CONNECT 是最常用的命令；UDP ASSOCIATE 让无连接的 UDP 流量也能穿过代理。', table: T(['CMD', '名称', '用途'], [['0x01', 'CONNECT', '代理代替客户端连接目标 TCP 服务'], ['0x02', 'BIND', '代理监听端口等待目标回连，用于 FTP 被动模式'], ['0x03', 'UDP ASSOCIATE', '建立 UDP 中继，后续 UDP 包经代理转发']]) },
      { id: 'udp', num: '05', title: 'UDP 中继报文', en: 'UDP Datagram', intro: 'UDP ASSOCIATE 建立后，客户端发往代理的 UDP 包要加上一层 SOCKS 头。', table: T(['字段', '长度', '含义'], [['RSV', '2 B', '保留，必须为 0'], ['FRAG', '1 B', '分片编号，0 表示独立包'], ['ATYP', '1 B', '地址类型'], ['DST.ADDR', '变长', '最终目标地址'], ['DST.PORT', '2 B', '最终目标端口'], ['DATA', '变长', '原始 UDP 载荷']]) },
      { id: 'rep', num: '06', title: '应答状态码', en: 'Reply Codes', intro: '代理用 REP 字段告知连接结果，客户端据此决定是否重试或报错。', callout: { title: '域名解析放在代理侧', text: '当 ATYP=0x03 时，客户端发送域名而不是解析后的 IP。DNS 查询由代理服务器发出，目标网络和本地 DNS 都看不到客户端的真实解析行为——这是 SOCKS5 代理常用于隐私场景的原因。' }, table: T(['REP', '含义', 'REP', '含义'], [['0x00', '成功', '0x04', '主机不可达'], ['0x01', '通用失败', '0x05', '连接被拒绝'], ['0x02', '规则不允许', '0x06', 'TTL 超时'], ['0x03', '网络不可达', '0x07', '命令不支持']]) }
    ],
    relatedNum: '07',
    related: REL([['UDP', 'UDP · 中继的承载', 0], ['TLS', 'TLS · 加密通道', 1], ['SSH', 'SSH · 另一种代理隧道', 2], ['WireGuard', 'WireGuard · VPN 对比', 3]]),
    reference: 'RFC 1928 · RFC 1929 · RFC 1961'
  },
  {
    file: 'sccp.html', abbr: 'SCCP', titleCn: 'Skinny 客户端控制协议',
    eyebrow: 'Skinny Client Control Protocol · Cisco',
    crumb: 'VOIP / LAYER 7 / SCCP',
    tagline: 'Cisco IP 电话与 CallManager 之间的瘦客户端信令，用二进制消息完成注册、摘机与按键上报。',
    facts: [['协议族', 'VoIP / 信令'], ['OSI 层次', '第 7 层'], ['厂商', 'Cisco'], ['默认端口', 'TCP 2000'], ['消息格式', '长度 + 保留 + 消息 ID'], ['加密版本', 'SCCPS（TLS）']],
    overview: {
      paras: [
        'SCCP（常称 Skinny）是 Cisco 专有的 IP 电话控制协议。电话机作为"瘦客户端"只负责媒体编解码和用户交互，所有呼叫控制逻辑都集中在 CallManager 上。',
        '消息用固定头加可变长字段组成：4 字节长度、1 字节保留、4 字节消息 ID，后面是各消息特有的参数。CallManager 通过下发 RegisterAck、SetLine、OpenReceiveChannel 等消息指挥电话机完成呼叫。'
      ],
      callout: { title: '为什么从 IAX2 页拆出', text: 'IAX2 是 Asterisk 的开源压缩信令协议，SCCP 是 Cisco 的二进制瘦客户端协议，两者报文结构、消息集和实现生态完全不同。把它们放在同一页会掩盖各自的协议细节。' }
    },
    format: {
      title: 'SCCP 消息头 + Register 消息', en: 'SCCP Header & Register Message',
      intro: ['所有 SCCP 消息共享固定头；Register 消息在其后携带设备名、IP 地址与设备类型，用于向 CallManager 注册。'],
      diagramTitle: 'SCCP MESSAGE · HEADER + REGISTER',
      diagramSub: 'Length · Reserved · MessageID · DeviceName · DeviceIP · DeviceType',
      maxBits: 32,
      legend: L([[0, '消息长度'], [1, '保留字段'], [2, '消息类型'], [3, '设备名称'], [4, '设备地址'], [5, '设备类型']]),
      rows: [
        R([['len', 'Length', '32 bit', 12, 0], ['rsv', 'Reserved', '8 bit', 4, 1], ['msgid', 'MessageID', '32 bit', 12, 2], ['rsv2', 'Reserved', '8 bit', 4, 1]]),
        R([['devname', 'DeviceName', '16 B', 14, 3], ['devip', 'DeviceIP', '4 B', 10, 4], ['devtype', 'DeviceType', '32 bit', 8, 5]])
      ]
    },
    fields: [
      F(['len', 'Length', '消息长度', '32 bit', '固定头', 0, '整个消息的长度，小端序。接收端据此读取完整消息，也用于分包重组。', '小端 32 bit', '决定了消息边界']),
      F(['rsv', 'Reserved', '保留', '8 bit', '固定头', 1, '保留字段，通常为 0。部分版本用作校验或扩展标记。', '通常 0', '兼容性占位']),
      F(['msgid', 'MessageID', '消息标识', '32 bit', '固定头', 2, '消息类型编号，如 0x0009 Register、0x000A RegisterAck、0x0011 KeepAlive、0x001D KeypadButton。', '小端 32 bit', '决定后续字段结构']),
      F(['rsv2', 'Reserved', '保留', '8 bit', '固定头', 1, '头部的第二个保留字节，与前一个保留字段连续。', '通常 0', '保持头对齐']),
      F(['devname', 'DeviceName', '设备名称', '16 B', '注册参数', 3, '电话机的 MAC 地址格式标识，如 SEP001122334455。CallManager 用它匹配设备配置。', 'SEP + MAC', '设备身份']),
      F(['devip', 'DeviceIP', '设备 IP', '4 B', '注册参数', 4, '电话机当前的 IPv4 地址，作为媒体流的目的地址与 RTP 端点。', 'IPv4 地址', '媒体寻址']),
      F(['devtype', 'DeviceType', '设备类型', '32 bit', '注册参数', 5, '设备型号编号，用于 CallManager 下发对应的按钮布局与功能集。', '型号编号', '决定功能集'])
    ],
    sections: [
      { id: 'register', num: '03', title: '注册流程', en: 'Registration', intro: '电话机开机后先注册到 CallManager，随后才能接收线路配置与呼叫指令。', table: T(['步骤', '消息', '方向', '作用'], [['1', 'Register', '电话 → CallManager', '上报设备名、IP、型号'], ['2', 'RegisterAck', 'CallManager → 电话', '确认注册并下发 KeepAlive 间隔'], ['3', 'SetLine', 'CallManager → 电话', '配置线路号码与标签'], ['4', 'KeepAlive', '双向', '周期保活，检测设备在线状态']]) },
      { id: 'call', num: '04', title: '呼叫控制消息', en: 'Call Control', intro: '呼叫过程由一组短小的二进制消息驱动，电话机只执行指令并上报用户动作。', table: T(['MessageID', '消息', '触发场景'], [['0x0142', 'OpenReceiveChannel', '准备接收 RTP 媒体流'], ['0x018A', 'StartMediaTransmission', '开始发送 RTP 媒体流'], ['0x001D', 'KeypadButton', '用户按键（DTMF）上报'], ['0x0009', 'OffHook / OnHook', '摘机与挂机状态变化']]) },
      { id: 'compare', num: '05', title: '与其他信令对比', en: 'Comparison', intro: 'SCCP 走二进制紧凑编码，SIP 走文本行，IAX2 主打压缩与 NAT 穿透。', table: T(['维度', 'SCCP', 'SIP', 'IAX2'], [['编码', '二进制', '文本', '二进制压缩'], ['控制方式', '集中式 CallManager', '分布式', '对等 / Asterisk'], ['可读性', '差', '好', '中'], ['典型设备', 'Cisco IP 电话', '通用软电话 / 网关', 'Asterisk 生态']]) },
      { id: 'security', num: '06', title: 'SCCPS 与加密', en: 'SCCPS', intro: '明文 SCCP 容易被嗅探和伪造，生产环境应使用 TLS 封装的 SCCPS。', callout: { title: '媒体加密需要另配', text: 'SCCPS 只保护信令通道。RTP 媒体流仍要依靠 SRTP 加密。只启用 SCCPS 而不启用 SRTP，通话内容依然可能被窃听。' }, table: T(['项目', 'SCCP', 'SCCPS'], [['信令传输', 'TCP 2000 明文', 'TCP 2748 + TLS'], ['设备认证', '仅设备名', '证书'], ['抓包可见性', '消息内容明文', '仅 TLS 记录']]) }
    ],
    relatedNum: '07',
    related: REL([['IAX2', 'IAX2 · 另一种电话信令', 0], ['SIP', 'SIP · 文本信令', 1], ['H.225', 'H.225 · H.323 控制面', 2], ['RTP', 'RTP · 媒体承载', 3]]),
    reference: 'Cisco Skinny Client Control Protocol Specification'
  },
  {
    file: 'directaccess.html', abbr: 'DirectAccess', titleCn: 'DirectAccess 无缝远程接入',
    eyebrow: 'Windows DirectAccess · IPv6 + IPsec',
    crumb: 'MS / LAYER 7 / DIRECTACCESS',
    tagline: '让域内客户端无需手动拨 VPN，只要能上网就自动建立到企业内网的 IPsec 隧道。',
    facts: [['协议族', 'Microsoft / 远程接入'], ['OSI 层次', '第 7 层'], ['承载', 'IPv6 + IPsec ESP'], ['连接触发', '开机即连 · 自动'], ['关键组件', 'NLS / GSLB / DA 服务器'], ['认证', '证书 + 计算机凭据']],
    overview: {
      paras: [
        'DirectAccess 是 Windows 企业版的远程接入技术。客户端开机后自动探测网络，通过 NAT64/DNS64 或 6to4、Teredo 等过渡机制获得 IPv6 连通性，再与企业的 DirectAccess 服务器建立 IPsec 隧道。',
        '用户体验上它像"永远在线的内网连接"：员工访问内网资源不需要点连接按钮，内网应用也可以通过强制隧道或应用服务器名解析自动走隧道回来。'
      ],
      callout: { title: '为什么从 RDP 页拆出', text: 'RDP 是远程桌面显示协议，DirectAccess 是网络层远程接入框架。前者传输键盘鼠标与屏幕图像，后者建立 IPsec 隧道承载任意流量。唯一的共同点只是"远程办公"这个使用场景。' }
    },
    format: {
      title: 'DirectAccess 隧道封装结构', en: 'DirectAccess IPsec Tunnel Encapsulation',
      intro: ['客户端与 DA 服务器之间用 IPsec ESP 隧道承载内层 IPv6 流量；外层地址由过渡机制决定。'],
      diagramTitle: 'DIRECTACCESS · IPSEC TUNNEL ENCAPSULATION',
      diagramSub: '外层 IPv6 · ESP SPI · 序列号 · IV · 内层数据包 · 加密载荷 · ICV',
      maxBits: 32,
      legend: L([[0, '外层 IPv6 头'], [1, 'ESP 安全参数'], [2, '序列号'], [3, '初始化向量'], [4, '内层原始数据报'], [5, '加密载荷']]),
      rows: [
        R([['outhdr', 'Outer IPv6', '40 B', 10, 0], ['spi', 'ESP SPI', '32 bit', 6, 1], ['seq', 'Seq Number', '32 bit', 6, 2], ['iv', 'IV', '变长', 10, 3]]),
        R([['inhdr', 'Inner IPv6', '40 B', 10, 4], ['payload', 'Encrypted Payload', '变长', 12, 5], ['icv', 'ESP ICV', '变长', 6, 1]])
      ]
    },
    fields: [
      F(['outhdr', 'Outer IPv6', '外层 IPv6 头', '40 B', '隧道封装', 0, '外层地址用于在公网或 IPv4 网络上传输。根据网络环境可能是原生 IPv6、6to4 或 Teredo 地址。', '过渡机制决定', '承载可达性']),
      F(['spi', 'ESP SPI', '安全参数索引', '32 bit', '隧道封装', 1, '与目的地址、安全协议一起唯一标识一条 SA。接收端据此选择解密密钥与算法。', '32 bit', '定位安全关联']),
      F(['seq', 'Seq Number', '序列号', '32 bit', '隧道封装', 1, 'ESP 序列号，用于防重放。接收端维护滑动窗口，拒绝重复或过旧的包。', '单调递增', '防重放保护']),
      F(['iv', 'IV', '初始化向量', '变长', '隧道封装', 3, '加密算法的初始化向量，确保相同明文加密出不同密文。长度取决于所选算法。', '算法相关', '保证语义安全']),
      F(['inhdr', 'Inner IPv6', '内层 IPv6 头', '40 B', '隧道内容', 4, '被隧道封装的原始 IPv6 数据包。目标是企业内网资源，源是客户端的内网 IPv6 地址。', '内网 IPv6', '真正的通信终点']),
      F(['payload', 'Encrypted Payload', '加密载荷', '变长', '隧道内容', 5, '内层数据包的载荷部分被 AES 等算法加密，中间网络设备无法读取应用层内容。', 'AES-128 / AES-256', '机密性保护']),
      F(['icv', 'ESP ICV', '完整性校验值', '变长', '隧道封装', 1, '认证标签，覆盖 ESP 头与密文。篡改检测失败的包会被直接丢弃。', 'HMAC / GCM 标签', '完整性校验'])
    ],
    sections: [
      { id: 'components', num: '03', title: '核心组件', en: 'Components', intro: 'DirectAccess 由若干 Windows 组件协同完成自动连接与内网访问。', table: T(['组件', '作用', '部署位置'], [['NLS', '网络位置服务器，判断客户端在内网还是外网', '内网 HTTPS 站点'], ['GSLB', '全局服务器负载均衡，返回距离最近的 DA 服务器', 'DMZ / 公网'], ['DA Server', '终止 IPsec 隧道，转发内网流量', 'DMZ 双网卡'], ['DNS64 / NAT64', '让 IPv6 客户端访问仅支持 IPv4 的内网资源', '内网']]) },
      { id: 'flow', num: '04', title: '连接建立流程', en: 'Connection Flow', intro: '从开机到可访问内网资源，客户端自动完成探测、寻址隧道建立三步。', table: T(['步骤', '动作', '关键点'], [['1', '探测 NLS', '能访问即判定在内网，不建立隧道'], ['2', '获取 IPv6', '原生 IPv6 / 6to4 / Teredo 过渡'], ['3', '解析 DA 服务器', 'GSLB 返回最优入口地址'], ['4', 'IPsec 握手', '计算机证书认证，建立 ESP SA'], ['5', '访问内网', '强制隧道或应用服务器名分流']]) },
      { id: 'tunnel', num: '05', title: '隧道模式选择', en: 'Tunnel Modes', intro: 'DirectAccess 支持强制隧道与拆分隧道两种流量策略，取舍在安全与带宽之间。', callout: { title: '强制隧道的代价', text: '强制隧道把所有流量回传企业内网，便于统一审计与过滤，但客户端的上网流量都要绕行，延迟和带宽消耗明显。拆分隧道只让内网地址走隧道，体验更好但需要严格的应用服务器名管理。' }, table: T(['模式', '流量走向', '适用场景'], [['强制隧道', '全部流量经 DA 服务器', '强合规、统一出口审计'], ['拆分隧道', '仅内网地址走隧道', '普通办公、节省带宽'], ['应用服务器名', '按名称列表分流', '精细控制、混合云']]) },
      { id: 'compare', num: '06', title: '与传统 VPN 对比', en: 'VPN Comparison', intro: 'DirectAccess 解决的是"免操作、始终在线"，传统 VPN 胜在兼容性与部署简单。', table: T(['维度', 'DirectAccess', '传统 VPN'], [['连接动作', '开机自动', '用户手动拨号'], ['认证凭据', '计算机 + 用户证书', '用户名口令 / MFA'], ['客户端', 'Windows 企业版内置', '厂商客户端'], ['部署复杂度', '高（IPv6 + PKI）', '中'], ['网络要求', '需要 IPv6 过渡', '任意网络']]) }
    ],
    relatedNum: '07',
    related: REL([['IPsec', 'IPsec · 隧道基础', 0], ['ESP', 'ESP · 封装载荷', 1], ['IKEv2', 'IKEv2 · 密钥协商', 2], ['IPv6', 'IPv6 · 承载网络', 3]]),
    reference: 'Microsoft DirectAccess 部署指南 · RFC 4303'
  },
  {
    file: 'ethernet-ip.html', abbr: 'EtherNet/IP', titleCn: '工业以太网协议',
    eyebrow: 'EtherNet/IP · Common Industrial Protocol · ODVA',
    crumb: 'ICS / LAYER 7 / ETHERNET-IP',
    tagline: '把 CIP 应用层协议封装在 TCP/UDP 之上，让工业控制器与上位机用标准以太网通信。',
    facts: [['协议族', '工业控制 / ODVA'], ['OSI 层次', '第 7 层'], ['应用层', 'CIP'], ['显式报文', 'TCP 44818'], ['隐式报文', 'UDP 2222'], ['组织', 'ODVA']],
    overview: {
      paras: [
        'EtherNet/IP 名字里的 IP 指的是 Industrial Protocol（CIP），不是互联网协议。它把 CIP 服务对象模型搬到标准以太网和 TCP/IP 上，用封装头（Encapsulation Header）承载 CIP 消息。',
        '通信分两类：显式报文用 TCP 44818，按需请求—应答，适合配置与数据采集；隐式报文（I/O 报文）用 UDP 2222，周期性强、开销低，适合控制器与远程 IO 之间的实时数据交换。'
      ],
      callout: { title: '为什么从 EtherCAT 页拆出', text: 'EtherNet/IP 与 EtherCAT 虽都叫"工业以太网"，但一个是 ODVA 的 CIP 体系、用标准 TCP/UDP 栈，另一个是 Beckhoff 的专用实时以太网、用特定以太类型帧。两者报文格式完全不同。' }
    },
    format: {
      title: 'CIP 封装头 · 24 字节', en: 'CIP Encapsulation Header',
      intro: '所有显式报文都以 24 字节封装头开始，后面跟 CIP 服务消息与数据。',
      diagramTitle: 'ENCAPSULATION HEADER · 24 BYTES',
      diagramSub: 'Command · Length · Session Handle · Status · Sender Context · Options',
      maxBits: 32,
      legend: L([[0, '命令'], [1, '数据长度'], [2, '会话句柄'], [3, '状态'], [4, '发送方上下文'], [5, '选项']]),
      rows: [
        R([['cmd', 'Command', '16 bit', 16, 0], ['len', 'Length', '16 bit', 16, 1]]),
        R([['sess', 'Session Handle', '32 bit', 32, 2]]),
        R([['status', 'Status', '32 bit', 32, 3]]),
        R([['ctx', 'Sender Context', '64 bit', 32, 4]]),
        R([['opts', 'Options', '32 bit', 32, 5]])
      ]
    },
    fields: [
      F(['cmd', 'Command', '命令', '16 bit', '封装头', 0, '报文类型：0x0065 RegisterSession、0x0066 UnRegisterSession、0x006F ListIdentity、0x0070 SendRRData。', '0x0065 / 0x0070', '决定后续数据结构']),
      F(['len', 'Length', '数据长度', '16 bit', '封装头', 1, '封装头之后的数据长度（字节）。接收端据此读取完整的 CIP 消息。', '字节数', '报文边界']),
      F(['sess', 'Session Handle', '会话句柄', '32 bit', '封装头', 2, 'RegisterSession 成功后由服务器返回，后续请求必须携带。类似会话令牌。', '服务器分配', '会话复用']),
      F(['status', 'Status', '状态', '32 bit', '封装头', 3, '请求中为 0；应答中非 0 表示错误，如 0x0001 无效命令、0x0003 无效会话。', '0 表示成功', '差错诊断']),
      F(['ctx', 'Sender Context', '发送方上下文', '64 bit', '封装头', 4, '客户端填入的任意值，服务器原样回传，用于匹配异步请求与应答。', '8 字节不透明值', '请求—应答配对']),
      F(['opts', 'Options', '选项', '32 bit', '封装头', 5, '保留给协议扩展，当前必须为 0。', '0', '扩展保留'])
    ],
    sections: [
      { id: 'cip', num: '03', title: 'CIP 对象模型', en: 'CIP Object Model', intro: 'CIP 把设备能力抽象成对象、实例与属性，上位机通过服务码读写它们。', table: T(['概念', '含义', '例子'], [['对象 Object', '一类设备功能', 'Identity (0x01)、Assembly (0x04)'], ['实例 Instance', '该对象的具体条目', '第 1 组装配数据'], ['属性 Attribute', '实例的可读写项', '供应商 ID、序列号'], ['服务 Service', '对属性执行的操作', 'Get_Attribute_Single (0x0E)']]) },
      { id: 'msg', num: '04', title: '显式与隐式报文', en: 'Explicit & Implicit', intro: '两种报文走不同传输层，分别服务配置采集与实时 IO。', table: T(['维度', '显式报文', '隐式报文'], [['传输层', 'TCP 44818', 'UDP 2222'], ['触发方式', '请求—应答', '周期 / 事件触发'], ['典型用途', '读标签、下载配置', '控制器与 IO 交换数据'], ['开销', '较大', '小，可预配置连接']]) },
      { id: 'session', num: '05', title: '会话建立流程', en: 'Session Flow', intro: '显式通信前必须先注册会话，拿到会话句柄后才能发送 CIP 服务请求。', table: T(['步骤', '命令', '说明'], [['1', 'ListIdentity', '发现网络中可用的 EtherNet/IP 设备'], ['2', 'RegisterSession', '请求建立会话，返回 Session Handle'], ['3', 'SendRRData', '携带 CIP 服务消息读写对象属性'], ['4', 'UnRegisterSession', '关闭会话，释放资源']]) },
      { id: 'family', num: '06', title: 'CIP 家族', en: 'CIP Family', intro: '同一套 CIP 应用层可以跑在不同物理网络上，EtherNet/IP 只是其中一种承载。', callout: { title: '同名不同物', text: 'EtherNet/IP 与 EtherCAT 名字相似但协议栈完全不同。前者用标准以太网帧 + TCP/UDP + CIP，后者用专用以太类型帧 0x88A4 与过程数据对象。ControlNet 和 DeviceNet 才是与 EtherNet/IP 共用 CIP 的兄弟协议。' }, table: T(['承载网络', '协议', '特点'], [['以太网 + TCP/UDP', 'EtherNet/IP', '标准以太网，通用性强'], ['令牌总线', 'ControlNet', '确定性调度，同轴介质'], ['CAN 总线', 'DeviceNet', '低成本，设备级连接']]) }
    ],
    relatedNum: '07',
    related: REL([['ControlNet', 'ControlNet · CIP 同族', 0], ['EtherCAT', 'EtherCAT · 实时以太网对比', 1], ['PROFINET', 'PROFINET · 西门子方案', 2], ['Ethernet', 'Ethernet · 承载网络', 3]]),
    reference: 'ODVA CIP Specification Vol.1 · RFC 44818'
  },
  {
    file: 'controlnet.html', abbr: 'ControlNet', titleCn: '控制网',
    eyebrow: 'ControlNet · Deterministic Token Bus · ODVA',
    crumb: 'ICS / LAYER 2 / CONTROLNET',
    tagline: '用确定性令牌总线调度通信，让控制器与远程 IO 在共享同轴介质上获得可预测的响应时间。',
    facts: [['协议族', '工业控制 / ODVA'], ['OSI 层次', '第 2 层'], ['应用层', 'CIP'], ['速率', '5 Mbps'], ['介质', '同轴电缆 / 光纤'], ['调度', '令牌 + 周期扫描']],
    overview: {
      paras: [
        'ControlNet 是 Rockwell 提出的工业现场总线，采用确定性令牌传递介质访问控制。令牌在网络中按逻辑环传递，只有持令牌的节点才能发送数据，因此不会发生以太网那样的冲突与退避。',
        '它把通信时间划分为固定的网络更新时间（NUT），每个周期内的时间片预先分配给调度型数据（如 IO 刷新）和非调度型数据（如组态、诊断）。这种设计让控制循环的响应时间可预测。'
      ],
      callout: { title: '为什么从 EtherCAT 页拆出', text: 'ControlNet 是令牌总线，用同轴电缆、5 Mbps、确定性时隙调度；EtherCAT 是以太网型协议，用"飞过读取"机制在主站与从站间传递帧。两者介质、MAC 方式和帧格式都不同，只是都属于工业网络。' }
    },
    format: {
      title: 'ControlNet 帧结构', en: 'ControlNet Frame',
      intro: '帧由前导码、帧控制、地址、链路 CRC 与数据区组成，数据区承载 CIP 报文或过程数据。',
      diagramTitle: 'CONTROLNET FRAME · TOKEN BUS',
      diagramSub: 'Preamble · Frame Control · Dest · Source · LCRC · Data · CRC',
      maxBits: 32,
      legend: L([[0, '前导码'], [1, '帧控制'], [2, '目的地址'], [3, '源地址'], [4, '链路 CRC'], [5, '数据区']]),
      rows: [
        R([['preamble', 'Preamble', '变长', 6, 0], ['fc', 'Frame Control', '16 bit', 6, 1], ['da', 'Dest Addr', '8 bit', 5, 2], ['sa', 'Src Addr', '8 bit', 5, 3], ['lcrc', 'LCRC', '16 bit', 6, 4]]),
        R([['data', 'Data / CIP', '变长', 18, 5], ['crc', 'CRC', '16 bit', 6, 4]])
      ]
    },
    fields: [
      F(['preamble', 'Preamble', '前导码', '变长', '帧头', 0, '用于接收端时钟同步与帧边界识别，长度随物理层实现变化。', '物理层相关', '位同步']),
      F(['fc', 'Frame Control', '帧控制', '16 bit', '帧头', 1, '标识帧类型与调度属性：调度型 / 非调度型 / 令牌帧，并携带序列号用于重复检测。', '帧类型 + 序号', '区分调度数据']),
      F(['da', 'Dest Addr', '目的地址', '8 bit', '帧头', 2, '目的节点地址。ControlNet 使用 8 位地址，支持广播与组播寻址。', '0–255', '节点寻址']),
      F(['sa', 'Src Addr', '源地址', '8 bit', '帧头', 3, '发送节点地址，接收端据此确认数据来源并做重复帧过滤。', '0–255', '来源标识']),
      F(['lcrc', 'LCRC', '链路 CRC', '16 bit', '帧头', 4, '覆盖帧头部分的循环冗余校验，在地址字段出错时快速丢弃，避免误投。', '16 bit CRC', '头部完整性']),
      F(['data', 'Data / CIP', '数据区', '变长', '载荷', 5, '承载 CIP 报文或周期过程数据。长度受 NUT 时间片限制，保证最坏情况下的确定性。', 'CIP 消息 / IO 数据', '业务载荷']),
      F(['crc', 'CRC', '帧校验', '16 bit', '帧尾', 4, '覆盖整个数据区的 CRC，检测到错误时丢弃该帧，由上层决定是否重传。', '16 bit CRC', '差错检测'])
    ],
    sections: [
      { id: 'token', num: '03', title: '令牌传递', en: 'Token Passing', intro: '只有持有令牌的节点可以发送，令牌按逻辑环依次传递，从根本上避免冲突。', table: T(['机制', '说明', '效果'], [['逻辑环', '节点按地址排列成环，令牌单向传递', '无碰撞'], ['令牌持有时间', '每个节点发送数据的时间上限', '防止单节点独占'], ['令牌超时', '令牌丢失后由监视节点重新生成', '故障恢复']]) },
      { id: 'nut', num: '04', title: '网络更新时间', en: 'Network Update Time', intro: 'NUT 是 ControlNet 确定性的核心：把时间切成固定周期，周期性数据占用预留时隙。', callout: { title: '确定性来自时间表', text: '调度型数据（如控制器输出到 IO 模块）在每个 NUT 的固定时刻发送，延迟上限可计算。非调度型数据（如上位机读诊断）只使用剩余带宽，不影响控制循环的时序。' }, table: T(['项目', '说明', '典型值'], [['NUT', '网络更新周期', '2–100 ms 可配'], ['调度时隙', '预留给实时 IO', '按配置分配'], ['非调度时隙', '组态与诊断流量', '剩余带宽']]) },
      { id: 'family', num: '05', title: 'CIP 家族定位', en: 'CIP Family', intro: 'ControlNet、EtherNet/IP 与 DeviceNet 共用 CIP 应用层，差异在底层承载。', table: T(['协议', '物理层', '速率', '定位'], [['ControlNet', '同轴 / 光纤', '5 Mbps', '确定性控制层'], ['EtherNet/IP', '以太网', '100 Mbps+', '通用工业以太网'], ['DeviceNet', 'CAN 总线', '125–500 kbps', '低成本设备层']]) },
      { id: 'media', num: '06', title: '介质与拓扑', en: 'Media & Topology', intro: '同轴总线与光纤介质可混用，通过中继器扩展距离与节点数。', table: T(['介质', '特点', '典型距离'], [['同轴 RG-6', '总线型，成本低', '段长 1000 m 以内'], ['光纤', '抗干扰，适合强电环境', '可达数公里'], ['中继器', '延长距离并隔离故障段', '按产品而定']]) }
    ],
    relatedNum: '07',
    related: REL([['EtherNet/IP', 'EtherNet/IP · CIP 同族', 0], ['EtherCAT', 'EtherCAT · 实时以太网', 1], ['CAN', 'CAN · DeviceNet 底层', 2], ['PROFINET', 'PROFINET · 西门子方案', 3]]),
    reference: 'ControlNet Specification · ODVA CIP Specification'
  }
];

PAGES.forEach(p => {
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  if (typeof p.format.intro === 'string') p.format.intro = [p.format.intro];
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
