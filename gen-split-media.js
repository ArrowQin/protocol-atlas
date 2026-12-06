/* 第3批拆分：RTCP / SRTP / DCCP / RSVP 独立详情页 */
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
    file: 'rtcp.html', abbr: 'RTCP', titleCn: '实时传输控制协议',
    eyebrow: 'Real-time Transport Control Protocol · RFC 3550',
    crumb: 'VOIP / LAYER 6 / RTCP',
    tagline: '与 RTP 成对出现，用接收报告反馈丢包、抖动与延迟，让发送端能自适应调整码率。',
    facts: [['协议族', 'VoIP / 多媒体'], ['OSI 层次', '第 6 层'], ['标准', 'RFC 3550'], ['传输', 'UDP（偶数端口）'], ['端口', 'RTP 端口 +1'], ['最小单元', '32 bit 字对齐']],
    overview: {
      paras: [
        'RTCP 是 RTP 的配套控制协议。它通过周期性发送统计报告，让会话中的各方了解网络状况：丢包率、抖动、往返时延、已收包数。发送端据此调整编码码率，接收端据此判断链路质量。',
        'RTCP 报文有几种核心类型：SR（发送端报告）、RR（接收端报告）、SDES（源描述）、BYE（离开）、APP（应用自定义）。所有 RTCP 包都以 4 字节固定头开始，Length 以 32 bit 字为单位。'
      ],
      callout: { title: '为什么用偶数端口', text: 'RTP 用偶数 UDP 端口，RTCP 用紧邻的奇数端口。这种成对约定让防火墙和 NAT 只需开放一组端口就能同时处理媒体与控制。注意：常见实现里 RTP/RTCP 端口奇偶定义 inverses，实际以 SDP 协商为准。' }
    },
    format: {
      title: 'RTCP 公共头 + SR 报文', en: 'RTCP Header & Sender Report',
      intro: ['所有 RTCP 包共享 4 字节头；SR 在头后追加发送端信息和接收报告块。'],
      diagramTitle: 'RTCP COMMON HEADER · 32 BIT',
      diagramSub: 'V · P · RC · PT · Length · SSRC',
      maxBits: 32,
      legend: L([[0, '版本与填充'], [1, '报告块计数'], [2, '包类型'], [3, '长度'], [4, '同步源标识']]),
      rows: [
        R([['v', 'V', '2 bit', 6, 0], ['p', 'P', '1 bit', 5, 0], ['rc', 'RC', '5 bit', 10, 1], ['pt', 'PT', '8 bit', 11, 2]]),
        R([['len', 'Length', '16 bit', 16, 3], ['ssrc', 'SSRC', '32 bit', 16, 4]])
      ]
    },
    fields: [
      F(['v', 'V', '版本', '2 bit', '公共头', 0, 'RTP 版本号，当前为 2。', '当前值 2', '与 RTP 保持一致']),
      F(['p', 'P', '填充位', '1 bit', '公共头', 0, '置 1 表示包尾有填充字节，最后一个填充字节记录填充长度。加密场景常见。', '0 或 1', '影响包尾解析']),
      F(['rc', 'RC', '报告块计数', '5 bit', '公共头', 1, '本包包含的接收报告块（RR block）个数。SR/RR 最多 31 个。', '0–31', '决定后续块数量']),
      F(['pt', 'PT', '包类型', '8 bit', '公共头', 2, 'RTCP 包类型：200=SR、201=RR、202=SDES、203=BYE、204=APP。', '200 SR / 201 RR', '接收端据此解析']),
      F(['len', 'Length', '长度', '16 bit', '公共头', 3, '整个 RTCP 包长度，以 32 bit 字为单位减 1。接收端用它定位包边界。', '单位：32 bit 字 − 1', 'RTCP 包可 compositions 拼接']),
      F(['ssrc', 'SSRC', '同步源', '32 bit', '公共头', 4, '发送该报告的同步源标识符，与 RTP 包中的 SSRC 对应。', '随机 32 bit', '标识媒体源'])
    ],
    sections: [
      { id: 'types', num: '03', title: 'RTCP 包类型', en: 'Packet Types', intro: 'RTCP 用 PT 字段区分报告类型，不同类型承载不同信息。', table: T(['PT', '类型', '作用'], [['200', 'SR 发送端报告', '发送包的数量、字节数、NTP 时间戳'], ['201', 'RR 接收端报告', '丢包率、累计丢包、抖动、LSR/DLSR'], ['202', 'SDES 源描述', 'CNAME、姓名、邮箱等身份信息'], ['203', 'BYE 离开', '告知会话中某源退出'], ['204', 'APP 应用定义', '留给应用自定义扩展']]) },
      { id: 'feedback', num: '04', title: '反馈与自适应', en: 'Feedback & Adaptation', intro: '接收端通过 RR 报告把网络质量反馈给发送端，形成闭环。', callout: { title: 'fraction lost 是关键', text: 'RR 中的 fraction lost 是两次报告间的丢包比例（8 bit 定点数）。发送端看到持续丢包就降码率，看到网络恢复再逐步升码率——WebRTC 的 GCC 拥塞控制正是基于这类反馈。' }, table: T(['指标', '来源', '用途'], [['fraction lost', 'RR', '短期丢包率 → 快速降码率'], ['cumulative lost', 'RR', '累计丢包 → 长期质量评估'], ['interarrival jitter', 'RR', '抖动 → 调整抖动缓冲'], ['DLSR', 'RR', '往返时延 → 估算 RTT']]) },
      { id: 'sr', num: '05', title: '发送端报告扩展', en: 'Sender Report', intro: 'SR 在公共头之后追加 20 字节的发送端信息，用于音视频同步与 RTT 计算。', table: T(['字段', '长度', '作用'], [['NTP timestamp', '8 B', '绝对时钟，用于跨流同步'], ['RTP timestamp', '4 B', '与 RTP 包头同一时基'], ['sender packet count', '4 B', '累计发送包数'], ['sender octet count', '4 B', '累计发送字节数']]) }
    ],
    relatedNum: '06',
    related: REL([['RTP', 'RTP · 媒体载体', 0], ['SRTP', 'SRTP · 加密版本', 1], ['SIP', 'SIP · 信令控制', 2], ['WebRTC', 'WebRTC · 应用场景', 3]]),
    reference: 'RFC 3550 · RFC 3611 (RTCP XR)'
  },
  {
    file: 'srtp.html', abbr: 'SRTP', titleCn: '安全实时传输协议',
    eyebrow: 'Secure Real-time Transport Protocol · RFC 3711',
    crumb: 'VOIP / LAYER 6 / SRTP',
    tagline: '在 RTP 之上提供加密、消息认证与重放保护，开销极小，专为实时媒体设计。',
    facts: [['协议族', 'VoIP / 多媒体'], ['OSI 层次', '第 6 层'], ['标准', 'RFC 3711'], ['加密', 'AES-128 计数器模式'], ['认证', 'HMAC-SHA1'], ['重放保护', '滑动窗口']],
    overview: {
      paras: [
        'SRTP 为 RTP/RTCP 提供机密性、认证和重放保护。它用 AES 计数器模式加密 Payload（只加密媒体内容，头部保持明文以便路由），用 HMAC-SHA1 生成认证标签附加在包尾。',
        '密钥管理由外部协议负责——最常见的是 SDES（SDP 里直传密钥）和 DTLS-SRTP（WebRTC 用 DTLS 握手派生密钥）。SRTP 本身不协商密钥，只使用已经建立的主密钥。'
      ],
      callout: { title: '为什么只加密 Payload', text: 'RTP 头的 SSRC、序列号、时间戳需要被中间设备（如路由器、SFU）读取以做转发和抖动缓冲。因此 SRTP 保留头部明文，只加密 Payload——这是实时场景在安全与性能间的权衡。' }
    },
    format: {
      title: 'SRTP 包结构', en: 'SRTP Packet',
      intro: ['SRTP 在 RTP 包基础上扩展：保留 RTP 头，加密 Payload，追加 MKI（可选）与认证标签。'],
      diagramTitle: 'SRTP PACKET · ENCRYPTED PAYLOAD + TAG',
      diagramSub: 'RTP Header (明文) · Encrypted Payload · MKI? · Auth Tag',
      maxBits: 32,
      legend: L([[0, 'RTP 头（明文）'], [1, '加密负载'], [2, '主密钥标识'], [3, '认证标签']]),
      rows: [
        R([['rtphdr', 'RTP Header', '变长', 16, 0], ['encpayload', 'Encrypted Payload', '变长', 16, 1]]),
        R([['mki', 'MKI', '可选', 8, 2], ['tag', 'Auth Tag', '变长', 24, 3]])
      ]
    },
    fields: [
      F(['rtphdr', 'RTP Header', 'RTP 头', '变长', '明文部分', 0, '完整的 RTP 头保持明文，包含版本、序列号、时间戳、SSRC 和 CSRC。序列号同时用于重放保护。', '通常 12 字节 + CSRC', '中间设备可读']),
      F(['encpayload', 'Encrypted Payload', '加密负载', '变长', '加密部分', 1, '媒体载荷用 AES 计数器模式加密。密钥流由主密钥、SSRC、包索引派生，每个包不同。头部与加密数据间的 RTP 扩展头可选择加密或不加密。', 'AES-CTR · 密钥流按包派生', '只加密载荷，保留头部']),
      F(['mki', 'MKI', '主密钥标识', '可选', '认证部分', 2, 'Master Key Identifier，指出用哪个主密钥加密。密钥轮换时接收端据此选择解密密钥。长度由会话协商决定，可为 0。', '长度可变 · 可为 0', '支持密钥轮换']),
      F(['tag', 'Auth Tag', '认证标签', '变长', '认证部分', 3, 'HMAC-SHA1 计算结果，默认 10 字节（可截短）。覆盖 RTP 头与加密后的 Payload，接收端重算比对以验证完整性。', '默认 80 bit', '防篡改与伪造'])
    ],
    sections: [
      { id: 'crypto', num: '03', title: '加密与认证', en: 'Encryption & Authentication', intro: 'SRTP 的密码学设计针对实时媒体的特点：低延迟、包可能丢失、不能重排缓冲区。', table: T(['机制', '算法', '说明'], [['负载加密', 'AES-CTR', '流模式，不需填充，可随机解密'], ['消息认证', 'HMAC-SHA1', '默认 10 字节标签'], ['密钥派生', 'KDF', '从主密钥派生加密/认证/盐密钥'], ['重放保护', '滑动窗口', '拒绝序列号过旧的包']]) },
      { id: 'key', num: '04', title: '密钥管理', en: 'Key Management', intro: 'SRTP 不定义密钥交换，需借助外部机制建立主密钥。', callout: { title: 'WebRTC 用 DTLS-SRTP', text: 'WebRTC 在 ICE 连通后先跑一轮 DTLS 握手，从 DTLS 的 master secret 导出 SRTP 密钥。这样密钥从不在 SDP 中明文出现，安全性远高于 SDES。' }, table: T(['方案', '方式', '场景'], [['SDES', 'SDP 中明文传密钥', '旧系统，需信令加密'], ['DTLS-SRTP', 'DTLS 握手派生', 'WebRTC 标准做法'], ['MIKEY', '专用密钥交换协议', '运营商 IMS 网络']]) },
      { id: 'srtcp', num: '05', title: 'SRTCP', en: 'Secure RTCP', intro: 'RTCP 也有对应的安全版本 SRTCP，加密与认证机制类似，但增加了 SRTCP 索引。', table: T(['项目', 'SRTP', 'SRTCP'], [['加密对象', 'RTP Payload', 'RTCP 加密块'], ['认证', '必需', '必需'], ['索引', '由序列号推导', '显式 31 bit 索引'], ['重放保护', '滑动窗口', '滑动窗口']]) }
    ],
    relatedNum: '06',
    related: REL([['RTP', 'RTP · 被保护的协议', 0], ['RTCP', 'RTCP · 控制通道', 1], ['DTLS', 'DTLS · 密钥交换', 2], ['TLS', 'TLS · 同族密码学', 3]]),
    reference: 'RFC 3711 · RFC 6188 · RFC 7714 (AES-GCM)'
  },
  {
    file: 'dccp.html', abbr: 'DCCP', titleCn: '数据报拥塞控制协议',
    eyebrow: 'Datagram Congestion Control Protocol · RFC 4340',
    crumb: 'TCP/IP SUITE / LAYER 4 / DCCP',
    tagline: '在 UDP 的报文语义上加上 TCP 式的拥塞控制，为实时应用提供「可靠建连、不可靠传输」的中间道路。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 4 层'], ['标准', 'RFC 4340'], ['传输', 'UDP 风格数据报'], ['拥塞控制', 'TFRC / CCID'], ['连接', '面向连接但不可靠']],
    overview: {
      paras: [
        'DCCP 填补了 TCP 与 UDP 之间的空白：它像 TCP 一样建立连接、做拥塞控制，但像 UDP 一样不保证可靠交付与顺序。这对实时媒体很理想——重传旧视频帧没有意义，但必须对新流量做拥塞控制以免压垮网络。',
        'DCCP 的拥塞控制是可插拔的，通过 CCID（Congestion Control ID）选择算法。默认 CCID-2 使用 TFRC（TCP-Friendly Rate Control），速率波动比 TCP 平缓，更适合流媒体。'
      ],
      callout: { title: '为什么不用 UDP 自己实现', text: 'UDP 没有拥塞控制，大量使用会不公平地挤占 TCP 流量。DCCP 把拥塞控制做进传输层，应用既保留数据报语义，又不会对网络造成破坏性负载。' }
    },
    format: {
      title: 'DCCP 通用头', en: 'DCCP Generic Header',
      intro: ['DCCP 所有包以 16 字节通用头开始。短头部用于数据包的快速路径，长头部另含序列号与 ACK 号。'],
      diagramTitle: 'DCCP GENERIC HEADER · 16 OCTETS',
      diagramSub: 'Src Port · Dst Port · Data Offset · CCVal · CsCov · Checksum',
      maxBits: 64,
      legend: L([[0, '端口'], [1, '数据偏移'], [2, 'CCVal'], [3, '校验和覆盖'], [4, '校验和'], [5, '选项与负载']]),
      rows: [
        R([['sport', 'Src Port', '16 bit', 16, 0], ['dport', 'Dst Port', '16 bit', 16, 0], ['dataoff', 'Data Offset', '8 bit', 16, 1], ['ccval', 'CCVal', '4 bit', 16, 2]]),
        R([['cscov', 'CsCov', '4 bit', 16, 3], ['cksum', 'Checksum', '16 bit', 16, 4], ['opts', 'Options', '变长', 16, 5]])
      ]
    },
    fields: [
      F(['sport', 'Src Port', '源端口', '16 bit', '通用头', 0, '发送方端口号，与目的端口一起标识连接。', '16 bit', '与 TCP/UDP 端口语义一致']),
      F(['dport', 'Dst Port', '目的端口', '16 bit', '通用头', 0, '接收方端口号。', '16 bit', '标识服务']),
      F(['dataoff', 'Data Offset', '数据偏移', '8 bit', '通用头', 1, '以 4 字节为单位的 DCCP 头长度（含通用头、附加头与选项）。接收端据此定位 Payload。', '单位：32 bit 字', '决定 Payload 起点']),
      F(['ccval', 'CCVal', '拥塞控制值', '4 bit', '通用头', 2, '向拥塞控制算法传递的提示信息，具体含义由 CCID 定义。', '4 bit · CCID 相关', '辅助拥塞控制']),
      F(['cscov', 'CsCov', '校验和覆盖', '4 bit', '通用头', 3, '指示校验和覆盖的范围：0=覆盖整个包，1–15=只覆盖前若干字节。部分覆盖用于提高性能。', '0 表示全包覆盖', '可裁剪校验范围']),
      F(['cksum', 'Checksum', '校验和', '16 bit', '通用头', 4, '覆盖伪首部与 DCCP 包的校验和，算法与 UDP 相同（可选为 0 表示未计算）。', '16 bit · 可关闭', '检测传输错误']),
      F(['opts', 'Options', '选项', '变长', '通用头', 5, 'DCCP 选项区，用于协商特性（Feature Negotiation）、时间戳、ACK 等。选项以 TLV 格式编码。', 'TLV 编码', '承载连接控制信息'])
    ],
    sections: [
      { id: 'ccid', num: '03', title: '拥塞控制 ID', en: 'CCID', intro: 'DCCP 把拥塞控制算法抽象成 CCID，连接建立时双方协商使用哪种。', table: T(['CCID', '算法', '特点'], [['2', 'TFRC', 'TCP 友好速率控制，波动平缓'], ['3', 'TCP-Reno', '类似 TCP 的 AIMD 行为'], ['4', 'TFRC-SP', '小包场景优化（ VoIP 适用）']]) },
      { id: 'packet', num: '04', title: '包类型', en: 'Packet Types', intro: 'DCCP 用不同的包类型完成连接建立、数据传输与关闭。', callout: { title: '数据包不重传', text: 'DCCP 的数据包丢了就是丢了，协议不会重传。它只在 ACK 中反馈收到的包号，让发送端知道丢包情况以调整速率——这正是实时应用需要的语义。' }, table: T(['类型', '名称', '作用'], [['REQUEST', '连接请求', '发起方协商 CCID 与特性'], ['RESPONSE', '连接响应', '接收方确认参数'], ['DATA', '数据', '承载上层数据报，不保证送达'], ['ACK', '确认', '反馈收到的包号与丢包信息'], ['CLOSE', '关闭', '正常终止连接']]) },
      { id: 'compare', num: '05', title: '与 TCP/UDP 对比', en: 'TCP vs UDP vs DCCP', intro: 'DCCP 的定位是「有拥塞控制的数据报」，理解它与两端的差异有助于选型。', table: T(['特性', 'TCP', 'UDP', 'DCCP'], [['可靠交付', '是', '否', '否'], ['拥塞控制', '是', '否', '是'], ['连接建立', '是', '否', '是'], ['保序', '是', '否', '否']]) }
    ],
    relatedNum: '06',
    related: REL([['TCP', 'TCP · 可靠传输端', 0], ['UDP', 'UDP · 数据报端', 1], ['SCTP', 'SCTP · 另一中间方案', 2], ['RTP', 'RTP · 典型应用场景', 3]]),
    reference: 'RFC 4340 · RFC 4342 (TFRC CCID)'
  },
  {
    file: 'rsvp.html', abbr: 'RSVP', titleCn: '资源预留协议',
    eyebrow: 'Resource Reservation Protocol · RFC 2205',
    crumb: 'TCP/IP SUITE / LAYER 4 / RSVP',
    tagline: '在 IP 网络上为特定业务流预留带宽，用 PATH/RESV 消息逐跳建立 QoS 状态。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 4 层'], ['标准', 'RFC 2205'], ['传输', 'IP 协议号 46'], ['消息', 'PATH / RESV'], ['状态', '软状态，周期性刷新']],
    overview: {
      paras: [
        'RSVP 是 QoS 信令协议：发送端发 PATH 消息沿路收集路径信息，接收端沿反向路径发 RESV 消息请求资源预留。沿途路由器据此为这条流建立状态，分配带宽与队列。',
        'RSVP 使用<strong>软状态</strong>——预留状态需要被周期性刷新，若超时未收到刷新消息就自动过期释放。这让网络能自适应拓扑变化，也简化了错误处理。'
      ],
      callout: { title: '集成服务模型', text: 'RSVP 属于 IntServ（集成服务）模型，能为每条流精确预留资源。但每条流都要在每台路由器维护状态，扩展性差——这促使了后来 DiffServ（区分服务）的流行。' }
    },
    format: {
      title: 'RSVP 通用头', en: 'RSVP Common Header',
      intro: ['所有 RSVP 消息共享 8 字节通用头，后跟若干变长对象（Object）。'],
      diagramTitle: 'RSVP COMMON HEADER · 8 OCTETS',
      diagramSub: 'Ver · Flags · Msg Type · Checksum · Length · TTL',
      maxBits: 32,
      legend: L([[0, '版本与标志'], [1, '消息类型'], [2, '校验和'], [3, '长度'], [4, 'TTL'], [5, '对象']]),
      rows: [
        R([['ver', 'Ver', '4 bit', 8, 0], ['flags', 'Flags', '4 bit', 8, 0], ['type', 'Msg Type', '8 bit', 16, 1], ['cksum', 'Checksum', '16 bit', 16, 2]]),
        R([['len', 'Length', '16 bit', 16, 3], ['ttl', 'TTL', '8 bit', 8, 4], ['obj', 'Objects', '变长', 8, 5]])
      ]
    },
    fields: [
      F(['ver', 'Ver', '版本', '4 bit', '通用头', 0, 'RSVP 版本号，当前为 1。', '当前值 1', '协议版本标识']),
      F(['flags', 'Flags', '标志', '4 bit', '通用头', 0, '保留标志位，当前未定义具体用途，全置 0。', '保留', '未来扩展']),
      F(['type', 'Msg Type', '消息类型', '8 bit', '通用头', 1, '消息类型：1=PATH、2=RESV、3=PathErr、4=ResvErr、5=PathTear、6=ResvTear、7=ResvConf。', '1 PATH / 2 RESV', '决定消息语义']),
      F(['cksum', 'Checksum', '校验和', '16 bit', '通用头', 2, '标准 Internet 校验和，覆盖整个 RSVP 消息。', '16 bit', '检测传输错误']),
      F(['len', 'Length', '长度', '16 bit', '通用头', 3, '整个 RSVP 消息的字节数，含通用头与所有对象。', '单位：字节', '定位消息边界']),
      F(['ttl', 'TTL', '生存时间', '8 bit', '通用头', 4, 'IP TTL 的副本。RSVP 消息按 TTL 逐跳传送，路由器转发时递减。', '逐跳递减', '限制传播范围']),
      F(['obj', 'Objects', '对象', '变长', '消息体', 5, 'RSVP 消息体由若干对象构成，每个对象是 TLV 结构：Session、Sender Template、Tspec、Filter Spec、Flow Spec 等。', 'TLV 编码的对象序列', '承载具体预留参数'])
    ],
    sections: [
      { id: 'pathresv', num: '03', title: 'PATH 与 RESV 流程', en: 'PATH / RESV', intro: 'RSVP 的预留过程由接收端驱动——发送端先探路，接收端再决定预留多少资源。', table: T(['步骤', '消息', '动作'], [['1', 'PATH', '发送端沿路下发，携带 Tspec 描述流量特征'], ['2', '状态建立', '每跳记录 Path State，保存上游地址'], ['3', 'RESV', '接收端沿反向路径发送，携带 Flow Spec'], ['4', '预留确认', '每跳按 Flow Spec 分配资源，向下游转发 RESV']]) },
      { id: 'soft', num: '04', title: '软状态与刷新', en: 'Soft State', intro: 'RSVP 状态不是永久的，需要周期性刷新。这是它与传统虚电路信令的关键区别。', callout: { title: '软状态的好处', text: '路由变化时，旧的预留状态会在刷新超时后自动清除，新的 PATH 消息会沿新路径建立状态。无需复杂的显式拆除流程，网络自愈更简单。' }, table: T(['参数', '含义', '默认'], [['Refresh Interval', '刷新周期', '30 秒'], ['Refresh Timeout', '状态过期时间', '约 90 秒'], ['Tear', '显式拆除消息', '立即删除状态']]) },
      { id: 'qos', num: '05', title: 'QoS 模型对比', en: 'IntServ vs DiffServ', intro: 'RSVP 代表 IntServ 思路，而现代网络更多用 DiffServ，两者在扩展性上差异明显。', table: T(['维度', 'IntServ (RSVP)', 'DiffServ'], [['粒度', '每条流', '按类别聚合'], ['状态量', '每跳每流', '每跳少量类别'], ['精确性', '高 · 精确预留', '中 · 相对优先级'], ['扩展性', '差 · 核心网难部署', '好 · 互联网主流']]) }
    ],
    relatedNum: '06',
    related: REL([['IP', 'IP · 承载协议', 0], ['TCP', 'TCP · 另一种 QoS 思路', 1], ['MPLS', 'MPLS · 流量工程', 2], ['DCCP', 'DCCP · 拥塞控制', 3]]),
    reference: 'RFC 2205 · RFC 2210 · RFC 3936'
  }
];

PAGES.forEach(p => {
  // build-pages 要求 sections[].intro 为数组，统一规范化
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
