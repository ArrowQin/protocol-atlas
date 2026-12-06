/* 拆分批次：AMQP / TACACS+ / Diameter / STUN / TURN / SDLC / Token Ring */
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
    file: 'amqp.html', abbr: 'AMQP', titleCn: '高级消息队列协议',
    eyebrow: 'Advanced Message Queuing Protocol · ISO/IEC 19464',
    crumb: 'TCP/IP SUITE / LAYER 7 / AMQP',
    tagline: '消息中间件的"通用语"。用二进制帧和 Exchange 模型，让不同厂商的消息系统互通。',
    facts: [['协议族', 'TCP/IP'], ['OSI 层次', '第 7 层'], ['标准', 'ISO/IEC 19464'], ['版本', 'AMQP 1.0 / 0-9-1'], ['承载', 'TCP 5672 / 5671(TLS)'], ['模型', 'Exchange + Queue']],
    overview: {
      paras: [
        'AMQP 是面向消息中间件的开放标准应用层协议。它定义了 Publisher（发布者）→ Exchange（交换机）→ Queue（队列）→ Consumer（消费者）的消息路由模型，让消息的生产与消费解耦，支撑异步、可靠的系统集成。',
        'AMQP 1.0 用紧凑的二进制帧格式传输消息：帧头标识类型与通道，Body 由类型化字段（Type-Length-Value）组成。相比 MQTT 的轻量发布订阅，AMQP 提供更丰富的路由语义、事务与确认机制，适合企业级消息总线。'
      ],
      callout: { title: 'AMQP 0-9-1 与 1.0 不同', text: 'RabbitMQ 主用的 AMQP 0-9-1 与 ISO 标准化的 AMQP 1.0 是两个不兼容的版本：前者用 Exchange/Queue 模型，后者用更抽象的 Link/Node 模型。Azure Service Bus 等用 1.0。' }
    },
    format: {
      title: 'AMQP 1.0 帧格式', en: 'AMQP 1.0 Frame',
      intro: ['AMQP 1.0 帧由 8 字节帧头与扩展头/主体组成，Doff 指示扩展头长度。'],
      diagramTitle: 'AMQP 1.0 FRAME',
      diagramSub: 'TCP 5672 · 二进制帧',
      maxBits: 32,
      rows: [
        R([['size', 'Frame Size', '4 B', 10, 0], ['doff', 'Doff', '1 B', 3, 1], ['type', 'Type', '1 B', 3, 2]]),
        R([['channel', 'Channel', '2 B', 6, 3], ['body', 'Frame Body', '变长', 18, 4]])
      ],
      legend: L([[0, '帧总长度'], [1, '扩展头字偏移'], [2, '帧类型'], [3, '通道号'], [4, '帧主体']])
    },
    fields: [
      F(['size', 'Frame Size', '帧长度', '4 B', '帧头', 0, '整个帧的字节长度，含帧头本身。接收方据此切分帧边界。', '含头的总长度', '帧定界依据']),
      F(['doff', 'Doff', '扩展头偏移', '1 B', '帧头', 1, 'Data Offset，以 4 字节字为单位的帧头长度（含扩展头）。最小值 2（8 字节基本头）。', '以 4 字节字计', '指示扩展头有无']),
      F(['type', 'Type', '帧类型', '1 B', '帧头', 2, '0=AMQP 帧（有 Channel）、1=SASL 帧（认证阶段）。', '0=AMQP · 1=SASL', '认证与应用帧区分']),
      F(['channel', 'Channel', '通道', '2 B', '帧头', 3, '帧所属的通道号。一个 AMQP 连接可复用多个通道，实现并发的多路会话。', '多路复用通道', '连接内并发']),
      F(['body', 'Frame Body', '帧主体', '变长', '载荷', 4, '由描述器（Descriptor）与类型化字段列表组成：Open/Begin/Attach/Transfer/Flow/Detach/End/Close 等 Performative。Transfer 帧承载实际消息。', 'Performative + 消息', '类型化 TLV 编码'])
    ],
    sections: [
      S('model', '03', '消息路由模型', 'Exchange & Queue', ['AMQP 的消息从 Producer 发到 Exchange，Exchange 按绑定规则（Binding）把消息路由到一个或多个 Queue，Consumer 从 Queue 取消息。Exchange 有 Direct（精确匹配）、Fanout（广播）、Topic（模式匹配）等类型。'], { table: T(['组件', '作用'], [['Producer', '发布消息'], ['Exchange', '按路由键分发'], ['Queue', '缓存消息'], ['Consumer', '消费消息'], ['Binding', '定义 Exchange→Queue 规则']]) }),
      S('performative', '04', 'Performative 交互', 'Performatives', ['AMQP 1.0 用一组 Performative 建立通信：Open（建连接）→ Begin（建会话）→ Attach（建链路）→ Transfer（传消息）→ Flow（流控）→ Detach/End/Close（逐层关闭）。这种分层让连接、会话、链路各有独立生命周期。'], { callout: { title: '流控基于信用（Credit）', text: 'Consumer 通过 Flow 帧向 Producer 授予信用（credit），表示愿意接收多少条消息。Producer 只能在信用额度内发送，避免淹没慢消费者——这是 AMQP 背压机制的核心。' } }),
      S('reliability', '05', '可靠交付', 'Reliability', ['AMQP 支持消息确认（ack）、持久化和事务。Transfer 帧可携带 delivery-tag 用于确认，Receiver 用 Delivery-state 告知接受/拒绝/释放。持久消息写入磁盘，即使 broker 重启也不丢失。'], { table: T(['机制', '作用'], [['Delivery-tag', '标识消息用于确认'], ['持久化', '消息落盘防丢失'], ['事务', '批量发送原子提交'], ['Credit 流控', '防止消费者过载']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['AMQP 用 TCP 承载，TLS 加密走 5671。'], { stack: [{ label: 'L7 · AMQP', names: 'AMQP 帧 ← 当前协议' }, { label: 'L4 · 传输', names: 'TCP 5672 / TLS 5671' }, { label: 'L3 · 网络', names: 'IPv4/IPv6' }] })
    ],
    relatedNum: '07',
    related: REL([['MQTT', 'MQTT · 轻量消息协议', 0], ['HTTP', 'HTTP · 请求响应模型', 1], ['RabbitMQ', 'RabbitMQ · 典型 Broker', 2], ['TCP', 'TCP · 承载协议', 3]]),
    reference: 'ISO/IEC 19464 · AMQP 1.0 Specification'
  },
  {
    file: 'tacacs.html', abbr: 'TACACS+', titleCn: '终端访问控制器控制系统',
    eyebrow: 'Terminal Access Controller Access-Control System Plus · Cisco',
    crumb: 'AAA / RADIUS FAMILY / TACACS+',
    tagline: 'Cisco 的 AAA 协议。认证、授权、计费彻底分离，且整个报文加密。',
    facts: [['协议族', 'AAA'], ['OSI 层次', '第 7 层'], ['厂商', 'Cisco'], ['承载', 'TCP 端口 49'], ['特性', '认证授权计费分离'], ['安全', '全报文加密']],
    overview: {
      paras: [
        'TACACS+ 是 Cisco 提出的 AAA（认证 Authentication、授权 Authorization、计费 Accounting）协议，用于网络设备（交换机、路由器）的登录认证与命令授权。它与 RADIUS 目标相同，但设计理念截然不同。',
        '最关键的两点差异：TACACS+ 把认证、授权、计费三个功能完全分离，可独立配置；且它加密<strong>整个报文体</strong>（含用户名、密码、命令），只暴露头部。而 RADIUS 只加密密码字段，且把认证与授权捆绑。'
      ],
      callout: { title: '为什么网络设备常用 TACACS+', text: 'TACACS+ 的授权分离让"能不能登录"和"登录后能执行哪些命令"可以分别控制——比如允许只读用户查看配置但禁止 modify 命令。这种细粒度命令授权是网络运维审计的关键需求。' }
    },
    format: {
      title: 'TACACS+ 报文头', en: 'TACACS+ Packet Header',
      intro: ['TACACS+ 报文由 12 字节明文头 + 加密的 body 组成。头部标识版本、类型、会话 ID 与 body 长度。'],
      diagramTitle: 'TACACS+ HEADER',
      diagramSub: 'TCP 49 · 头部明文 + body 加密',
      maxBits: 32,
      rows: [
        R([['ver', '版本', '1 B', 3, 0], ['type', '类型', '1 B', 3, 1], ['sid', '会话 ID', '4 B', 8, 2]]),
        R([['len', '长度', '4 B', 8, 3], ['body', '加密 Body', '变长', 18, 4]])
      ],
      legend: L([[0, '协议版本'], [1, '报文类型'], [2, '会话标识'], [3, 'body 长度'], [4, '加密载荷']])
    },
    fields: [
      F(['ver', 'Version', '版本', '1 B', '报文头', 0, '主版本与次版本，通常为 0xc0（主版本 12）。', '通常 0xc0', '版本标识']),
      F(['type', 'Type', '类型', '1 B', '报文头', 1, '0x01=认证、0x02=授权、0x03=计费。三类报文独立处理，体现 AAA 分离设计。', '1=认证 · 2=授权 · 3=计费', 'AAA 三类功能分离']),
      F(['sid', 'Session ID', '会话 ID', '4 B', '报文头', 2, '一次 AAA 会话的唯一标识，同一会话的多个报文共享它。', '会话唯一标识', '关联多次交互']),
      F(['len', 'Length', 'body 长度', '4 B', '报文头', 3, '加密 body 的字节长度，不含 12 字节头部。', '不含头的长度', '接收方据此读取 body']),
      F(['body', 'Encrypted Body', '加密报文体', '变长', '载荷', 4, '用预共享密钥（MD5 派生）加密的 body，含用户名、密码、命令、参数等。加密覆盖除头部外的所有字段。', '全 body 加密', '比 RADIUS 仅加密密码更安全'])
    ],
    sections: [
      S('aaa', '03', 'AAA 三阶段', 'Authentication / Authorization / Accounting', ['认证（Authentication）验证用户身份：用户名 + 密码或挑战应答。授权（Authorization）决定用户能做什么：可执行哪些命令、能访问哪些资源。计费（Accounting）记录用户做了什么：登录时间、执行的命令、会话时长。三者独立，可分别对接不同策略。'], { table: T(['阶段', '回答的问题', '典型用途'], [['认证', '你是谁？', '登录验证'], ['授权', '你能做什么？', '命令授权'], ['计费', '你做了什么？', '审计记账']]) }),
      S('encrypt', '04', '加密机制', 'Encryption', ['TACACS+ 用预共享密钥对整个 body 做加密（基于 MD5 的伪随机流异或）。相比 RADIUS 只加密密码、用户名等字段明文传输，TACACS+ 的加密范围更大，隐蔽性更好。但 MD5 派生已属老旧算法，安全性有限。'], { callout: { title: '加密不等于现代安全', text: 'TACACS+ 的 MD5 派生加密在现代标准下已不够强。它主要价值是隐藏用户名与命令（防嗅探），真正的安全应依赖 TCP + 网络隔离，或配合 IPsec/TLS 通道。' } }),
      S('compare', '05', '与 RADIUS 对比', 'TACACS+ vs RADIUS', ['RADIUS 用 UDP 1812/1813，把认证与授权合并、只加密密码；TACACS+ 用 TCP 49，AAA 三功能分离、全 body 加密。网络设备管理常用 TACACS+（命令授权），拨号/无线接入常用 RADIUS（简单高效）。'], { table: T(['方面', 'TACACS+', 'RADIUS'], [['传输', 'TCP 49', 'UDP 1812/1813'], ['AAA', '三功能分离', '认证+授权合并'], ['加密范围', '整个 body', '仅密码字段'], ['命令授权', '支持细粒度', '较弱'], ['主要厂商', 'Cisco', '开放标准']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['TACACS+ 用 TCP 承载。'], { stack: [{ label: 'L7 · TACACS+', names: 'AAA 报文 ← 当前协议' }, { label: 'L4 · 传输', names: 'TCP · 端口 49' }, { label: 'L3 · 网络', names: 'IPv4/IPv6' }] })
    ],
    relatedNum: '07',
    related: REL([['RADIUS', 'RADIUS · AAA 同类协议', 0], ['Kerberos', 'Kerberos · 认证协议', 1], ['802.1X', '802.1X · 端口认证', 2], ['TCP', 'TCP · 承载协议', 3]]),
    reference: 'Cisco TACACS+ · RFC 1492 (historical)'
  },
  {
    file: 'diameter.html', abbr: 'Diameter', titleCn: 'Diameter 认证计费协议',
    eyebrow: 'Diameter · RFC 6733',
    crumb: 'AAA / RADIUS FAMILY / DIAMETER',
    tagline: 'RADIUS 的后继者。为 4G/5G 移动网络打造，更大、更可靠、更安全。',
    facts: [['协议族', 'AAA'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 6733'], ['承载', 'TCP 3868 / SCTP 3868'], ['前身', 'RADIUS'], ['应用', 'LTE/5G 移动核心网']],
    overview: {
      paras: [
        'Diameter 是 IETF 为取代 RADIUS 设计的 AAA 协议。它保留了 RADIUS 的 AVP（Attribute-Value Pair）概念，但在传输可靠性（TCP/SCTP 而非 UDP）、安全性（TLS/IPsec）、能力协商、失败恢复与扩展性上全面增强。',
        'Diameter 是 3GPP 移动核心网的关键协议：LTE/5G 的鉴权、计费、策略控制（PCRF/PCF）都基于 Diameter 的各种应用接口（如 Cx、Gx、Gy、S6a）。它是支撑现代移动网络用户管理与计费的骨干。'
      ],
      callout: { title: '为什么叫 Diameter', text: '名字是双关：RADIUS 是半径，Diameter 是直径（正好是两倍），暗喻它是 RADIUS 的增强升级版。协议设计上确实全面"加倍"了能力与可靠性。' }
    },
    format: {
      title: 'Diameter 报文头', en: 'Diameter Message Header',
      intro: ['Diameter 报文由 20 字节固定头 + 若干 AVP 组成。头部含版本、长度、命令码、应用 ID 与端到端标识。'],
      diagramTitle: 'DIAMETER HEADER',
      diagramSub: 'TCP/SCTP 3868 · AVP 扩展',
      maxBits: 32,
      rows: [
        R([['ver', '版本', '1 B', 3, 0], ['len', '长度', '3 B', 7, 1], ['flags', '标志', '1 B', 3, 2]]),
        R([['cmd', '命令码', '3 B', 7, 3], ['appid', '应用 ID', '4 B', 8, 4]]),
        R([['hop', 'Hop-by-Hop ID', '4 B', 8, 5], ['e2e', 'End-to-End ID', '4 B', 8, 5]])
      ],
      legend: L([[0, '版本'], [1, '报文长度'], [2, '标志位'], [3, '命令码'], [4, '应用标识'], [5, '请求匹配标识']])
    },
    fields: [
      F(['ver', 'Version', '版本', '1 B', '报文头', 0, '固定为 1。', '固定为 1', '版本标识']),
      F(['len', 'Length', '长度', '3 B', '报文头', 1, '整个 Diameter 报文长度，含头与所有 AVP。24 位可表示 16MB，远超 RADIUS 的 4096 字节限制。', '24 位 · 大报文支持', '突破 RADIUS 长度限制']),
      F(['flags', 'Flags', '标志', '1 B', '报文头', 2, 'R（请求）、P（可代理）、E（错误）、T（重传）等位。', 'R/P/E/T 标志', '控制代理与错误处理']),
      F(['cmd', 'Command Code', '命令码', '3 B', '报文头', 3, '标识命令类型：1=Abort-Session-Request、257=Capabilities-Exchange、271=Accounting、272=Update-Location 等。', '24 位命令空间', '丰富应用命令']),
      F(['appid', 'Application ID', '应用 ID', '4 B', '报文头', 4, '标识 Diameter 应用（如 0=基础协议、16777216=3GPP Cx）。让不同业务在同一连接上复用。', '标识业务应用', '多应用复用']),
      F(['hop', 'Hop-by-Hop ID', '逐跳标识', '4 B', '报文头', 5, '匹配同一跳上的请求与响应，每经过一跳可能改变（代理转发时）。', '逐跳匹配', '代理链中可能变化']),
      F(['e2e', 'End-to-End ID', '端到端标识', '4 B', '报文头', 5, '端到端唯一标识请求与响应，经过代理时保持不变，用于检测重复请求。', '端到端不变', '重复请求检测'])
    ],
    sections: [
      S('avp', '03', 'AVP 结构', 'Attribute-Value Pairs', ['Diameter 用 AVP 承载数据：每个 AVP 有 Code、Flags、Length 与 Value，支持嵌套（Grouped AVP）。相比 RADIUS 的 AVP，Diameter 支持更多数据类型、更长值与嵌套结构。'], { table: T(['字段', '长度', '含义'], [['AVP Code', '4 B', '属性标识'], ['Flags', '1 B', 'Mandatory/Protected/VS'], ['Length', '3 B', 'AVP 总长度'], ['Value', '变长', '属性值（可嵌套）']]) }),
      S('reliability', '04', '可靠性与安全', 'Reliability & Security', ['Diameter 用 TCP 或 SCTP 传输，提供可靠交付与拥塞控制（RADIUS 的 UDP 无此保障）。安全上强制支持 TLS 或 IPsec，提供机密性、完整性与端到端认证。还定义了看门狗（DWR/DWA）检测对端存活与连接故障恢复机制。'], { callout: { title: 'SCTP 更适合电信场景', text: 'SCTP 提供多宿主（multi-homing）与消息边界保护，链路切换时连接不中断——这对要求高可用的移动核心网特别有价值。3GPP 网络多用 SCTP 承载 Diameter。' } }),
      S('app', '05', '移动核心网应用', '3GPP Applications', ['3GPP 定义了大量 Diameter 应用接口：Cx（HSS 与 CSCF 间鉴权）、Gx（PCRF 策略控制）、Gy（在线计费）、S6a（MME 与 HSS 间位置更新与鉴权）。这些接口支撑 LTE/5G 的用户认证、移动性管理与计费。'], { table: T(['接口', '用途'], [['Cx', 'IMS 鉴权与注册'], ['Gx', '策略与计费控制'], ['Gy', '在线计费'], ['S6a', 'LTE 位置更新与鉴权']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['Diameter 用 TCP/SCTP 承载，可叠加 TLS。'], { stack: [{ label: 'L7 · Diameter', names: 'Diameter 报文 ← 当前协议' }, { label: '安全', names: 'TLS / IPsec' }, { label: 'L4 · 传输', names: 'TCP / SCTP · 端口 3868' }] })
    ],
    relatedNum: '07',
    related: REL([['RADIUS', 'RADIUS · 前身协议', 0], ['TACACS+', 'TACACS+ · AAA 同类', 1], ['SCTP', 'SCTP · 承载协议', 2], ['TCP', 'TCP · 承载协议', 3]]),
    reference: 'RFC 6733 · 3GPP TS 29.329'
  },
  {
    file: 'stun.html', abbr: 'STUN', titleCn: 'NAT 会话穿越工具',
    eyebrow: 'Session Traversal Utilities for NAT · RFC 5389',
    crumb: 'WEBRTC / ICE FAMILY / STUN',
    tagline: '问一台公网服务器"我在 NAT 外面看起来是什么地址"，是打洞的第一步。',
    facts: [['协议族', 'WebRTC / ICE'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 5389'], ['承载', 'UDP/TCP 3478'], ['用途', '发现 NAT 映射地址'], ['配合', 'ICE · TURN']],
    overview: {
      paras: [
        'STUN 是一个轻量客户端-服务器协议：客户端向公网 STUN 服务器发送请求，服务器把看到的客户端源 IP:端口（即 NAT 映射后的公网地址）放回响应里。客户端由此知道自己的"公网身份"，可用于 NAT 打洞。',
        'STUN 本身不解决所有 NAT 问题——对称型 NAT 下打洞往往失败，此时需要 TURN 中继兜底。STUN 通常作为 ICE 框架的一部分使用，配合 TURN 与连通性检查选出最佳通信路径。'
      ],
      callout: { title: 'STUN 是工具不是完整方案', text: 'RFC 5389 强调 STUN 只是"NAT 穿越工具"，需配合 ICE 使用。它提供地址发现与连通性检查能力，但真正的路径选择、候选排序由 ICE 负责。' }
    },
    format: {
      title: 'STUN 报文格式', en: 'STUN Message Format',
      intro: ['STUN 报文由 20 字节头 + 若干 TLV 属性构成。头部含类型、长度、Magic Cookie 与事务 ID。'],
      diagramTitle: 'STUN MESSAGE',
      diagramSub: 'UDP/TCP 3478 · Magic Cookie 0x2112A442',
      maxBits: 32,
      rows: [
        R([['type', '类型', '2 B', 6, 0], ['len', '长度', '2 B', 6, 1], ['cookie', 'Magic Cookie', '4 B', 10, 2]]),
        R([['tid', 'Transaction ID', '12 B', 14, 3]]),
        R([['attrs', '属性 TLV', '变长', 32, 4]])
      ],
      legend: L([[0, '消息类型'], [1, '消息长度'], [2, '固定魔数'], [3, '事务标识'], [4, '属性列表']])
    },
    fields: [
      F(['type', 'Message Type', '类型', '2 B', '报文头', 0, '编码方法（高 12 位）与类别（低 4 位）。类别：0=请求、1=指示、2=成功响应、3=错误响应。Binding 请求为 0x0001，成功响应为 0x0101。', 'Binding 0x0001/0x0101', '请求/响应/指示四类']),
      F(['len', 'Length', '长度', '2 B', '报文头', 1, '属性部分的总字节长度，不含 20 字节头。', '属性总长度', '不含头']),
      F(['cookie', 'Magic Cookie', '魔数', '4 B', '报文头', 2, '固定 0x2112A442，用于区分 STUN 与其他协议，也用于 RTP 复用时的标识。', '固定 0x2112A442', '协议识别']),
      F(['tid', 'Transaction ID', '事务 ID', '12 B', '报文头', 3, '96 位随机事务标识，用于匹配请求与响应。响应中原样返回。', '96 位随机值', '请求响应配对']),
      F(['attrs', 'Attributes', '属性', '变长', '载荷', 4, 'TLV 属性：0x0006 USERNAME、0x0008 MAPPED-ADDRESS（映射地址）、0x0020 XOR-MAPPED-ADDRESS、0x000C XOR-RELAYED-ADDRESS、0x0009 ERROR-CODE 等。', 'XOR-MAPPED-ADDRESS 是核心', '携带地址与认证信息'])
    ],
    sections: [
      S('binding', '03', 'Binding 请求流程', 'Binding Request', ['客户端发 Binding 请求到 STUN 服务器，服务器从请求看到的源地址是 NAT 映射后的公网地址，把它放进 XOR-MAPPED-ADDRESS 属性返回。客户端据此得知自己的公网地址与端口（srflx 候选）。'], { table: T(['步骤', '动作'], [['1', '客户端发 Binding Request'], ['2', 'NAT 转换源地址为公网地址'], ['3', '服务器看到公网地址'], ['4', '响应携带 XOR-MAPPED-ADDRESS'], ['5', '客户端得知 srflx 候选']]) }),
      S('nat', '04', 'NAT 类型与打洞', 'NAT Types', ['STUN 对锥形 NAT（Full Cone、Restricted Cone、Port Restricted）有效：映射地址稳定，两端可同时发包打洞。对称型 NAT（Symmetric）每次连接映射不同端口，STUN 无法预测，打洞成功率低，需 TURN 中继。'], { callout: { title: 'XOR 编码避免被 NAT 改写', text: 'MAPPED-ADDRESS 属性曾被某些 NAT 设备错误地"帮助"改写。改用 XOR-MAPPED-ADDRESS（地址与 Cookie 异或）后，NAT 无法识别并篡改，保证返回的地址是真实的。' } }),
      S('ice', '05', '在 ICE 中的角色', 'Role in ICE', ['ICE 收集三类候选：主机候选（本机地址）、srflx 候选（STUN 发现的公网映射）、relay 候选（TURN 分配的中继地址）。STUN 还提供连通性检查机制：Binding 请求作为检查包验证候选对是否可达。'], { table: T(['候选类型', '来源'], [['Host', '本机接口地址'], ['Srflx', 'STUN 服务器发现'], ['Relay', 'TURN 服务器分配'], ['Prflx', '对等端反射地址']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['STUN 可用 UDP 或 TCP 承载。'], { stack: [{ label: 'L7 · STUN', names: 'STUN 报文 ← 当前协议' }, { label: 'L4 · 传输', names: 'UDP / TCP · 3478' }, { label: '用途', names: 'ICE 候选发现与连通性检查' }] })
    ],
    relatedNum: '07',
    related: REL([['WebRTC', 'WebRTC · 使用 ICE/STUN', 0], ['TURN', 'TURN · 中继兜底', 1], ['ICE', 'ICE · 框架', 2], ['UDP', 'UDP · 承载协议', 3]]),
    reference: 'RFC 5389 · RFC 5780 (NAT 类型发现)'
  },
  {
    file: 'turn.html', abbr: 'TURN', titleCn: '通过中继穿越 NAT',
    eyebrow: 'Traversal Using Relays around NAT · RFC 5766',
    crumb: 'WEBRTC / ICE FAMILY / TURN',
    tagline: '打洞失败时的兜底方案。让公网服务器帮忙转发，牺牲效率换连通性。',
    facts: [['协议族', 'WebRTC / ICE'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 5766'], ['承载', 'UDP/TCP 3478 (TLS 5349)'], ['用途', '媒体中继'], ['特点', '可靠但耗带宽']],
    overview: {
      paras: [
        'TURN 是 STUN 的扩展：客户端先向 TURN 服务器申请一个中继地址（relayed address），然后把数据发给服务器，由服务器转发给对端。即使双方都在对称型 NAT 后、无法直接打洞，通过中继也能通信。',
        'TURN 是 ICE 候选中的"最后手段"：ICE 优先尝试主机候选和 srflx 候选（直连，延迟低），都失败才用 relay 候选。代价是所有媒体流量都要经过服务器，占用服务器带宽并增加延迟。'
      ],
      callout: { title: 'TURN 是可靠性的保险', text: '统计上约 5–10% 的 P2P 连接无法直接打通（企业防火墙、对称 NAT 等）。TURN 保证这部分场景仍能通信——对 WebRTC 应用来说，它是"一定能连上"的底线保障。' }
    },
    format: {
      title: 'TURN Allocate 请求格式', en: 'TURN Allocate Request',
      intro: ['TURN 复用 STUN 报文格式，通过特定方法（Method）区分操作：Allocate、Refresh、Send、Data、CreatePermission、ChannelBind。'],
      diagramTitle: 'TURN MESSAGE (STUN-BASED)',
      diagramSub: 'STUN 方法 0x003 · relay 地址分配',
      maxBits: 32,
      rows: [
        R([['type', '类型', '2 B', 6, 0], ['len', '长度', '2 B', 6, 1], ['cookie', 'Magic Cookie', '4 B', 10, 2]]),
        R([['tid', 'Transaction ID', '12 B', 14, 3]]),
        R([['attrs', '属性 TLV', '变长', 32, 4]])
      ],
      legend: L([[0, '方法+类别'], [1, '长度'], [2, '魔数'], [3, '事务 ID'], [4, 'TURN 属性']])
    },
    fields: [
      F(['type', 'Message Type', '类型', '2 B', '报文头', 0, 'STUN 格式的方法字段：0x003=Allocate（分配中继地址）、0x004=Refresh、0x006=Send、0x007=Data、0x008=CreatePermission、0x009=ChannelBind。', 'Allocate 0x003', '复用 STUN 报文头']),
      F(['len', 'Length', '长度', '2 B', '报文头', 1, '属性部分字节长度。', '属性总长度', '不含头']),
      F(['cookie', 'Magic Cookie', '魔数', '4 B', '报文头', 2, '同 STUN，固定 0x2112A442。', '固定 0x2112A442', '与 STUN 兼容']),
      F(['tid', 'Transaction ID', '事务 ID', '12 B', '报文头', 3, '96 位事务标识。', '请求响应配对', '随机值']),
      F(['attrs', 'Attributes', '属性', '变长', '载荷', 4, 'TURN 特有属性：0x000C XOR-RELAYED-ADDRESS（分配的中继地址）、0x000D CHANNEL-NUMBER、0x0010 LIFETIME、0x0011 BANDWIDTH、0x0012 XOR-PEER-ADDRESS、0x0013 DATA。', 'XOR-RELAYED-ADDRESS 是核心', '中继地址与权限管理'])
    ],
    sections: [
      S('allocate', '03', '分配与授权', 'Allocate & Permission', ['客户端发 Allocate 请求，服务器验证身份（长期凭证，用 HMAC-SHA1）后分配一个 relay 地址与端口，返回 XOR-RELAYED-ADDRESS。客户端还需 CreatePermission 授权对端地址，才能接收来自该地址的数据。'], { table: T(['步骤', '报文', '结果'], [['1', 'Allocate Request', '请求中继地址'], ['2', 'Allocate Response', '返回 relay 地址'], ['3', 'CreatePermission', '授权对端地址'], ['4', 'ChannelBind（可选）', '绑定通道减少开销']]) }),
      S('transport', '04', '两种数据通道', 'Send/Data vs Channel', ['TURN 有两种转发方式：Send/Data 指示用 STUN 报文封装数据（每包带 20+ 字节头，开销大）；ChannelBind 把对端地址绑定到一个 16 位通道号，之后用 4 字节通道头发包，大幅降低开销。'], { callout: { title: 'ChannelBind 节省带宽', text: '媒体流（RTP）包很小，用 Send/Data 封装的头部开销占比很高。ChannelBind 把每包开销降到 4 字节，对语音等小包场景尤其重要。' } }),
      S('cost', '05', '代价与权衡', 'Cost Trade-off', ['TURN 的可靠性有代价：所有流量走服务器，占用带宽资源（运营商按流量计费），且路径变长增加延迟。因此 ICE 严格按优先级选择——直连优先，TURN 兜底。生产环境常限制 TURN 使用比例以控制成本。'], { table: T(['方面', '直连', 'TURN 中继'], [['延迟', '低', '较高'], ['服务器带宽', '不占用', '占用'], ['成功率', '受 NAT 限制', '几乎 100%'], ['ICE 优先级', '优先', '最后']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['TURN 基于 STUN 报文格式，可用 UDP/TCP/TLS 承载。'], { stack: [{ label: 'L7 · TURN', names: 'STUN 格式报文 ← 当前协议' }, { label: 'L4 · 传输', names: 'UDP/TCP 3478 · TLS 5349' }, { label: '用途', names: '承载 RTP/数据报中继' }] })
    ],
    relatedNum: '07',
    related: REL([['STUN', 'STUN · 地址发现', 0], ['WebRTC', 'WebRTC · 使用场景', 1], ['ICE', 'ICE · 框架', 2], ['RTP', 'RTP · 被中继的媒体', 3]]),
    reference: 'RFC 5766 · RFC 6062 (TCP 中继)'
  },
  {
    file: 'sdlc.html', abbr: 'SDLC', titleCn: '同步数据链路控制',
    eyebrow: 'Synchronous Data Link Control · IBM',
    crumb: 'IBM / SNA FAMILY / SDLC',
    tagline: 'IBM 为 SNA 设计的面向比特数据链路协议，HDLC 的前身。',
    facts: [['协议族', 'IBM / SNA'], ['OSI 层次', '第 2 层'], ['厂商', 'IBM'], ['基础', 'HDLC 的前身'], ['承载', '同步串行链路'], ['用途', 'SNA 链路层']],
    overview: {
      paras: [
        'SDLC 是 IBM 在 1970 年代为 SNA 网络设计的面向比特同步数据链路协议。它用固定的 01111110 标志字节界定帧边界，用比特填充（零位插入）保证数据透明传输，用 CRC 做差错检测。',
        'SDLC 是 HDLC 的直接前身——HDLC 在 SDLC 基础上发展而来，两者帧结构几乎一致。SDLC 支持多种网络拓扑（点对点、多点、环型），并定义了主站（Primary）与从站（Secondary）的主从轮询机制。'
      ],
      callout: { title: 'SDLC 与 HDLC 的关系', text: 'HDLC 源自 SDLC：IBM 把 SDLC 提交给 ISO，ISO 稍作修改后标准化为 HDLC。两者帧格式（标志、地址、控制、数据、FCS）基本相同，主要差别在地址字段解释与某些控制字段定义。' }
    },
    format: {
      title: 'SDLC 帧格式', en: 'SDLC Frame Format',
      intro: ['SDLC 帧以 01111110 标志开始和结束，中间是地址、控制、数据与 FCS。'],
      diagramTitle: 'SDLC FRAME',
      diagramSub: '面向比特 · 标志 0x7E · CRC-16',
      maxBits: 32,
      rows: [
        R([['flag1', 'Flag', '8 bit', 5, 0], ['addr', 'Address', '8 bit', 6, 1], ['ctrl', 'Control', '8 bit', 6, 2]]),
        R([['data', 'Data', '变长', 15, 3], ['fcs', 'FCS', '16 bit', 6, 4], ['flag2', 'Flag', '8 bit', 5, 0]])
      ],
      legend: L([[0, '帧标志'], [1, '站地址'], [2, '控制字段'], [3, '数据'], [4, '帧校验']])
    },
    fields: [
      F(['flag1', 'Flag', '标志', '8 bit', '帧头', 0, '固定 0x7E（01111110），标识帧的开始。发送方在数据中遇到连续 5 个 1 就插入一个 0（零位填充），避免数据里出现标志序列。', '固定 0x7E', '比特填充保证透明']),
      F(['addr', 'Address', '地址', '8 bit', '帧头', 1, '从站地址。点对点链路中可省略或填 0，多点链路中标识目标从站。', '标识从站', '主从轮询']),
      F(['ctrl', 'Control', '控制', '8 bit', '帧头', 2, '定义帧类型与序号：I 帧（信息帧，带 Ns/Nr 序号）、S 帧（监控帧，RR/RNR/REJ）、U 帧（无编号帧，如 SNRM/DISC）。', 'I/S/U 三类帧', '滑动窗口与连接管理']),
      F(['data', 'Data', '数据', '变长', '载荷', 3, '上层数据（SNA 的路径信息单元 PIU）。长度可变，受最大帧长限制。', '承载 PIU', '透明传输']),
      F(['fcs', 'FCS', '帧校验序列', '16 bit', '帧尾', 4, 'CRC-16 校验，检测传输错误。接收方校验失败则丢弃帧。', 'CRC-16', '差错检测']),
      F(['flag2', 'Flag', '标志', '8 bit', '帧尾', 0, '结束标志 0x7E。连续两帧可共用一个标志（前一帧的结束即后一帧的开始）。', '固定 0x7E', '帧定界'])
    ],
    sections: [
      S('bitstuff', '03', '比特填充与透明性', 'Bit Stuffing', ['为保证数据中不会出现 0x7E 标志，发送方在每连续 5 个 1 后自动插入一个 0；接收方遇到 5 个 1 后的 0 就删除它。这种"零位插入/删除"让任意比特模式的数据都能透明传输。'], { table: T(['场景', '处理'], [['数据出现 5 个连续 1', '发送方插入一个 0'], ['接收方见 111110', '删除后面的 0'], ['标志 01111110', '不加填充，作为帧边界']]) }),
      S('frames', '04', '三类帧与控制', 'Frame Types', ['I 帧承载数据并捎带确认（Ns 发送序号、Nr 接收序号）；S 帧做流量控制与差错恢复（RR 就绪、RNR 未就绪、REJ 拒绝）；U 帧用于链路建立与断开（SNRM 置正常响应模式、DISC 断开）。'], { callout: { title: '滑动窗口提升效率', text: 'I 帧的 Ns/Nr 序号实现滑动窗口：发送方可连续发多个帧无需逐个等待确认，接收方用 Nr 捎带确认。窗口大小（通常 7 或 127）决定了链路利用率。' } }),
      S('topology', '05', '网络拓扑', 'Topologies', ['SDLC 支持点对点（专用链路）、多点（一个主站轮询多个从站）、环型（令牌式）等拓扑。主站负责轮询从站（Poll）、从站响应（Final），通过地址字段选择通信对象。'], { table: T(['拓扑', '特点'], [['点对点', '两站专用链路'], ['多点', '主站轮询多个从站'], ['环型', '令牌传递，无主站冲突']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['SDLC 是 SNA 的数据链路层。'], { stack: [{ label: 'L2 · SDLC', names: 'SDLC 帧 ← 当前协议' }, { label: '上层', names: 'SNA · PIU 路径信息单元' }, { label: 'L1 · 物理', names: '同步串行链路 · RS-232/RS-422' }] })
    ],
    relatedNum: '07',
    related: REL([['SNA', 'SNA · 上层架构', 0], ['Token Ring', 'Token Ring · 另一 IBM 链路技术', 1], ['HDLC', 'HDLC · 后继协议', 2], ['PPP', 'PPP · 另一数据链路协议', 3]]),
    reference: 'IBM SDLC · ISO 4335 (HDLC 基础)'
  },
  {
    file: 'token-ring.html', abbr: 'Token Ring', titleCn: '令牌环',
    eyebrow: 'Token Ring · IEEE 802.5 · IBM',
    crumb: 'IBM / SNA FAMILY / TOKEN RING',
    tagline: 'IBM 主导的环形局域网。靠令牌传递避免冲突，曾是以太网的有力竞争者。',
    facts: [['协议族', 'IBM / LAN'], ['OSI 层次', '第 2 层'], ['标准', 'IEEE 802.5'], ['速率', '4 / 16 Mbps'], ['介质', '双绞线 · 环形拓扑'], ['机制', '令牌传递']],
    overview: {
      paras: [
        '令牌环是 IBM 在 1980 年代主导的局域网技术（IEEE 802.5）。所有站点连成逻辑环，一个特殊的"令牌"帧沿环传递；只有拿到令牌的站点才能发送数据，发完再释放令牌。这种机制从根本上避免了以太网的 CSMA/CD 冲突。',
        '令牌环在重载下表现稳定（无冲突、公平访问），支持优先级与确定性延迟，曾是企业网络与 SNA 环境的主流选择。但随着以太网交换技术与快速以太网（100Mbps）的崛起，令牌环因成本高、速率提升慢而逐渐退出。'
      ],
      callout: { title: '主动令牌释放', text: '16 Mbps 令牌环引入"主动令牌释放"：发送方发完数据后立即释放令牌，不必等数据绕环一周返回。这让多个站点可同时在环上传输不同的帧，显著提高利用率。' }
    },
    format: {
      title: '令牌环 MAC 帧格式', en: 'Token Ring MAC Frame',
      intro: ['令牌环有三种帧：令牌帧（3 字节）、数据帧（变长）与管理帧。以下是数据帧结构。'],
      diagramTitle: 'TOKEN RING MAC FRAME',
      diagramSub: 'IEEE 802.5 · 4/16 Mbps',
      maxBits: 32,
      rows: [
        R([['sd', '起始定界', '1 B', 4, 0], ['ac', '访问控制', '1 B', 4, 1], ['fc', '帧控制', '1 B', 4, 2]]),
        R([['dest', '目的地址', '6 B', 7, 3], ['src', '源地址', '6 B', 7, 3]]),
        R([['data', '数据', '变长', 14, 4], ['fcs', 'FCS', '4 B', 6, 5]]),
        R([['ed', '结束定界', '1 B', 16, 0]])
      ],
      legend: L([[0, '帧定界'], [1, '访问控制/令牌位'], [2, '帧类型'], [3, 'MAC 地址'], [4, '数据'], [5, 'CRC 校验']])
    },
    fields: [
      F(['sd', 'Start Delimiter', '起始定界', '1 B', '帧头', 0, '特殊的编码序列（JK0JK000），含违反曼彻斯特编码的符号，标识帧开始。', '特殊编码 JK', '帧起始标志']),
      F(['ac', 'Access Control', '访问控制', '1 B', '帧头', 1, '含优先级位（3 bit）、令牌位（T）、监控位（M）与保留位（3 bit）。T=1 表示这是令牌帧。', '优先级 + 令牌位', '优先级与令牌机制核心']),
      F(['fc', 'Frame Control', '帧控制', '1 B', '帧头', 2, '标识帧类型：MAC 管理帧或 LLC 数据帧，还含活动监控位。', 'MAC/LLC 帧区分', '管理帧与数据帧']),
      F(['dest', 'Destination', '目的地址', '6 B', '帧头', 3, '目的 MAC 地址，支持单播、组播、广播。', '6 字节 MAC', '与以太网地址兼容']),
      F(['src', 'Source', '源地址', '6 B', '帧头', 3, '源 MAC 地址。', '6 字节 MAC', '标识发送站']),
      F(['data', 'Data', '数据', '变长', '载荷', 4, 'LLC 层数据，可携带 IP 等上层协议。长度受令牌保持时间限制。', 'LLC 数据', '承载上层协议']),
      F(['fcs', 'FCS', '帧校验', '4 B', '帧尾', 5, '32 位 CRC 校验。', 'CRC-32', '差错检测']),
      F(['ed', 'End Delimiter', '结束定界', '1 B', '帧尾', 0, '结束定界符，含中间帧位与错误检测位。', '帧结束标志', '标识帧边界'])
    ],
    sections: [
      S('token', '03', '令牌传递机制', 'Token Passing', ['空闲令牌沿环传递，站点要发送须先捕获令牌：把令牌位改为 1（变成数据帧起始）并发送数据。帧绕环一周回到发送方后被移除，此时令牌被重新释放。优先级机制让高优先级站点更快获得令牌。'], { table: T(['步骤', '动作'], [['1', '空闲令牌沿环传递'], ['2', '站点捕获令牌并发送帧'], ['3', '帧绕环，目的站复制数据'], ['4', '帧回到发送方被移除'], ['5', '发送方释放令牌']]) }),
      S('monitor', '04', '环维护与监控', 'Ring Maintenance', ['活动监控站（Active Monitor）负责环维护：检测令牌丢失并生成新令牌、清除孤儿帧、维护环长。当监控站故障时，其他站通过监控竞争协议选举新的监控站。令牌环有完善的故障检测与恢复机制。'], { callout: { title: '确定性延迟是优势', text: '令牌环的访问延迟有上界——每个站点最多等待令牌绕环一圈。这种确定性让它在工业控制等实时场景有优势，但以太网交换机的普及让这点不再重要。' } }),
      S('compare', '05', '与以太网对比', 'vs Ethernet', ['令牌环用令牌传递（无冲突、公平、确定性），以太网用 CSMA/CD（竞争、随机退避）。令牌环支持优先级与更好的重载表现，但硬件成本高、速率提升慢（最高 16Mbps vs 以太网快速演进到 Gbps），最终被以太网取代。'], { table: T(['方面', 'Token Ring', 'Ethernet'], [['访问控制', '令牌传递', 'CSMA/CD'], ['冲突', '无', '有（需退避）'], ['延迟', '确定性', '随机'], ['速率', '4/16 Mbps', '10M→100M→1G+'], ['成本', '较高', '较低']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['令牌环是 IEEE 802 局域网的数据链路层。'], { stack: [{ label: 'L3 · 网络', names: 'IP · IPX · SNA' }, { label: 'L2 · MAC', names: 'Token Ring MAC 帧 ← 当前协议' }, { label: 'L1 · 物理', names: '双绞线 · 4/16 Mbps · 令牌环' }] })
    ],
    relatedNum: '07',
    related: REL([['SDLC', 'SDLC · SNA 链路层', 0], ['SNA', 'SNA · IBM 网络架构', 1], ['Ethernet', 'Ethernet · 竞争技术', 2], ['LLC', 'LLC · 逻辑链路控制', 3]]),
    reference: 'IEEE 802.5 · IBM Token Ring'
  }
];

PAGES.forEach(p => {
  const out = { file: p.file, abbr: p.abbr, titleCn: p.titleCn, eyebrow: p.eyebrow, crumb: p.crumb, tagline: p.tagline, facts: p.facts, overview: p.overview, format: p.format, fields: p.fields, sections: p.sections, relatedNum: p.relatedNum, related: p.related, reference: p.reference };
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '-', p.fields.length, '字段');
});
