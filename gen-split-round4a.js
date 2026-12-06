/* 第四轮拆分 A：应用与接口批
 * S/MIME、6to4、Teredo、gRPC、GraphQL、SOAP、mDNS
 * 这些协议各有独立报文格式/封装，此前被合并为 TLS/IPv6/HTTP/DNS 的别名。
 */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'protocols', 'pages');
const C = ['#1f639e', '#25808e', '#74569c', '#a57322', '#2f7d5b', '#8396a9'];

const F = a => ({ key: a[0], name: a[1], zh: a[2], bits: a[3], group: a[4], color: C[a[5]], desc: a[6], points: [a[7], a[8]].filter(Boolean) });
const R = r => r.map(([key, name, bits, span, ci, short]) => ({ key, name, bits, span, color: C[ci], ...(short ? { short } : {}) }));
const L = a => a.map(([ci, label]) => ({ color: C[ci], label }));
const REL = a => a.map(([abbr, label, ci]) => ({ abbr, label, color: C[ci] }));
const T = (head, rows) => ({ head, rows });

const PAGES = [
  {
    file: 'smime.html', abbr: 'S/MIME', titleCn: '安全多用途邮件扩展',
    eyebrow: 'Secure/Multipurpose Internet Mail Extensions · RFC 8551',
    crumb: 'TCP/IP / LAYER 7 / S/MIME',
    tagline: '用 CMS 对邮件做数字签名与加密，让邮件内容保密、完整且可验证发件人身份。',
    facts: [['协议族', 'TCP/IP · 邮件安全'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 8551'], ['核心格式', 'CMS (RFC 5652)'], ['依赖', 'X.509 证书'], ['保护', '签名 + 加密']],
    overview: {
      paras: [
        'S/MIME 是邮件的安全扩展，在 MIME 邮件之上增加数字签名与加密能力。签名提供完整性、来源认证与不可否认，加密保证只有收件人能读取正文。它使用 CMS（Cryptographic Message Syntax）封装密码学数据，并以 X.509 证书承载公钥。',
        '它支持签名、加密或两者叠加：签名用发件人私钥对摘要签名，收件人用证书公钥验证；加密用收件人公钥封装内容加密密钥。S/MIME 与传输无关，通常经由 SMTP 投递、POP3/IMAP 收取。'
      ],
      callout: { title: '为什么从 TLS 页拆出', text: 'TLS 保护的是传输通道（ hop-by-hop 的字节流），连接结束保护即终止；S/MIME 保护的是邮件消息本身（end-to-end 的 CMS 对象），消息存在哪里都保持签名与加密。两者只是都用到 X.509 证书，报文格式、作用位置与信任模型完全不同。' }
    },
    format: {
      title: 'CMS SignedData 结构', en: 'CMS SignedData',
      intro: 'S/MIME 签名的核心是 CMS SignedData：它把待签内容、签名值、证书链与算法标识打包成一个 ASN.1 对象。',
      diagramTitle: 'CMS SIGNEDDATA · VERSION / DIGEST-ALGS / ENCAP-CONTENT / CERTS / SIGNER-INFOS',
      diagramSub: '版本 · 摘要算法 · 封装内容 · 证书 · 签名者信息',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '版本'], [1, '算法'], [2, '内容'], [3, '证书'], [4, '签名者'], [5, '可选']]),
      rows: [
        R([['version', 'version', '8 bit', 8, 0], ['digestAlgs', 'digestAlgorithms', '变长', 8, 1], ['encap', 'encapContentInfo', '变长', 8, 2], ['certs', 'certificates', '变长', 8, 3]]),
        R([['signerInfos', 'signerInfos', '变长', 16, 4], ['crls', 'crls (可选)', '变长', 16, 5]])
      ]
    },
    fields: [
      F(['version', 'version', '版本', '8 bit', '头部', 0, 'CMS 语法版本号，SignedData 通常为 1。', '1', '语法版本']),
      F(['digestAlgs', 'digestAlgorithms', '摘要算法', '变长', '算法', 1, '列出签名者使用的消息摘要算法标识，如 SHA-256。', 'SHA-256 等', '摘要算法集']),
      F(['encap', 'encapContentInfo', '封装内容', '变长', '内容', 2, '被签名的原始内容（eContent）及其类型标识；分离签名时 eContent 可省略。', '邮件正文', '被保护数据']),
      F(['certs', 'certificates', '证书集', '变长', '证书', 3, '随签名附上发件人证书链，便于收件人验证签名而无需预先取得证书。', 'X.509 链', '验证材料']),
      F(['signerInfos', 'signerInfos', '签名者信息', '变长', '签名', 4, '每个签名者一项，含签发者序列号、摘要算法、签名算法与signature 值。', '签名值', '核心签名']),
      F(['crls', 'crls', '吊销列表', '变长', '可选', 5, '可选携带证书吊销列表或 OCSP 响应，供收件人检查证书有效性。', '可选', '吊销状态'])
    ],
    sections: [
      { id: 'services', num: '03', title: '四类安全服务', en: 'Security Services', intro: 'S/MIME 通过 CMS 的不同内容类型组合出多种保护。', table: T(['能力', 'CMS 类型', '作用'], [['数字签名', 'SignedData', '完整性、来源认证、不可否认'], ['加密', 'EnvelopedData', '只有指定收件人能解密'], ['签名并加密', 'Signed + Enveloped', '同时提供认证与保密'], ['摘要', 'DigestedData', '仅完整性校验，较少使用']]) },
      { id: 'flow', num: '04', title: '签名与验证流程', en: 'Sign & Verify', intro: '签名在发送端生成，验证在收件端完成，全程不依赖传输通道。', table: T(['阶段', '发送方', '接收方'], [['摘要', '对规范化的正文计算摘要', '对收到的正文重算摘要'], ['签名', '用私钥加密摘要得签名值', '用证书公钥解密签名值'], ['比对', '打包 SignedData 随邮件发送', '两个摘要一致则签名有效'], ['证书', '附带 X.509 证书链', '验证链并查吊销状态']]) },
      { id: 'encap', num: '05', title: '与邮件体系的配合', en: 'Mail Integration', intro: 'S/MIME 内容作为 MIME 部件嵌入邮件，与传输协议解耦。', stack: [{ label: '应用层', names: 'S/MIME · CMS 签名/加密对象', focus: true }, { label: '邮件格式', names: 'MIME · multipart/signed、application/pkcs7-mime' }, { label: '投递', names: 'SMTP · 发送' }, { label: '收取', names: 'POP3 / IMAP · 收取' }, { label: '信任', names: 'X.509 CA · 证书链与吊销' }] },
      { id: 'compare', num: '06', title: '与 PGP 的对比', en: 'vs PGP', intro: 'S/MIME 与 OpenPGP 是两套并列的邮件加密体系。', table: T(['维度', 'S/MIME', 'OpenPGP'], [['信任模型', '集中式 X.509 CA 层级', '分布式信任网 Web of Trust'], ['证书格式', 'X.509', 'PGP 公钥'], ['标准化', 'IETF RFC 8551', 'IETF RFC 4880 (OpenPGP)'], ['集成', '内置于主流邮件客户端', '常需插件或额外工具']]) }
    ],
    relatedNum: '07',
    related: REL([['TLS', 'TLS · 通道安全的对照', 0], ['X.509', 'X.509 · 证书基础', 1], ['SMTP', 'SMTP · 邮件投递', 2], ['ASN.1', 'ASN.1 · CMS 编码', 3]]),
    reference: 'RFC 8551 · RFC 5652 · RFC 5280'
  },

  {
    file: '6to4.html', abbr: '6to4', titleCn: 'IPv6 过渡机制',
    eyebrow: '6to4 · RFC 3056',
    crumb: 'TCP/IP / LAYER 3 / 6to4',
    tagline: '把 IPv6 报文自动封装进 IPv4，让已有 IPv4 网络上的主机无需隧道配置即可互通 IPv6。',
    facts: [['协议族', 'TCP/IP · 过渡机制'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 3056'], ['地址前缀', '2002::/16'], ['封装', 'IPv4 协议号 41'], ['状态', '已弃用 RFC 7526']],
    overview: {
      paras: [
        '6to4 是一种无状态的 IPv6 过渡机制：它把 IPv6 报文直接封装在 IPv4 报文中（协议号 41），并把站点的 IPv4 地址嵌入 IPv6 前缀 2002:aaaa:bbbb::/48，从而自动生成可路由的 IPv6 地址。',
        '边界路由器把 6to4 前缀的流量解封装或封装后经 IPv4 网络转发，与 6to4 中继路由器互通全球 IPv6。它免去了手工配置隧道的麻烦，但因依赖公网中继、地址不对称与安全问题，现已被 RFC 7526 废弃，被双栈与原生 IPv6 取代。'
      ],
      callout: { title: '为什么从 IPv6 页拆出', text: 'IPv6 页讲的是 IPv6 地址与基础报文格式；6to4 是一套独立的过渡机制，定义了专用的 2002::/16 地址结构、IPv4 封装规则与中继发现流程，属于叠加在 IPv6 之上的独立协议，不是 IPv6 的版本变体。' }
    },
    format: {
      title: '6to4 地址结构与封装', en: '6to4 Address & Encapsulation',
      intro: '6to4 用固定前缀 2002::/16 加嵌入的公网 IPv4 地址构成 /48 站点前缀；报文则以 IPv4 协议号 41 直接封装 IPv6。',
      diagramTitle: '6TO4 · 2002::/16 PREFIX + EMBEDDED IPV4 + SLA + INTERFACE ID',
      diagramSub: '固定前缀 · 嵌入 IPv4 · 子网 · 接口标识',
      maxBits: 128, hideRuler: true,
      legend: L([[0, '6to4 前缀'], [1, '嵌入 IPv4'], [2, 'SLA'], [3, '接口 ID'], [4, '封装头'], [5, '载荷']]),
      rows: [
        R([['prefix', '2002::/16', '16 bit', 16, 0], ['v4a', 'IPv4 第 1 八位组', '8 bit', 8, 1, 'IPv4-1'], ['v4b', 'IPv4 第 2 八位组', '8 bit', 8, 1, 'IPv4-2'], ['v4c', 'IPv4 第 3 八位组', '8 bit', 8, 1, 'IPv4-3'], ['v4d', 'IPv4 第 4 八位组', '8 bit', 8, 1, 'IPv4-4']]),
        R([['sla', 'SLA (子网)', '16 bit', 16, 2], ['iid', 'Interface ID', '64 bit', 32, 3]])
      ]
    },
    fields: [
      F(['prefix', '2002::/16', '固定前缀', '16 bit', '地址', 0, '6to4 专用前缀 0x2002，标识这是一个 6to4 派生地址。', '2002', '固定值']),
      F(['v4a', 'IPv4 octet 1', 'IPv4 第 1 段', '8 bit', '地址', 1, '嵌入站点公网 IPv4 地址的第一个八位组。', '首个八位组', '地址嵌入']),
      F(['v4b', 'IPv4 octet 2', 'IPv4 第 2 段', '8 bit', '地址', 1, '嵌入站点公网 IPv4 地址的第二个八位组。', '第二个八位组', '地址嵌入']),
      F(['v4c', 'IPv4 octet 3', 'IPv4 第 3 段', '8 bit', '地址', 1, '嵌入站点公网 IPv4 地址的第三个八位组。', '第三个八位组', '地址嵌入']),
      F(['v4d', 'IPv4 octet 4', 'IPv4 第 4 段', '8 bit', '地址', 1, '嵌入站点公网 IPv4 地址的第四个八位组，至此构成 /48 前缀。', '第四个八位组', '地址嵌入']),
      F(['sla', 'SLA', '站点级聚合', '16 bit', '地址', 2, '站点内部用于划分子网的 16 位字段，相当于 IPv6 的子网 ID。', '16 bit', '内部分网']),
      F(['iid', 'Interface ID', '接口标识', '64 bit', '地址', 3, '接口标识，通常由 MAC 通过 EUI-64 生成，构成完整的 128 位地址。', '64 bit', '接口标识'])
    ],
    sections: [
      { id: 'addr', num: '03', title: '地址生成规则', en: 'Address Derivation', intro: '有公网 IPv4 的站点可自动获得一整块 /48 的 IPv6 地址空间。', table: T(['字段', '取值', '说明'], [['前缀', '2002::/16', '6to4 标识'], ['嵌入地址', '公网 IPv4（4 字节）', '例 192.0.2.1 → c000:0201'], ['站点前缀', '2002:c000:0201::/48', '可划分 65536 个子网'], ['主机地址', '前缀 + SLA + 接口 ID', '完整 128 位']]) },
      { id: 'encap', num: '04', title: '封装与转发', en: 'Encapsulation', intro: '6to4 使用 IPv4 协议号 41 承载 IPv6，边界路由器负责封装与解封装。', stack: [{ label: '源主机', names: 'IPv6 报文（2002:: 源地址）' }, { label: '6to4 路由器', names: '封装：IPv4 proto 41', focus: true }, { label: 'IPv4 网络', names: '公网 IPv4 路由' }, { label: '对端/中继', names: '解封装，转入 IPv6' }, { label: '目标', names: 'IPv6 主机或 6to4 站点' }] },
      { id: 'relay', num: '05', title: '中继与通信场景', en: 'Relay & Scenarios', intro: '6to4 站点与原生 IPv6 之间需经 6to4 中继路由器转发。', table: T(['场景', '路径', '说明'], [['6to4 → 6to4', '两站点直连 IPv4 网络', '按嵌入 IPv4 地址直接封装送达'], ['6to4 → 原生 IPv6', '经 6to4 中继', '中继拥有原生 IPv6 与任播地址'], ['原生 IPv6 → 6to4', '中继解封装转发', '依赖 2002:: 前缀路由聚合']]) },
      { id: 'decline', num: '06', title: '为何被弃用', en: 'Deprecation', intro: 'RFC 7526 已将 6to4 标记为历史，建议迁移。', callout: { title: '主要问题', text: '6to4 依赖公共中继，中继地址伪造与不对称路由导致连接不可靠；嵌入的必须是公网 IPv4，NAT 后不可用；安全上易被用作流量放大与欺骗。随着原生 IPv6 部署与双栈普及，6to4 已被 RFC 7526 正式弃用。' } }
    ],
    relatedNum: '07',
    related: REL([['IPv6', 'IPv6 · 目标协议', 0], ['IPv4', 'IPv4 · 承载网络', 1], ['Teredo', 'Teredo · 另一种过渡机制', 2], ['NAT', 'NAT · 6to4 的局限来源', 3]]),
    reference: 'RFC 3056 · RFC 7526 · RFC 4291'
  },

  {
    file: 'teredo.html', abbr: 'Teredo', titleCn: 'Teredo 隧道',
    eyebrow: 'Teredo Tunneling · RFC 4380',
    crumb: 'TCP/IP / LAYER 3 / Teredo',
    tagline: '把 IPv6 报文封装在 UDP 中穿越 NAT，让处在 NAT 后的主机也能获得 IPv6 连通性。',
    facts: [['协议族', 'TCP/IP · 过渡机制'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 4380'], ['地址前缀', '2001::/32'], ['封装', 'UDP 端口 3544'], ['状态', '基本停用']],
    overview: {
      paras: [
        'Teredo 是一种 IPv6 过渡技术，通过把 IPv6 数据报封装在 UDP 报文里（默认端口 3544），使位于 NAT 之后、没有公网 IPv4 的主机也能获得 IPv6 地址并通信。地址使用 2001::/32 前缀，其中嵌入了客户端公网地址、端口与混淆后的私有地址。',
        'Teredo 由客户端、服务器与中继组成：服务器帮助客户端确定地址并做初始 qualification，中继负责在 IPv4 网络与 IPv6 之间转发封装流量。它作为最后手段的过渡方案，在原生 IPv6 与 6to4 都不可用时才启用，如今多数系统已默认关闭。'
      ],
      callout: { title: '为什么从 IPv6 页拆出', text: 'Teredo 有独立的地址结构（2001::/32）、UDP 封装头、客户端/服务器/中继角色与 qualification 握手流程。它不是 IPv6 报文格式的变体，而是一整套叠加在 UDP/IPv4 之上的隧道系统，与 6to4 也是两套不同机制。' }
    },
    format: {
      title: 'Teredo 封装与地址', en: 'Teredo Encapsulation & Address',
      intro: 'Teredo 把 IPv6 报文放进 UDP，地址前 64 位编码了公网/私网地址与端口信息。',
      diagramTitle: 'TEREDO · UDP(3544) + IPV6 PACKET · 2001::/32 PREFIX + OBFUSCATED ADDR/PORT',
      diagramSub: 'UDP 封装 · 前缀 · 地址端口编码 · 载荷',
      maxBits: 64, hideRuler: true,
      legend: L([[0, 'UDP 头'], [1, '前缀'], [2, '公网地址'], [3, '混淆端口'], [4, '私网地址'], [5, 'IPv6 载荷']]),
      rows: [
        R([['udp', 'UDP Header', '8 bit', 8, 0], ['prefix', '2001::/32', '16 bit', 16, 1], ['pub', 'Public IPv4', '16 bit', 16, 2], ['port', 'Obfuscated Port', '16 bit', 8, 3, 'Obf. Port']]),
        R([['priv', 'Obscured Private IPv4', '16 bit', 16, 4], ['payload', 'IPv6 Packet', '变长', 32, 5]])
      ]
    },
    fields: [
      F(['udp', 'UDP Header', 'UDP 头', '8 bit', '封装', 0, 'UDP 头含源/目的端口，Teredo 服务端口固定为 3544；封装使流量能穿越 NAT。', '端口 3544', '穿越 NAT']),
      F(['prefix', '2001::/32', 'Teredo 前缀', '32 bit', '地址', 1, 'Teredo 专用前缀 2001::/32，区别于 6to4 的 2002::/16。', '2001::/32', '固定前缀']),
      F(['pub', 'Public IPv4', '公网 IPv4', '32 bit', '地址', 2, '客户端经过 NAT 映射后的公网 IPv4 地址，用于定位对端。', '公网地址', 'NAT 外部地址']),
      F(['port', 'Obfuscated Port', '混淆端口', '16 bit', '地址', 3, 'UDP 映射端口按位取反后编码进地址，避免被 NAT 或应用误判。', '取反端口', '端口编码']),
      F(['priv', 'Obscured Private IPv4', '混淆私网地址', '32 bit', '地址', 4, '客户端私网 IPv4 地址按位取反后编码，供对端回复时确定映射方向与端口预测。', '取反私址', '地址编码']),
      F(['payload', 'IPv6 Packet', 'IPv6 报文', '变长', '载荷', 5, '被封装的原始 IPv6 数据报，在收到端由 Teredo 中继或客户端解封装后转发。', 'IPv6 数据报', '被承载数据']),
    ],
    sections: [
      { id: 'roles', num: '03', title: '三种角色', en: 'Roles', intro: 'Teredo 网络由客户端、服务器与中继三类实体协作。', table: T(['角色', '职责', '关键点'], [['Teredo 客户端', '发起 qualification，封装/解封装', '获得 2001:: 地址'], ['Teredo 服务器', '确定客户端公网地址与端口', '不转发业务流量'], ['Teredo 中继', '在 IPv4 与 IPv6 间转发封装流量', '有原生 IPv6 连接']]) },
      { id: 'qual', num: '04', title: 'Qualification 握手', en: 'Qualification', intro: '客户端通过请求/响应确定 NAT 类型并构造自己的 Teredo 地址。', table: T(['步骤', '交互', '目的'], [['1', '客户端 → 服务器 Router Solicitation', '发起探测'], ['2', '服务器 → 客户端 Router Advertisement', '回带观察到的公网地址/端口'], ['3', '客户端构造 2001:: 地址', '嵌入公网与混淆后的私网信息'], ['4', '周期性刷新', '维持 NAT 映射与地址有效']]) },
      { id: 'encap', num: '05', title: '封装层次', en: 'Encapsulation Stack', intro: 'Teredo 在 UDP 之上承载 IPv6，形成多层叠加。', stack: [{ label: '应用', names: 'TCP / UDP over IPv6' }, { label: 'IPv6', names: 'IPv6 报文（2001:: 地址）' }, { label: 'Teredo', names: 'UDP 封装 · 端口 3544', focus: true }, { label: 'IPv4', names: '外层 IPv4 + NAT 映射' }, { label: 'L2', names: 'Ethernet / 接入链路' }] },
      { id: 'status', num: '06', title: '现状与替代', en: 'Current Status', intro: 'Teredo 已基本退出历史舞台。', callout: { title: '为什么停用了', text: 'Teredo 依赖中继、对 NAT 类型敏感、地址编码复杂且存在安全顾虑。随着原生 IPv6 普及与双栈成为主流，加上 RFC 6081 等改进未广泛落地，微软等厂商已在新版系统中默认关闭 Teredo。' } }
    ],
    relatedNum: '07',
    related: REL([['IPv6', 'IPv6 · 目标协议', 0], ['UDP', 'UDP · 承载协议', 1], ['NAT', 'NAT · 穿越对象', 2], ['6to4', '6to4 · 另一种过渡机制', 3]]),
    reference: 'RFC 4380 · RFC 6081 · RFC 3056'
  },

  {
    file: 'grpc.html', abbr: 'gRPC', titleCn: '高性能 RPC 框架',
    eyebrow: 'gRPC · HTTP/2 + Protocol Buffers',
    crumb: 'TCP/IP / LAYER 7 / gRPC',
    tagline: '基于 HTTP/2 与 Protocol Buffers 的高性能远程过程调用框架，广泛用于云原生服务间通信。',
    facts: [['协议族', 'TCP/IP · RPC'], ['OSI 层次', '第 7 层'], ['传输', 'HTTP/2'], ['序列化', 'Protocol Buffers'], ['默认端口', 'TLS 443 / 明文 50051'], ['标准', 'gRPC / CNCF']],
    overview: {
      paras: [
        'gRPC 是一个语言无关的高性能 RPC 框架：服务接口与消息结构用 Protocol Buffers（protobuf）定义，调用被编码为 HTTP/2 上的二进制消息。它天然支持双向流、流控与多路复用，比基于文本的 REST/JSON 更高效。',
        '一次 gRPC 调用把 protobuf 消息封装成 length-prefixed 消息帧（5 字节头 + 载荷），再作为 HTTP/2 的 DATA 帧传输。元数据放在 HTTP/2 头部，状态码通过 trailer 返回，因此客户端能拿到细粒度的调用结果与流状态。'
      ],
      callout: { title: '为什么从 HTTP 页拆出', text: 'HTTP/2 与 HTTP/3 已按各自的分帧格式拆出独立页；gRPC 在其之上定义了自己的 message framing、protobuf 序列化、四种调用模式与状态语义，属于独立的应用层 RPC 协议。若把 gRPC 留在 HTTP 页，就与已拆的 HTTP/2、WebSocket 处理不一致。' }
    },
    format: {
      title: 'gRPC 消息帧', en: 'gRPC Message Frame',
      intro: 'gRPC 在 HTTP/2 DATA 帧里传输 length-prefixed 消息：1 字节压缩标志 + 4 字节长度 + protobuf 载荷。',
      diagramTitle: 'GRPC MESSAGE · COMPRESSED-FLAG + MESSAGE-LENGTH + PROTOBUF PAYLOAD',
      diagramSub: '压缩标志 · 消息长度 · 序列化载荷',
      maxBits: 40, hideRuler: true,
      legend: L([[0, '压缩标志'], [1, '长度'], [2, '载荷'], [3, 'HTTP/2'], [4, '元数据'], [5, '状态']]),
      rows: [
        R([['compressed', 'Compressed', '8 bit', 8, 0, 'Compr.'], ['length', 'Length', '32 bit', 24, 1], ['message', 'Message (protobuf)', '变长', 32, 2]]),
        R([['headers', 'HTTP/2 HEADERS', '变长', 16, 4], ['trailer', 'grpc-status Trailer', '变长', 16, 5]])
      ]
    },
    fields: [
      F(['compressed', 'Compressed', '压缩标志', '8 bit', '帧头', 0, '1 字节标志，0 表示未压缩，1 表示载荷用 header 中声明的压缩算法压缩。', '0 / 1', '是否压缩']),
      F(['length', 'Length', '消息长度', '32 bit', '帧头', 1, '4 字节大端无符号整数，表示随后 protobuf 消息体的字节数。', '大端 32 bit', '载荷长度']),
      F(['message', 'Message', '消息体', '变长', '载荷', 2, '由 protobuf 序列化的请求或响应消息，字段按 .proto 定义的 tag 编码。', 'protobuf', '序列化数据']),
      F(['headers', 'HTTP/2 HEADERS', '头部', '变长', '传输', 3, '携带 content-type、grpc-encoding、grpc-timeout 等元数据，作为 HTTP/2 头部传输。', '元数据', '调用上下文']),
      F(['trailer', 'grpc-status', '状态尾', '变长', '传输', 4, '调用状态放在 HTTP/2 trailer 中，grpc-status 为 0 表示成功，其余为错误码。', '0 = OK', '调用结果']),
    ],
    sections: [
      { id: 'modes', num: '03', title: '四种调用模式', en: 'RPC Patterns', intro: 'gRPC 借助 HTTP/2 的流能力支持一元与流式调用。', table: T(['模式', '客户端', '服务端', '典型用途'], [['一元 RPC', '单条', '单条', '普通请求响应'], ['服务端流', '单条', '多条', '下载、订阅推送'], ['客户端流', '多条', '单条', '上传、批量提交'], ['双向流', '多条', '多条', '实时对话、游戏']]) },
      { id: 'proto', num: '04', title: 'Protocol Buffers 定义', en: 'Protobuf IDL', intro: '接口与消息在 .proto 文件中定义，再由代码生成器生成各语言实现。', stack: [{ label: '契约', names: '.proto service / message 定义', focus: true }, { label: '生成', names: 'protoc 生成客户端/服务端桩代码' }, { label: '编码', names: 'protobuf 二进制序列化' }, { label: '承载', names: 'HTTP/2 DATA 帧' }, { label: '安全', names: 'TLS 加密通道' }] },
      { id: 'status', num: '05', title: '状态码与错误', en: 'Status Codes', intro: 'gRPC 用一套统一状态码表达调用结果，放在 trailer 中。', table: T(['状态', '值', '含义'], [['OK', '0', '调用成功'], ['INVALID_ARGUMENT', '3', '参数错误'], ['NOT_FOUND', '5', '资源不存在'], ['UNAVAILABLE', '14', '服务暂时不可用']]) },
      { id: 'compare', num: '06', title: '与 REST 的对比', en: 'vs REST', intro: 'gRPC 与 REST 是两种主流的服务间通信风格。', table: T(['维度', 'gRPC', 'REST/JSON'], [['传输', 'HTTP/2 强制', 'HTTP/1.1 或 HTTP/2'], ['序列化', 'protobuf 二进制', 'JSON 文本'], ['契约', '.proto 强类型', 'OpenAPI 可选'], ['流式', '原生双向流', '需 SSE/WebSocket']]) }
    ],
    relatedNum: '07',
    related: REL([['HTTP/2', 'HTTP/2 · 底层传输', 0], ['JSON', 'JSON · REST 常用格式', 1], ['GraphQL', 'GraphQL · 另一种 API 风格', 2], ['SOAP', 'SOAP · 传统 RPC 风格', 3]]),
    reference: 'gRPC Core Spec · RFC 7540 · Protocol Buffers'
  },

  {
    file: 'graphql.html', abbr: 'GraphQL', titleCn: 'API 查询语言',
    eyebrow: 'GraphQL · Query Language & Runtime',
    crumb: 'TCP/IP / LAYER 7 / GraphQL',
    tagline: '让客户端按需声明所需数据的 API 查询语言，一次请求即可精确取到嵌套资源。',
    facts: [['协议族', 'TCP/IP · API 查询'], ['OSI 层次', '第 7 层'], ['标准', 'GraphQL 规范'], ['传输', '通常 HTTP POST'], ['格式', 'JSON'], ['类型系统', 'Schema 强类型']],
    overview: {
      paras: [
        'GraphQL 是一种 API 查询语言与运行时：客户端在请求里写明想要哪些字段、嵌套关系与参数，服务端按 Schema 解析并返回结构完全对应的 JSON。它解决了 REST 中常见的过度获取与获取不足问题。',
        'GraphQL 定义三类操作：query（读取）、mutation（写入）与 subscription（订阅推送）。它自带强类型 Schema 与自省机制，客户端可查询服务端支持的类型与字段，配合工具链生成类型安全的代码。'
      ],
      callout: { title: '为什么从 HTTP 页拆出', text: 'GraphQL 有自己的查询语法、Schema 类型系统、操作语义与响应结构，是一套独立的应用层协议；HTTP 只是它的传输载体之一（也可用 WebSocket）。与已拆出的 gRPC、WebSocket 保持一致，GraphQL 也应作为独立页呈现。' }
    },
    format: {
      title: 'GraphQL 请求与响应', en: 'GraphQL Request & Response',
      intro: '一次 GraphQL 交互由查询文档、变量与操作名组成，返回与查询结构对应的 JSON 数据。',
      diagramTitle: 'GRAPHQL REQUEST · QUERY / OPERATION-NAME / VARIABLES · RESPONSE { data, errors }',
      diagramSub: '查询文档 · 操作名 · 变量 · 数据与错误',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '查询'], [1, '操作名'], [2, '变量'], [3, '数据'], [4, '错误'], [5, '传输']]),
      rows: [
        R([['query', 'query', '8 bit', 8, 0], ['opName', 'operationName', '8 bit', 8, 1], ['variables', 'variables', '8 bit', 8, 2], ['transport', 'HTTP POST', '8 bit', 8, 5]]),
        R([['data', 'data', '16 bit', 16, 3], ['errors', 'errors', '16 bit', 16, 4]])
      ]
    },
    fields: [
      F(['query', 'query', '查询文档', '8 bit', '查询', 0, 'GraphQL 查询字符串，声明操作类型、字段、参数与片段；是请求的核心。', 'query / mutation', '声明所需数据']),
      F(['opName', 'operationName', '操作名', '8 bit', '查询', 1, '当文档含多个操作时，用操作名指明要执行哪一个，便于复用与缓存。', '可选', '选择操作']),
      F(['variables', 'variables', '变量', '8 bit', '查询', 2, '以 JSON 对象传入的动态参数，避免字符串拼接，配合 $var 在查询中引用。', 'JSON 对象', '动态参数']),
      F(['transport', 'HTTP POST', '传输', '8 bit', '传输', 5, '最常用 HTTP POST 把请求以 JSON 发送；也可用 GET 或 WebSocket 订阅。', 'POST / WS', '承载方式']),
      F(['data', 'data', '数据', '16 bit', '响应', 3, '响应中的 data 字段，结构与查询字段一一对应，缺失字段为 null。', 'JSON 对象', '查询结果']),
      F(['errors', 'errors', '错误', '16 bit', '响应', 4, '可选的错误数组，含 message、locations 与 path，可与部分成功的 data 并存。', '错误数组', '部分成功']),
    ],
    sections: [
      { id: 'ops', num: '03', title: '三类操作', en: 'Operations', intro: 'GraphQL 用不同的操作类型表达读写与订阅。', table: T(['操作', '关键字', '用途'], [['查询', 'query', '读取数据，可并行取多个字段'], ['变更', 'mutation', '写入数据，按序执行'], ['订阅', 'subscription', '长连接上推送事件流']]) },
      { id: 'schema', num: '04', title: 'Schema 与类型系统', en: 'Type System', intro: 'Schema 定义服务端能提供的类型与字段，是查询的契约。', table: T(['类型', '说明', '示例'], [['Scalar', '标量基础类型', 'Int / String / ID / Boolean'], ['Object', '对象由字段组成', 'type User { id name }'], ['Query/Mutation', '操作入口类型', '定义可查询/变更字段'], ['Introspection', '自省查询', '__schema 查询可用类型']]) },
      { id: 'flow', num: '05', title: '一次查询的执行', en: 'Execution', intro: '服务端把查询逐字段解析，再组装成与查询同构的响应。', stack: [{ label: '客户端', names: '构造 query + variables' }, { label: '传输', names: 'HTTP POST JSON（或 WS）', focus: true }, { label: '解析', names: '校验 against Schema，逐字段 resolver' }, { label: '组装', names: '生成与查询同构的 data' }, { label: '返回', names: 'data + 可选 errors' }] },
      { id: 'compare', num: '06', title: '与 REST 的差异', en: 'vs REST', intro: 'GraphQL 把数据形状的决定权交给客户端，REST 由服务端端点固定。', table: T(['维度', 'GraphQL', 'REST'], [['端点', '单一入口', '多个资源端点'], ['数据形状', '客户端按需声明', '服务端预定义'], ['过度获取', '按需字段避免', '常见'], ['类型契约', 'Schema 强类型 + 自省', 'OpenAPI 等可选']]) }
    ],
    relatedNum: '07',
    related: REL([['HTTP', 'HTTP · 常用传输', 0], ['JSON', 'JSON · 请求响应格式', 1], ['gRPC', 'gRPC · 另一种 API 风格', 2], ['WebSocket', 'WebSocket · 订阅承载', 3]]),
    reference: 'GraphQL Specification (2021) · RFC 8259'
  },

  {
    file: 'soap.html', abbr: 'SOAP', titleCn: '简单对象访问协议',
    eyebrow: 'Simple Object Access Protocol · W3C',
    crumb: 'TCP/IP / LAYER 7 / SOAP',
    tagline: '以 XML 封装消息的 Web Service 协议，用严格的 Envelope 结构实现跨平台的服务调用。',
    facts: [['协议族', 'TCP/IP · Web Service'], ['OSI 层次', '第 7 层'], ['标准', 'W3C SOAP 1.2'], ['编码', 'XML'], ['承载', 'HTTP / SMTP'], ['描述', 'WSDL']],
    overview: {
      paras: [
        'SOAP 是基于 XML 的消息交换协议，用于 Web Service 中结构化的服务调用。一条 SOAP 消息是一个 XML 文档：根元素 Envelope 包含可选的 Header 与必需的 Body，Body 里放调用参数或返回结果。',
        'SOAP 与传输无关，最常绑定 HTTP（SOAP over HTTP），也可用 SMTP 等。配合 WSDL 描述服务接口、WS-Security 提供消息级安全，SOAP 曾是企业级系统集成的主流，如今多被 REST/gRPC 取代，但在金融、电信等遗留系统中仍广泛使用。'
      ],
      callout: { title: '为什么从 HTTP 页拆出', text: 'SOAP 定义了独立的 XML 消息结构（Envelope/Header/Body/Fault）、编码规则与错误处理，HTTP 只是其传输绑定之一。与已拆出的 gRPC、GraphQL、WebSocket 一致，SOAP 作为独立的应用层协议应单独成页。' }
    },
    format: {
      title: 'SOAP 消息结构', en: 'SOAP Envelope',
      intro: 'SOAP 消息以 Envelope 为根，内含可选的 Header 与必需的 Body；出错时 Body 中是 Fault 元素。',
      diagramTitle: 'SOAP ENVELOPE · HEADER (OPT) + BODY + FAULT (ON ERROR)',
      diagramSub: '信封 · 头部 · 主体 · 错误',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '信封'], [1, '头部'], [2, '主体'], [3, '错误'], [4, '传输'], [5, '附件']]),
      rows: [
        R([['envelope', 'Envelope', '8 bit', 8, 0], ['header', 'Header (可选)', '8 bit', 8, 1], ['body', 'Body', '8 bit', 8, 2], ['transport', 'HTTP', '8 bit', 8, 4]]),
        R([['fault', 'Fault (出错时)', '16 bit', 16, 3], ['attachment', 'Attachment (可选)', '16 bit', 16, 5]])
      ]
    },
    fields: [
      F(['envelope', 'Envelope', '信封', '8 bit', '结构', 0, 'SOAP 消息的根元素，声明 SOAP 命名空间，包裹整条消息。', '根元素', '消息边界']),
      F(['header', 'Header', '头部', '8 bit', '结构', 1, '可选，携带认证、事务、路由等控制信息，由中间节点按需处理。', '可选', '控制信息']),
      F(['body', 'Body', '主体', '8 bit', '结构', 2, '必需，包含实际调用的方法与参数（请求），或返回值（响应）。', '必需', '业务数据']),
      F(['transport', 'HTTP', '传输绑定', '8 bit', '传输', 4, 'SOAP 常绑定 HTTP POST，Content-Type 为 application/soap+xml。', 'HTTP POST', '承载方式']),
      F(['fault', 'Fault', '错误', '16 bit', '错误', 3, '出错时 Body 内放 Fault 元素，含 faultcode、faultstring 与 detail。', 'faultcode', '错误描述']),
      F(['attachment', 'Attachment', '附件', '16 bit', '扩展', 5, '通过 MTOM 等机制携带二进制附件，避免把大数据内联进 XML。', 'MTOM', '二进制扩展']),
    ],
    sections: [
      { id: 'struct', num: '03', title: '消息组成', en: 'Message Structure', intro: 'SOAP 消息的所有元素都放在 SOAP 命名空间下，结构严格。', table: T(['元素', '必需', '作用'], [['Envelope', '是', '根元素，标识 SOAP 消息'], ['Header', '否', '可插拔的控制与上下文信息'], ['Body', '是', '调用/响应的实际内容'], ['Fault', '条件', 'Body 内的错误描述']]) },
      { id: 'stack', num: '04', title: 'Web Service 协议栈', en: 'WS Stack', intro: 'SOAP 与 WSDL、UDDI 共同构成传统 Web Service 体系。', stack: [{ label: '服务发现', names: 'UDDI' }, { label: '接口描述', names: 'WSDL · 定义操作与消息' }, { label: '消息', names: 'SOAP · XML Envelope', focus: true }, { label: '安全', names: 'WS-Security · 消息级签名加密' }, { label: '传输', names: 'HTTP / SMTP' }] },
      { id: 'fault', num: '05', title: '错误处理', en: 'Fault', intro: 'SOAP 用 Fault 元素统一表达调用错误。', table: T(['字段', '含义', '示例'], [['faultcode', '错误类别', 'Client / Server / VersionMismatch'], ['faultstring', '可读描述', 'Invalid argument'], ['detail', '应用细节', '具体错误信息']]) },
      { id: 'compare', num: '06', title: '与 REST 的对比', en: 'vs REST', intro: 'SOAP 严格契约化，REST 更轻量灵活。', table: T(['维度', 'SOAP', 'REST'], [['消息格式', 'XML Envelope 强制', 'JSON/XML 任选'], ['契约', 'WSDL 强契约', 'OpenAPI 可选'], ['传输', 'HTTP/SMTP 等', '主要 HTTP'], ['消息级安全', 'WS-Security', '依赖 TLS']]) }
    ],
    relatedNum: '07',
    related: REL([['HTTP', 'HTTP · 常用传输', 0], ['ASN.1', 'ASN.1 · 结构化编码对照', 1], ['gRPC', 'gRPC · 现代 RPC', 2], ['GraphQL', 'GraphQL · 现代 API 查询', 3]]),
    reference: 'W3C SOAP 1.2 · WS-Security · WSDL 2.0'
  },

  {
    file: 'mdns.html', abbr: 'mDNS', titleCn: '多播 DNS',
    eyebrow: 'Multicast DNS · RFC 6762',
    crumb: 'TCP/IP / LAYER 7 / mDNS',
    tagline: '在局域网内用组播做零配置主机名解析，无需中心 DNS 服务器即可互相发现。',
    facts: [['协议族', 'TCP/IP · 名称解析'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 6762'], ['地址', '224.0.0.251 / IPv6 ff02::fb'], ['端口', 'UDP 5353'], ['配合', 'DNS-SD']],
    overview: {
      paras: [
        'mDNS 让局域网设备在没有 DNS 服务器时也能互相解析主机名。它复用 DNS 报文格式，但把查询发到组播地址 224.0.0.251（UDP 5353），持有该名字的设备直接组播回应，从而实现零配置发现。',
        '典型应用是 Bonjour/Avahi 服务发现：设备宣告自己的实例、服务类型与端口，其他设备通过 DNS-SD 浏览可用服务。mDNS 使用 .local 专用域，并通过冲突检测、缓存与抑制重复查询控制组播开销。'
      ],
      callout: { title: '为什么从 DNS 页拆出', text: 'mDNS 虽复用 DNS 报文格式，但它是无服务器的组播协议，定义了独立的组播地址、端口、.local 域语义、冲突检测与查询抑制机制，配套 DNS-SD 服务发现。运行模式与中心化的 DNS 完全不同，值得单独成页。' }
    },
    format: {
      title: 'mDNS 查询报文', en: 'mDNS Query',
      intro: 'mDNS 沿用 DNS 报文头部与 Question 结构，但通过组播地址发送，并用特殊标志位表达意图。',
      diagramTitle: 'MDNS QUERY · ID / FLAGS / QDCOUNT / QUESTION (NAME / TYPE / CLASS)',
      diagramSub: '事务 ID · 标志 · 计数 · 查询项',
      maxBits: 48, hideRuler: true,
      legend: L([[0, '事务 ID'], [1, '标志'], [2, '计数'], [3, '查询名'], [4, '类型'], [5, '类']]),
      rows: [
        R([['id', 'ID', '16 bit', 16, 0], ['flags', 'Flags', '16 bit', 16, 1], ['counts', 'Counts', '32 bit', 16, 2]]),
        R([['qname', 'QNAME', '变长', 16, 3], ['qtype', 'QTYPE', '16 bit', 16, 4], ['qclass', 'QCLASS', '16 bit', 8, 5]])
      ]
    },
    fields: [
      F(['id', 'ID', '事务 ID', '16 bit', '头部', 0, 'mDNS 查询通常置 0（与传统 DNS 用随机 ID 匹配不同，靠组播与名字匹配）。', '通常 0', '事务标识']),
      F(['flags', 'Flags', '标志', '16 bit', '头部', 1, 'mDNS 中兼作意图标志，如缓存刷新位（QU）与unicast-response 位。', '0x0000', '查询意图']),
      F(['counts', 'Counts', '计数', '32 bit', '头部', 2, 'QD/AN/NS/AR 四段计数，指明各类资源记录数量。', '段计数', '结构说明']),
      F(['qname', 'QNAME', '查询名', '变长', '查询', 3, '要解析的主机名，mDNS 中以 .local 结尾，如 printer.local。', '*.local', '本地名称']),
      F(['qtype', 'QTYPE', '查询类型', '16 bit', '查询', 4, '记录类型，如 A、AAAA、SRV、TXT、PTR（服务发现常用）。', 'A / SRV / PTR', '记录类型']),
      F(['qclass', 'QCLASS', '查询类', '16 bit', '查询', 5, '通常为 IN；最高位用作 unicast-response 标志，指示对方单播回应。', 'IN', '类别/标志']),
    ],
    sections: [
      { id: 'zero', num: '03', title: '零配置解析流程', en: 'Zero-Conf Resolution', intro: '设备加入网络后即可用 .local 名字互相访问，无需服务器。', table: T(['步骤', '行为', '说明'], [['1', '主机组播查询', '向 224.0.0.251:5353 问 *.local'], ['2', '持有者组播回应', '所有同网段主机都能听到'], ['3', '其他主机缓存', '按 TTL 缓存应答记录'], ['4', '冲突检测', '宣告前探测名字是否已被占用']]) },
      { id: 'dnssd', num: '04', title: '与 DNS-SD 配合', en: 'DNS-SD', intro: 'DNS-SD 用标准 DNS 记录类型实现服务发现，常与 mDNS 组合。', table: T(['记录', '作用', '示例'], [['PTR', '枚举服务实例', '_http._tcp.local'], ['SRV', '定位主机与端口', '实例 → host:port'], ['TXT', '附加元数据', '路径、版本等键值为'], ['A/AAAA', '解析主机 IP', 'host → IP 地址']]) },
      { id: 'ctrl', num: '05', title: '报文与流量控制', en: 'Traffic Control', intro: 'mDNS 用多种机制抑制组播风暴。', stack: [{ label: '传输', names: 'UDP 5353 组播', focus: true }, { label: '地址', names: 'IPv4 224.0.0.251 / IPv6 ff02::fb' }, { label: '抑制', names: '重复查询抑制、随机退避' }, { label: '缓存', names: '按 TTL 缓存，减少重复查询' }, { label: '域', names: '.local 专用后缀' }] },
      { id: 'compare', num: '06', title: '与 DNS 的差异', en: 'vs DNS', intro: 'mDNS 与 DNS 共享报文格式，但运行方式截然不同。', table: T(['维度', 'mDNS', 'DNS'], [['服务器', '无中心服务器', '层级式 DNS 服务器'], ['通信', '组播', '单播查询'], ['范围', '本地链路', '全球互联网'], ['域名', '.local', '常规域名']]) }
    ],
    relatedNum: '07',
    related: REL([['DNS', 'DNS · 共享报文格式', 0], ['UDP', 'UDP · 传输协议', 1], ['IPv6', 'IPv6 · 组播地址', 2], ['SNMP', 'SNMP · 另一种管理协议', 3]]),
    reference: 'RFC 6762 · RFC 6763 · RFC 1035'
  }
];

PAGES.forEach(p => {
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  if (typeof p.format.intro === 'string') p.format.intro = [p.format.intro];
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
