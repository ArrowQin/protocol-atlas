/* 第3批拆分：HTTP/2 / HTTP/3 / WebSocket 独立详情页 */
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
    file: 'http2.html', abbr: 'HTTP/2', titleCn: '超文本传输协议第 2 版',
    eyebrow: 'HyperText Transfer Protocol v2 · RFC 7540',
    crumb: 'TCP/IP SUITE / LAYER 7 / HTTP/2',
    tagline: '用二进制分帧、多路复用与 HPACK 头压缩，解决 HTTP/1.1 的队头阻塞与冗余开销。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 7540 / 9113'], ['传输', 'TCP'], ['帧头', '9 字节'], ['连接', '长连接 + 多路复用']],
    overview: {
      paras: [
        'HTTP/2 保留 HTTP/1.1 的语义（方法、状态码、Header），但把文本报文改为<strong>二进制帧</strong>。所有通信在一条 TCP 连接上以帧为单位交错传输，不同 Stream 的帧可并行，互不阻塞。',
        '连接建立后，双方通过 SETTINGS 帧协商参数（并发流上限、窗口大小），随后用 HEADERS + DATA 帧传输请求与响应。HPACK 用静态表、动态表与霍夫曼编码压缩头部，把重复 Header 的开销从数百字节降到几个字节。'
      ],
      callout: { title: '兼容语义，改变传输', text: 'HTTP/2 没有改变 HTTP 的方法、状态码和 URI 语义，应用几乎无需改动。它改变的是「怎么编码和传输」——从逐行文本变成二进制帧，从而在同一连接上并发多个请求。' }
    },
    format: {
      title: 'HTTP/2 帧格式', en: 'HTTP/2 Frame',
      intro: ['所有帧共享 9 字节固定头，后跟可变长 Payload。Length 字段决定 Payload 长度。'],
      diagramTitle: 'HTTP/2 FRAME HEADER · 9 OCTETS',
      diagramSub: 'Length 24 bit · Type · Flags · R · Stream ID 31 bit',
      maxBits: 64,
      legend: L([[0, '长度'], [1, '帧类型'], [2, '标志位'], [3, '流标识'], [4, '帧负载'], [5, '保留位']]),
      rows: [
        R([['len', 'Length', '24 bit', 24, 0], ['type', 'Type', '8 bit', 16, 1], ['flags', 'Flags', '8 bit', 16, 2], ['r', 'R', '1 bit', 8, 5]]),
        R([['sid', 'Stream ID', '31 bit', 32, 3], ['payload', 'Payload', '变长', 32, 4]])
      ]
    },
    fields: [
      F(['len', 'Length', '长度', '24 bit', '帧头', 0, 'Payload 的字节数，不含 9 字节帧头。单帧默认上限 16 KB（可通过 SETTINGS 的 MAX_FRAME_SIZE 调整到 16 KB–16 MB）。', '24 bit 无符号整数 · 决定 Payload 边界', '过大帧会被 FRAME_SIZE_ERROR 拒绝']),
      F(['type', 'Type', '类型', '8 bit', '帧头', 1, '帧类型：0=DATA、1=HEADERS、2=PRIORITY、3=RST_STREAM、4=SETTINGS、5=PUSH_PROMISE、6=PING、8=WINDOW_UPDATE、9=CONTINUATION。', 'DATA / HEADERS / SETTINGS 等', '接收端据此解析 Payload']),
      F(['flags', 'Flags', '标志', '8 bit', '帧头', 2, '每类帧有自己的标志位。DATA 用 END_STREAM(0x1) 表示流结束；HEADERS 另有 END_HEADERS(0x4)、PRIORITY(0x8)、PADDED(0x8)。', '按帧类型分别解释', 'END_STREAM 关闭流']),
      F(['sid', 'Stream ID', '流标识', '31 bit', '帧头', 3, '所属流的编号。奇数为客户端发起，偶数为服务端发起；0 表示连接级帧（SETTINGS/PING/WINDOW_UPDATE 必须用它）。', '0 = 连接级帧', '多路复用的关键字段']),
      F(['r', 'R', '保留', '1 bit', '帧头', 5, '保留位，必须为 0。接收端忽略该位，发送端不得置 1。', '恒为 0', '为协议扩展预留']),
      F(['payload', 'Payload', '负载', '变长', '帧内容', 4, '帧的实际内容。DATA 承载 HTTP 消息体，HEADERS 承载 HPACK 编码的头部块，SETTINGS 承载键值对。', '长度由 Length 指定', '承载真实数据'])
    ],
    sections: [
      { id: 'frames', num: '03', title: '核心帧类型', en: 'Frame Types', intro: ['HTTP/2 定义了十余种帧，分为数据帧与控制帧两大类。理解常见几种就能读懂绝大多数抓包。'], table: T(['类型', '名称', '作用'], [['0x0', 'DATA', '承载 HTTP 消息体，可分片'], ['0x1', 'HEADERS', '承载 HPACK 压缩的头部块'], ['0x3', 'RST_STREAM', '终止单个流，带错误码'], ['0x4', 'SETTINGS', '连接参数协商，必须被确认'], ['0x6', 'PING', '测量往返时延与保活'], ['0x8', 'WINDOW_UPDATE', '流量控制的窗口增量']]) },
      { id: 'mux', num: '04', title: '多路复用与流状态', en: 'Multiplexing & Streams', intro: ['同一个连接上的多个 Stream 并发传输，帧可以按任意顺序交错。流有明确的状态机，决定哪些帧合法。'], table: T(['状态', '说明', '迁移'], [['idle', '流未创建', '发 HEADERS → open'], ['open', '双向可发帧', 'END_STREAM → half-closed'], ['half-closed', '一端已结束', '对端 END_STREAM → closed'], ['closed', '流结束', '不可再发帧']]) },
      { id: 'hpack', num: '05', title: 'HPACK 头压缩', en: 'Header Compression', intro: ['HTTP/1.1 每次请求都要重复发送大量相同 Header。HPACK 用三种机制把这部分开销压到极小。'], callout: { title: '为什么不用通用压缩', text: 'gzip 等通用压缩对短小的 Header 效果差，且是有状态的流压缩，无法随机访问。HPACK 专为 Header 设计：静态表覆盖常见字段，动态表记住本次连接见过的字段，霍夫曼编码再压缩字符串。' }, table: T(['机制', '说明', '效果'], [['静态表', '61 个预定义常见 Header', '用 1 字节索引替代完整字符串'], ['动态表', '连接内维护的 Header 序列', '重复 Header 只传索引'], ['霍夫曼编码', '针对 Header 字符的静态编码', '字符串再压缩 30–50%']]) }
    ],
    relatedNum: '06',
    related: REL([['TLS', 'TLS · 承载加密通道', 0], ['TCP', 'TCP · 传输层', 1], ['HTTP/3', 'HTTP/3 · QUIC 版本', 2], ['WebSocket', 'WebSocket · 升级路径', 3]]),
    reference: 'RFC 7540 · RFC 9113 · RFC 7541 (HPACK)'
  },
  {
    file: 'http3.html', abbr: 'HTTP/3', titleCn: '超文本传输协议第 3 版',
    eyebrow: 'HyperText Transfer Protocol v3 · RFC 9114',
    crumb: 'TCP/IP SUITE / LAYER 7 / HTTP/3',
    tagline: '把 HTTP/2 的语义搬到 QUIC 上，用 UDP 绕开 TCP 队头阻塞，并内置 TLS 1.3 握手。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 9114'], ['传输', 'QUIC over UDP'], ['握手', '1-RTT / 0-RTT'], ['头压缩', 'QPACK']],
    overview: {
      paras: [
        'HTTP/3 是 HTTP 的第三代版本，底层不再用 TCP，而是基于 <strong>QUIC</strong>。QUIC 在 UDP 上实现了可靠传输、拥塞控制和多路复用，且每个 Stream 独立——一个流丢包不会阻塞其他流，彻底解决 HTTP/2 在 TCP 上的队头阻塞。',
        'HTTP/3 使用 QPACK 压缩头部（HPACK 的 QUIC 适配版），允许乱序到达的头部块独立解码。TLS 1.3 被集成进 QUIC 握手，首次连接 1-RTT，复用连接可做到 0-RTT。'
      ],
      callout: { title: '连接迁移', text: 'QUIC 用 Connection ID 标识连接，而非 TCP 的四元组。当手机从 Wi-Fi 切到 4G、IP 地址变化时，连接不中断——这是 TCP 上做不到的。' }
    },
    format: {
      title: 'HTTP/3 帧格式', en: 'HTTP/3 Frame',
      intro: ['HTTP/3 帧头采用 QUIC 的可变长整数编码：Type 与 Length 用 1/2/4/8 字节表示，短值更省空间。'],
      diagramTitle: 'HTTP/3 FRAME · VARINT HEADER',
      diagramSub: 'Type (varint) · Length (varint) · Payload',
      maxBits: 32,
      legend: L([[0, '帧类型'], [1, '长度'], [2, '帧负载']]),
      rows: [
        R([['type', 'Type', '变长整数', 12, 0], ['len', 'Length', '变长整数', 12, 1], ['payload', 'Payload', '变长', 40, 2]])
      ]
    },
    fields: [
      F(['type', 'Type', '类型', '变长整数', '帧头', 0, '帧类型用 QUIC 可变长整数编码：0x0=DATA、0x1=HEADERS、0x3=CANCEL_STREAM、0x4=SETTINGS、0x5=PUSH_PROMISE、0x6=GOAWAY、0x7=MAX_PUSH_ID。', '1/2/4/8 字节编码', '接收端据此解析 Payload']),
      F(['len', 'Length', '长度', '变长整数', '帧头', 1, 'Payload 长度，同为 QUIC 可变长整数编码。高位两 bit 指示实际占用的字节数（00=1B, 01=2B, 10=4B, 11=8B）。', '1/2/4/8 字节', '决定 Payload 边界']),
      F(['payload', 'Payload', '负载', '变长', '帧内容', 2, '帧的实际内容。DATA 为消息体，HEADERS 为 QPACK 编码的头部块，SETTINGS 为连接参数。', '长度由 Length 指定', '承载真实数据'])
    ],
    sections: [
      { id: 'why', num: '03', title: '为什么换到 QUIC', en: 'From TCP to QUIC', intro: ['HTTP/2 解决了应用层队头阻塞，但 TCP 层的队头阻塞无法在应用层修复——这是 HTTP/3 换底座的根本原因。'], table: T(['问题', 'HTTP/2 over TCP', 'HTTP/3 over QUIC'], [['队头阻塞', 'TCP 丢包阻塞所有流', '每流独立重传，互不影响'], ['握手延迟', 'TCP + TLS 两次握手', '合并为 1-RTT，复用 0-RTT'], ['连接迁移', '四元组变化即断连', 'Connection ID 保持，IP 可变'], ['丢包恢复', '重传序号歧义', '单调递增包号，无歧义']]) },
      { id: 'qpack', num: '04', title: 'QPACK 头压缩', en: 'QPACK', intro: ['QPACK 是 HPACK 的 QUIC 适配版。由于 QUIC 允许帧乱序到达，QPACK 增加了动态表的确认机制，避免解码依赖前面的包。'], table: T(['机制', '说明', '与 HPACK 区别'], [['静态表', '预定义常见 Header', '条目扩展到 98 个'], ['动态表', '编解码器双向确认', '允许乱序，引入 ack 机制'], ['阻塞流', '引用未确认条目时阻塞', '用专用流传递表更新']]) },
      { id: 'deploy', num: '05', title: '部署与实践', en: 'Deployment', intro: ['HTTP/3 用 UDP 443 端口。由于不少中间设备对 UDP 有限制，实际部署通常同时保留 HTTP/2 作为回退。'], callout: { title: 'Alt-Svc 协商', text: '服务端通过 Alt-Svc 响应头告知客户端「我支持 HTTP/3」。客户端先在 HTTP/2 上拿到这个提示，再尝试用 QUIC 连接；失败则继续用 HTTP/2，用户无感知。' } }
    ],
    relatedNum: '06',
    related: REL([['QUIC', 'QUIC · 传输基础', 0], ['HTTP/2', 'HTTP/2 · 上一代版本', 1], ['TLS', 'TLS 1.3 · 集成握手', 2], ['UDP', 'UDP · 底层承载', 3]]),
    reference: 'RFC 9114 · RFC 9000 (QUIC) · RFC 9204 (QPACK)'
  },
  {
    file: 'websocket.html', abbr: 'WebSocket', titleCn: 'WebSocket 全双工通信协议',
    eyebrow: 'WebSocket Protocol · RFC 6455',
    crumb: 'TCP/IP SUITE / LAYER 7 / WEBSOCKET',
    tagline: '通过一次 HTTP Upgrade 建立长连接，之后用轻量帧实现客户端与服务端的双向实时通信。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 6455'], ['握手', 'HTTP 101 Upgrade'], ['传输', 'TCP'], ['帧头', '2–14 字节']],
    overview: {
      paras: [
        'WebSocket 先借 HTTP 完成握手：客户端发送带 <code>Upgrade: websocket</code> 的 GET 请求，服务端回 101 后，这条 TCP 连接就升级为 WebSocket，双方可用帧进行全双工通信。',
        '相比轮询，WebSocket 连接建立后每帧只有 2–14 字节开销，服务端可主动推送。它广泛用于聊天、实时看板、在线游戏等场景。帧支持文本、二进制、Ping/Pong 与 Close 控制帧。'
      ],
      callout: { title: '一次握手，长期复用', text: '握手阶段消耗一个 HTTP 请求，之后所有通信都走帧，不再有 HTTP 头开销。连接由双方任一端关闭，中间可发送任意多帧。' }
    },
    format: {
      title: 'WebSocket 帧格式', en: 'WebSocket Frame',
      intro: ['Basic Header 固定 2 字节；当长度 ≥126 时追加 Extension Length（2 或 8 字节），客户端帧还需 4 字节 Masking Key。'],
      diagramTitle: 'WEBSOCKET FRAME · BASIC HEADER 2 OCTETS',
      diagramSub: 'FIN · RSV · Opcode · MASK · Payload Len (+ Extended)',
      maxBits: 32,
      legend: L([[0, '结束与保留'], [1, '操作码'], [2, '掩码标志'], [3, '负载长度'], [4, '掩码密钥'], [5, '负载']]),
      rows: [
        R([['fin', 'FIN', '1 bit', 4, 0], ['rsv', 'RSV', '3 bit', 4, 0], ['opcode', 'Opcode', '4 bit', 8, 1], ['mask', 'MASK', '1 bit', 4, 2], ['len', 'Payload Len', '7 bit', 12, 3]]),
        R([['maskkey', 'Masking Key', '32 bit', 16, 4], ['payload', 'Payload', '变长', 16, 5]])
      ]
    },
    fields: [
      F(['fin', 'FIN', '结束标志', '1 bit', '基本头', 0, '表示这是消息的最后一帧。消息可由多帧组成，除最后一帧外 FIN=0。', '0=分片中 · 1=最后一帧', '标识消息边界']),
      F(['rsv', 'RSV1-3', '保留位', '3 bit', '基本头', 0, '保留给扩展（如 permessage-deflate 压缩扩展）。未协商扩展时必须全为 0，否则连接被关闭。', '默认 000', '扩展协商使用']),
      F(['opcode', 'Opcode', '操作码', '4 bit', '基本头', 1, '帧类型：0x0=Continuation、0x1=Text(UTF-8)、0x2=Binary、0x8=Close、0x9=Ping、0xA=Pong。', '1 文本 / 2 二进制 / 8–A 控制', '决定 Payload 解释方式']),
      F(['mask', 'MASK', '掩码标志', '1 bit', '基本头', 2, '客户端发往服务端的帧必须置 1 并附带 Masking Key；服务端发往客户端的帧必须为 0。这条规则防止代理缓存被污染。', '客户端帧恒为 1', '协议强制要求']),
      F(['len', 'Payload Len', '负载长度', '7 bit', '基本头', 3, 'Payload 字节数。7 位值 ≤125 时直接表示；=126 则后跟 2 字节长度；=127 则后跟 8 字节长度。', '≤125 / 126→2B / 127→8B', '变长长度编码']),
      F(['maskkey', 'Masking Key', '掩码密钥', '4 B', '扩展头', 4, '客户端随机生成的 4 字节密钥，Payload 逐字节与密钥循环异或。服务端收到后需先解掩码才能使用。', '仅客户端帧携带', '防止中间代理缓存污染']),
      F(['payload', 'Payload', '负载', '变长', '帧内容', 5, '实际数据。文本帧为 UTF-8 字符串，二进制帧为原始字节，控制帧有各自的格式约束。', '长度由 Payload Len 指定', '承载真实数据'])
    ],
    sections: [
      { id: 'handshake', num: '03', title: 'HTTP Upgrade 握手', en: 'Upgrade Handshake', intro: 'WebSocket 借 HTTP/1.1 的 Upgrade 机制完成握手，之后这条连接就脱离 HTTP 语义。', table: T(['方向', '关键内容', '说明'], [['客户端请求', 'Upgrade: websocket · Sec-WebSocket-Key', '带随机 Base64 密钥'], ['服务端响应', '101 Switching Protocols · Sec-WebSocket-Accept', '密钥拼 GUID 后 SHA-1 + Base64'], ['升级完成', 'TCP 连接转为 WebSocket', '后续按帧格式通信']]) },
      { id: 'control', num: '04', title: '控制帧', en: 'Control Frames', intro: '控制帧用于连接管理与保活，Payload 有长度上限（125 字节），且不能被分片。', table: T(['Opcode', '名称', '作用'], [['0x8', 'Close', '关闭连接，可带状态码与原因'], ['0x9', 'Ping', '心跳探测，对端必须回 Pong'], ['0xA', 'Pong', '响应 Ping，也可主动发送']]) },
      { id: 'compare', num: '05', title: '与轮询对比', en: 'vs Polling', intro: '在需要服务端主动推送的场景，WebSocket 在延迟与带宽上都明显优于轮询。', callout: { title: '何时不用 WebSocket', text: '若只需单向、低频的服务端推送（如通知），SSE（Server-Sent Events）更简单：基于普通 HTTP，自带断线重连。WebSocket 适合高频双向交互。' }, table: T(['方式', '延迟', '额外开销', '双向'], [['短轮询', '取决于轮询间隔', '每请求完整 HTTP 头', '否'], ['长轮询', '事件到达即返回', '每次重建连接', '否'], ['WebSocket', '毫秒级', '帧头 2–14 字节', '是']]) }
    ],
    relatedNum: '06',
    related: REL([['HTTP', 'HTTP · Upgrade 握手', 0], ['TCP', 'TCP · 底层传输', 1], ['TLS', 'WSS · 加密版本', 2], ['QUIC', 'WebTransport · 新替代', 3]]),
    reference: 'RFC 6455 · MDN WebSocket API'
  }
];

PAGES.forEach(p => {
  // build-pages 要求 sections[].intro 为数组，统一规范化
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
