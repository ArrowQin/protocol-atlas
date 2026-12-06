/* 第四轮拆分 C：体系组件批
 * H.245、Q.931、CANopen、DeviceNet、LLC、RTCP XR、TN5250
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
    file: 'h245.html', abbr: 'H.245', titleCn: 'H.245 控制协议',
    eyebrow: 'ITU-T H.245 · Media Control',
    crumb: 'VoIP / LAYER 5 / H.245',
    tagline: '在 H.323 体系中负责能力交换与媒体信道控制，用消息协商双方编解码与逻辑通道。',
    facts: [['协议族', 'VoIP · H.323 体系'], ['OSI 层次', '第 5 层'], ['标准', 'ITU-T H.245'], ['承载', 'TCP 逻辑通道'], ['编码', 'ASN.1 PER'], ['职能', '能力交换 / 信道控制']],
    overview: {
      paras: [
        'H.245 是 H.323 多媒体通信体系中的控制协议，运行在与 H.225 呼叫信令不同的 TCP 逻辑通道上。它通过一系列请求/响应消息完成能力交换（TerminalCapabilitySet）、主从决定、逻辑通道（LogicalChannel）的建立与关闭，以及流量控制与模式选择。',
        '能力交换让双方了解各自支持的音视频编解码；逻辑通道用 openLogicalChannel/closeLogicalChannel 管理 RTP 媒体流。消息用 ASN.1 PER 编码，保证紧凑。H.245 与 H.225（呼叫建立）配合，共同构成 H.323 的控制面。'
      ],
      callout: { title: '为什么从 H.225 页拆出', text: 'H.225 负责呼叫建立（Q.931 信令）与 RAS 注册，走的是呼叫信令通道；H.245 负责能力交换与逻辑通道控制，走独立的控制通道，消息体系完全不同。两者是 H.323 体系内并列的两个协议，不是版本关系。' }
    },
    format: {
      title: 'H.245 消息结构', en: 'H.245 Message',
      intro: 'H.245 消息用 ASN.1 PER 编码，以选择子（choice）标识消息类型，后接该类型的参数体。',
      diagramTitle: 'H.245 MESSAGE · MESSAGE-TYPE / SEQUENCE-NUMBER / PARAMETERS (CAPABILITY / CHANNEL)',
      diagramSub: '消息类型 · 序号 · 参数体',
      maxBits: 24, hideRuler: true,
      legend: L([[0, '消息类型'], [1, '序号'], [2, '能力'], [3, '逻辑通道'], [4, '响应'], [5, '保留']]),
      rows: [
        R([['msgType', 'Message Type', '8 bit', 8, 0], ['seqNum', 'Sequence Number', '8 bit', 8, 1], ['request', 'Request', '8 bit', 8, 2]]),
        R([['response', 'Response', '变长', 16, 4], ['params', 'Parameters', '变长', 16, 3]])
      ]
    },
    fields: [
      F(['msgType', 'Message Type', '消息类型', '8 bit', '头部', 0, '选择子，标识消息种类，如 terminalCapabilitySet、openLogicalChannel、masterSlaveDetermination。', 'ASN.1 choice', '消息标识']),
      F(['seqNum', 'Sequence Number', '序号', '8 bit', '头部', 1, '消息序号，用于匹配请求与响应，并检测重复或乱序。', '递增', '请求配对']),
      F(['request', 'Request', '请求', '8 bit', '控制', 2, '请求类消息体，如能力集通告、打开/关闭逻辑通道、模式选择等。', '能力/通道请求', '控制指令']),
      F(['response', 'Response', '响应', '变长', '控制', 4, '对请求的回应，携带 accept/reject 及所需参数。', 'accept/reject', '请求应答']),
      F(['params', 'Parameters', '参数', '变长', '数据', 3, '消息携带的具体参数，如编解码能力集、RTP 会话地址与端口等。', 'ASN.1 参数', '协商内容'])
    ],
    sections: [
      { id: 'capability', num: '03', title: '能力交换', en: 'Capability Exchange', intro: '双方先交换能力集，确定共同支持的编解码组合。', table: T(['消息', '作用', '结果'], [['TerminalCapabilitySet', '通告本地收发能力', '对方了解可用编解码'], ['TerminalCapabilitySetAck', '确认收到能力集', '完成一轮交换'], ['TerminalCapabilitySetReject', '拒绝能力集', '需重新协商']]) },
      { id: 'channel', num: '04', title: '逻辑通道管理', en: 'Logical Channels', intro: '每条媒体流对应一个逻辑通道，用 H.245 打开与关闭。', table: T(['消息', '作用', '携带信息'], [['openLogicalChannel', '请求打开通道', '媒体类型、RTP 地址端口'], ['openLogicalChannelAck', '确认打开', '分配的通道号'], ['closeLogicalChannel', '关闭通道', '通道号']]) },
      { id: 'stack', num: '05', title: 'H.323 控制面分工', en: 'H.323 Control Plane', intro: 'H.225 与 H.245 在 H.323 中各司其职。', stack: [{ label: '呼叫', names: 'H.225 / Q.931 · 建立与拆除' }, { label: '注册', names: 'H.225 RAS · 网守交互' }, { label: '控制', names: 'H.245 · 能力与通道（本页）', focus: true }, { label: '媒体', names: 'RTP / RTCP · 音视频流' }, { label: '编码', names: 'G.711 / G.729 / H.26x' }] },
      { id: 'master', num: '06', title: '主从决定', en: 'Master-Slave', intro: 'H.245 通过主从确定避免双方同时发起冲突操作。', callout: { title: '为什么需要主从', text: '在点到点通信中双方地位对等，当同时发起同一操作时可能冲突。H.245 用 masterSlaveDetermination 交换随机数与终端类型，确定一方为主、一方为从，由主方主导后续决策，保证控制流程有序。' } }
    ],
    relatedNum: '07',
    related: REL([['H.323', 'H.323 · 所属框架', 0], ['H.225', 'H.225 · 呼叫信令', 1], ['RTP', 'RTP · 被控制的媒体流', 2], ['ASN.1', 'ASN.1 · 消息编码', 3]]),
    reference: 'ITU-T H.245 · ITU-T H.323 · ASN.1 PER'
  },

  {
    file: 'q931.html', abbr: 'Q.931', titleCn: 'Q.931 呼叫控制',
    eyebrow: 'ITU-T Q.931 · ISDN Call Control',
    crumb: 'VoIP / LAYER 3 / Q.931',
    tagline: 'ISDN 的呼叫控制信令，在 H.323 中被 H.225 复用，负责建立、维护与释放呼叫连接。',
    facts: [['协议族', 'VoIP · ISDN'], ['OSI 层次', '第 3 层'], ['标准', 'ITU-T Q.931'], ['承载', 'H.225 呼叫信令通道'], ['用途', '呼叫建立/释放'], ['复用', 'H.323 / ISDN']],
    overview: {
      paras: [
        'Q.931 是 ISDN 用户—网络接口第 3 层的呼叫控制协议，定义 SETUP、CALL PROCEEDING、ALERTING、CONNECT、RELEASE 等消息，用呼叫参考值（call reference）区分多路呼叫。它负责呼叫的建立、维持与释放，以及 II 层链路的配合。',
        '在 H.323 体系中，Q.931 消息被封装进 H.225 呼叫信令通道，用于 VoIP 呼叫的建立与拆除。消息用 ASN.1 PER 编码，并携带快速连接（fastStart）等 H.323 扩展信息元素。'
      ],
      callout: { title: '为什么从 H.225 页拆出', text: 'H.225 是承载协议与 RAS 体系，Q.931 是被它承载的独立呼叫控制信令，有自己的消息集（SETUP/CONNECT/RELEASE…）、状态机与呼叫参考机制。Q.931 源自 ISDN，也独立于 H.323 使用，属于可单独成页的协议。' }
    },
    format: {
      title: 'Q.931 消息结构', en: 'Q.931 Message',
      intro: 'Q.931 消息由协议鉴别符、呼叫参考、消息类型与若干信息元素组成。',
      diagramTitle: 'Q.931 · PROTOCOL DISCRIMINATOR / CALL REF / MESSAGE TYPE / INFORMATION ELEMENTS',
      diagramSub: '协议鉴别 · 呼叫参考 · 消息类型 · 信息元素',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '协议鉴别'], [1, '呼叫参考'], [2, '消息类型'], [3, '信息元素'], [4, '长度'], [5, '保留']]),
      rows: [
        R([['pd', 'Protocol Discriminator', '8 bit', 8, 0, 'Prot. Disc.'], ['callRefLen', 'Call Ref Length', '8 bit', 8, 4, 'CallRef Len'], ['callRef', 'Call Reference', '16 bit', 8, 1], ['msgType', 'Message Type', '8 bit', 8, 2]]),
        R([['ie', 'Information Elements', '变长', 16, 3], ['ieLen', 'IE Length', '8 bit', 16, 4]])
      ]
    },
    fields: [
      F(['pd', 'Protocol Discriminator', '协议鉴别符', '8 bit', '头部', 0, '标识这是 Q.931 呼叫控制消息，值 0x08。', '0x08', '消息类别']),
      F(['callRefLen', 'Call Ref Length', '呼叫参考长度', '8 bit', '头部', 1, '呼叫参考值字段的长度，通常 1 或 2 字节。', '1 / 2', '长度指示']),
      F(['callRef', 'Call Reference', '呼叫参考', '16 bit', '头部', 2, '在本地接口上唯一标识一路呼叫，区分同一链路上的多个并发呼叫。', '呼叫标识', '多路呼叫']),
      F(['msgType', 'Message Type', '消息类型', '8 bit', '头部', 3, '消息种类，如 SETUP(0x05)、CONNECT(0x07)、RELEASE(0x4D) 等。', 'SETUP / CONNECT', '呼叫动作']),
      F(['ie', 'Information Elements', '信息元素', '变长', '数据', 4, '携带具体参数：承载能力、主叫/被叫号码、用户—用户信息（含 fastStart）等。', '号码/能力', '呼叫参数']),
      F(['ieLen', 'IE Length', '元素长度', '8 bit', '数据', 5, '每个信息元素的长度字段，用于分隔多个 IE。', '字节数', '元素分隔'])
    ],
    sections: [
      { id: 'messages', num: '03', title: '主要呼叫消息', en: 'Call Messages', intro: 'Q.931 用一组消息完成呼叫的建立与释放。', table: T(['消息', '方向', '作用'], [['SETUP', '主叫→网络', '发起呼叫请求'], ['CALL PROCEEDING', '网络→主叫', '呼叫正在处理'], ['ALERTING', '被叫→主叫', '被叫振铃'], ['CONNECT', '被叫→主叫', '被叫摘机接通'], ['RELEASE', '任一方', '请求释放呼叫']]) },
      { id: 'state', num: '04', title: '呼叫状态机', en: 'Call State', intro: '呼叫在空闲、发起、接通、释放等状态间迁移。', stack: [{ label: '空闲', names: 'Null · 无呼叫' }, { label: '发起', names: 'Initiated → Call Proceeding', focus: true }, { label: '振铃', names: 'Alerting · 被叫提示' }, { label: '接通', names: 'Active · 媒体传输' }, { label: '释放', names: 'Release → Release Complete' }] },
      { id: 'ie', num: '05', title: '信息元素', en: 'Information Elements', intro: '信息元素为呼叫携带 negotiated 参数。', table: T(['信息元素', '作用', '示例'], [['Bearer Capability', '业务类型', '64k 语音 / 数据'], ['Called Party Number', '被叫号码', 'E.164 号码'], ['Calling Party Number', '主叫号码', '主叫识别'], ['User-User IE', '透明扩展', 'H.323 fastStart 数据']]) },
      { id: 'role', num: '06', title: '在 H.323 中的角色', en: 'In H.323', intro: 'Q.931 被 H.225 承载，完成 VoIP 呼叫的信令交互。', callout: { title: '与 H.225 的关系', text: 'H.225.0 定义了两类信令：RAS（与网守交互）与呼叫信令（承载 Q.931）。Q.931 提供呼叫控制的消息与状态机，H.225 提供其在 IP 网络上的承载方式。把 Q.931 当作 H.225 的别名会掩盖这套源自 ISDN 的完整信令体系。' } }
    ],
    relatedNum: '07',
    related: REL([['H.225', 'H.225 · 承载协议', 0], ['H.323', 'H.323 · 所属框架', 1], ['H.245', 'H.245 · 配套控制协议', 2], ['SIP', 'SIP · 另一种呼叫信令', 3]]),
    reference: 'ITU-T Q.931 · ITU-T H.225.0 · RFC 4571'
  },

  {
    file: 'canopen.html', abbr: 'CANopen', titleCn: 'CAN 开放协议',
    eyebrow: 'CANopen · CiA 301',
    crumb: 'ICS / LAYER 7 / CANopen',
    tagline: '基于 CAN 的设备层协议，用对象字典与通信对象实现工业设备的标准化互操作。',
    facts: [['协议族', 'ICS · 工业现场总线'], ['OSI 层次', '第 7 层（应用层）'], ['标准', 'CiA 301'], ['底层', 'CAN'], ['核心', '对象字典 OD'], ['通信对象', 'PDO / SDO / NMT']],
    overview: {
      paras: [
        'CANopen 是建立在 CAN 之上的高层协议，由 CiA（CAN in Automation）标准化。它为每个设备定义一个对象字典（Object Dictionary），用统一的索引/子索引组织所有参数与数据；通过 PDO（过程数据对象）传输实时数据、SDO（服务数据对象）访问字典、NMT（网络管理）控制节点状态。',
        'CANopen 规定了预定义连接集、心跳/节点守护、同步与紧急报文等机制，广泛用于运动控制、传感器与工业自动化设备，是 CAN 生态中最流行的应用层协议之一。'
      ],
      callout: { title: '为什么从 CAN 页拆出', text: 'CAN 只定义数据链路层的帧与仲裁、差错处理；CANopen 在其上增加对象字典、PDO/SDO/NMT 通信对象、设备状态机与行规（profile），是完整的应用层协议。不同设备即使都用 CAN，也必须实现 CANopen 才能互操作。' }
    },
    format: {
      title: 'CANopen PDO 报文', en: 'CANopen PDO Frame',
      intro: 'CANopen 用 CAN 帧承载 PDO，11 位标识符中编码了功能码与节点号。',
      diagramTitle: 'CANOPEN PDO · COB-ID (FUNCTION CODE + NODE ID) + DATA (PROCESS VALUE)',
      diagramSub: '功能码 · 节点号 · 过程数据',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '功能码'], [1, '节点号'], [2, '过程数据'], [3, 'SDO'], [4, 'NMT'], [5, '保留']]),
      rows: [
        R([['func', 'Function Code', '4 bit', 8, 0], ['node', 'Node ID', '7 bit', 8, 1], ['rtr', 'RTR', '1 bit', 8, 5]]),
        R([['data', 'Process Data', '变长', 16, 2], ['sdo', 'SDO / NMT', '变长', 16, 3]])
      ]
    },
    fields: [
      F(['func', 'Function Code', '功能码', '4 bit', '标识', 0, 'COB-ID 的高位，标识通信对象类型：TPDO1/RPDO1(1/2)、SDO(11/12)、NMT(0)、心跳(14) 等。', '1 / 2 / 11', '对象类型']),
      F(['node', 'Node ID', '节点号', '7 bit', '标识', 1, '设备节点号（1–127），与功能码共同构成 11 位 COB-ID，实现寻址。', '1–127', '设备寻址']),
      F(['rtr', 'RTR', '远程传输请求', '1 bit', '标识', 2, 'CAN 的远程帧标志；CANopen 中某些对象用 RTR 触发数据请求。', '0 / 1', '请求标志']),
      F(['data', 'Process Data', '过程数据', '变长', '数据', 3, 'PDO 携带的实际过程值（最多 8 字节），如温度、位置、速度等。', '≤8 字节', '实时数据']),
      F(['sdo', 'SDO / NMT', '服务数据', '变长', '扩展', 4, 'SDO 用多帧读写对象字典；NMT 报文控制节点启动、停止与复位状态。', '字典访问', '配置管理'])
    ],
    sections: [
      { id: 'od', num: '03', title: '对象字典', en: 'Object Dictionary', intro: '对象字典是 CANopen 设备的核心，所有参数与数据都以索引组织。', table: T(['索引区', '范围', '内容'], [['通用', '0x0000–0x0FFF', '数据类型、制造商信息'], ['通信行规', '0x1000–0x1FFF', 'SDO/PDO 参数、心跳'], ['制造商', '0x2000–0x5FFF', '厂商自定义'], ['设备行规', '0x6000–0x9FFF', ' standardized 设备参数']]) },
      { id: 'objects', num: '04', title: '通信对象', en: 'Communication Objects', intro: 'CANopen 用不同的通信对象完成不同任务。', table: T(['对象', '全称', '用途'], [['PDO', 'Process Data Object', '实时传输过程数据，无应答开销小'], ['SDO', 'Service Data Object', '读写对象字典，确认式访问'], ['NMT', 'Network Management', '启动/停止/复位节点'], ['SYNC', 'Synchronous', '同步多节点采样'], ['EMCY', 'Emergency', '设备错误上报']]) },
      { id: 'state', num: '05', title: '节点状态机', en: 'Node State Machine', intro: 'NMT 控制节点在几种状态间切换。', stack: [{ label: '初始化', names: 'Initialization' }, { label: '预操作', names: 'Pre-operational · 可 SDO 配置' }, { label: '操作', names: 'Operational · PDO 生效', focus: true }, { label: '停止', names: 'Stopped · 仅 NMT' }] },
      { id: 'compare', num: '06', title: '与 DeviceNet 对比', en: 'vs DeviceNet', intro: 'CANopen 与 DeviceNet 是 CAN 之上两个独立的高层协议。', table: T(['维度', 'CANopen', 'DeviceNet'], [['组织', 'CiA', 'ODVA'], ['寻址', '节点号 + COB-ID', 'MAC ID + 连接'], ['配置', '对象字典 + EDS', '对象模型'], ['区域', '欧洲/通用', '北美/工业']]) }
    ],
    relatedNum: '07',
    related: REL([['CAN', 'CAN · 底层总线', 0], ['DeviceNet', 'DeviceNet · 另一种 CAN 高层协议', 1], ['PROFIBUS', 'PROFIBUS · 另一种现场总线', 2], ['EtherCAT', 'EtherCAT · 工业以太网', 3]]),
    reference: 'CiA 301 · CANopen Specification · ISO 11898'
  },

  {
    file: 'devicenet.html', abbr: 'DeviceNet', titleCn: '设备网',
    eyebrow: 'DeviceNet · ODVA',
    crumb: 'ICS / LAYER 7 / DeviceNet',
    tagline: '基于 CAN 与 CIP 的工业现场总线，用连接与对象模型把传感器和执行器接入网络。',
    facts: [['协议族', 'ICS · 工业现场总线'], ['OSI 层次', '第 7 层（应用层）'], ['标准', 'ODVA DeviceNet'], ['底层', 'CAN'], ['核心', 'CIP 对象模型'], ['拓扑', '干线/支线']],
    overview: {
      paras: [
        'DeviceNet 是由 ODVA 制定的工业现场总线，基于 CAN 物理层与数据链路层，并采用 CIP（Common Industrial Protocol）的对象模型与面向连接通信。它用 MAC ID 标识节点，通过显式报文与 I/O 报文交换配置与实时数据。',
        'DeviceNet 支持主从与对等通信、设备级诊断与热插拔，采用干线—支线拓扑并可向设备供电，广泛用于工厂自动化的传感器、阀岛与驱动器连接。它与 EtherNet/IP、ControlNet 同属 CIP 家族，共享对象库与行规。'
      ],
      callout: { title: '为什么从 CAN 页拆出', text: 'CAN 只提供帧、仲裁与差错控制；DeviceNet 在其上定义 CIP 对象模型、连接建立（显式/I/O 报文）、MAC ID 管理、设备行规与供电的干线拓扑。它是完整的应用层网络协议，与 CANopen 是并列的两种 CAN 上层方案。' }
    },
    format: {
      title: 'DeviceNet 报文组', en: 'DeviceNet Message Group',
      intro: 'DeviceNet 把 11 位 CAN 标识符划分为四个报文组，区分不同通信类型。',
      diagramTitle: 'DEVICENET · MESSAGE GROUP ID + MAC ID + DATA (EXPLICIT / I/O)',
      diagramSub: '报文组 · MAC ID · 数据',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '报文组'], [1, 'MAC ID'], [2, '数据'], [3, '显式报文'], [4, 'I/O 报文'], [5, '保留']]),
      rows: [
        R([['group', 'Message Group', '3 bit', 8, 0], ['mac', 'MAC ID', '6 bit', 8, 1], ['type', 'Message ID', '变长', 8, 3]]),
        R([['data', 'Data', '变长', 16, 2], ['io', 'I/O Data', '变长', 16, 4]])
      ]
    },
    fields: [
      F(['group', 'Message Group', '报文组', '3 bit', '标识', 0, 'CAN 标识符的高位，划分四组：Group 1 显式报文、Group 2 I/O 报文、Group 3/4 其他。', '1 / 2 / 3 / 4', '通信类型']),
      F(['mac', 'MAC ID', 'MAC 标识', '6 bit', '标识', 1, '节点地址（0–63），在 DeviceNet 网络中唯一标识一个设备。', '0–63', '设备寻址']),
      F(['type', 'Message ID', '报文标识', '变长', '标识', 2, '在报文组内进一步区分具体服务或连接，构成完整 CAN 标识符。', '服务/连接', '服务区分']),
      F(['data', 'Data', '数据', '变长', '数据', 3, '显式报文携带服务请求/响应（≤8 字节），用于配置与诊断。', '≤8 字节', '显式信息']),
      F(['io', 'I/O Data', 'I/O 数据', '变长', '数据', 4, 'I/O 报文承载实时过程数据，配合 CIP 连接实现周期性或状态变化传输。', '过程数据', '实时数据'])
    ],
    sections: [
      { id: 'cip', num: '03', title: 'CIP 对象模型', en: 'CIP Object Model', intro: 'DeviceNet 用 CIP 的对象与连接模型统一设备访问。', table: T(['概念', '作用', '示例'], [['对象', '设备功能的抽象', 'Identity / Connection / I/O'], ['实例', '对象的具体项', '多个 I/O 对象实例'], ['属性', '对象的参数', '状态、版本号'], ['服务', '对对象的操作', 'Get / Set / Reset']]) },
      { id: 'msg', num: '04', title: '显式与 I/O 报文', en: 'Messaging', intro: '两类报文分别承担配置与实时传输。', table: T(['类型', '用途', '特点'], [['显式报文', '配置、诊断、对象访问', '请求/响应，开销较大'], ['I/O 报文', '实时过程数据', '面向连接，开销小'], ['轮询/状态变化', 'I/O 触发方式', '按应用选择']]) },
      { id: 'phys', num: '05', title: '物理层与拓扑', en: 'Physical & Topology', intro: 'DeviceNet 沿 CAN 电气特性并定义专用布线。', stack: [{ label: '应用', names: 'CIP 对象与服务' }, { label: '网络', names: 'DeviceNet 报文组 / 连接' }, { label: '链路', names: 'CAN · 帧与仲裁', focus: true }, { label: '物理', names: '干线—支线，差分信号' }, { label: '供电', names: '总线同时给设备供电' }] },
      { id: 'family', num: '06', title: 'CIP 家族', en: 'CIP Family', intro: 'DeviceNet 与 EtherNet/IP、ControlNet 共享 CIP。', table: T(['网络', '物理层', '特点'], [['DeviceNet', 'CAN', '设备级、供电、低成本'], ['ControlNet', '同轴/光纤', '确定性、高实时'], ['EtherNet/IP', '以太网', '高带宽、IT 融合']]) }
    ],
    relatedNum: '07',
    related: REL([['CAN', 'CAN · 底层总线', 0], ['EtherNet/IP', 'EtherNet/IP · CIP 家族', 1], ['ControlNet', 'ControlNet · CIP 家族', 2], ['CANopen', 'CANopen · 另一种 CAN 高层协议', 3]]),
    reference: 'ODVA DeviceNet Spec · CIP Specification · ISO 11898'
  },

  {
    file: 'llc.html', abbr: 'LLC', titleCn: '逻辑链路控制',
    eyebrow: 'Logical Link Control · IEEE 802.2',
    crumb: 'ISO / LAYER 2 / LLC',
    tagline: 'IEEE 802.2 定义的数据链路子层，向上层屏蔽不同 MAC 技术，提供统一的链路访问接口。',
    facts: [['协议族', 'ISO · 局域网'], ['OSI 层次', '第 2 层（子层）'], ['标准', 'IEEE 802.2'], ['上层接口', 'SAP / SNAP'], ['下层', 'MAC (802.3 / 802.5)'], ['用途', '多路复用上层协议']],
    overview: {
      paras: [
        'LLC（Logical Link Control）是 IEEE 802 参考模型中数据链路层的上层子层，位于 MAC 子层之上。它用 DSAP/SSAP 服务访问点标识上层协议，屏蔽以太网、令牌环等不同 MAC 技术的差异，为网络层提供统一接口。',
        'LLC 帧头含 DSAP、SSAP 与控制字段；当以太网类型字段被长度字段取代时，用 SNAP（Subnetwork Access Protocol）扩展在 LLC 之后携带 OUI 与以太类型，从而承载 IP 等协议。随着 Ethernet II 类型字段的普及，LLC/SNAP 如今主要留在旧网络与特定协议中。'
      ],
      callout: { title: '为什么从 IPX 页拆出', text: 'LLC 是 IEEE 802.2 定义的通用链路子层，服务于以太网、令牌环、FDDI 等多种 MAC 与众多上层协议；IPX 只是曾经使用 LLC/SNAP 封装的一个网络层协议。把 LLC 挂在 IPX 页颠倒了层次关系——LLC 是独立的链路层规范，不是 IPX 的附属。' }
    },
    format: {
      title: 'LLC / SNAP 头部', en: 'LLC & SNAP Header',
      intro: 'LLC 头部由 DSAP、SSAP 与控制字段组成；SNAP 扩展在其后携带 OUI 与协议类型。',
      diagramTitle: 'LLC/SNAP · DSAP / SSAP / CONTROL / OUI / ETHERTYPE',
      diagramSub: '目的 SAP · 源 SAP · 控制 · OUI · 类型',
      maxBits: 40, hideRuler: true,
      legend: L([[0, 'DSAP'], [1, 'SSAP'], [2, '控制'], [3, 'OUI'], [4, '类型'], [5, '数据']]),
      rows: [
        R([['dsap', 'DSAP', '8 bit', 8, 0], ['ssap', 'SSAP', '8 bit', 8, 1], ['ctrl', 'Control', '8 bit', 8, 2], ['oui', 'OUI', '24 bit', 8, 3]]),
        R([['etype', 'EtherType', '16 bit', 16, 4], ['data', 'Data', '变长', 16, 5]])
      ]
    },
    fields: [
      F(['dsap', 'DSAP', '目的服务访问点', '8 bit', '头部', 0, 'Destination SAP，标识帧要送达的上层协议或服务；0xAA 表示后面跟 SNAP。', '0xAA = SNAP', '目标上层']),
      F(['ssap', 'SSAP', '源服务访问点', '8 bit', '头部', 1, 'Source SAP，标识发送端的上层协议或服务。', '8 bit', '源上层']),
      F(['ctrl', 'Control', '控制', '8 bit', '头部', 2, '控制字段，0x03 表示无编号信息帧（UI），用于无连接数据传送。', '0x03 = UI', '帧类型']),
      F(['oui', 'OUI', '组织唯一标识', '24 bit', 'SNAP', 3, 'SNAP 的组织代码，通常 0x000000，表示后续类型字段为以太类型。', '0x000000', '组织标识']),
      F(['etype', 'EtherType', '以太类型', '16 bit', 'SNAP', 4, 'SNAP 中承载的上层协议类型，如 0x0800 IPv4、0x86DD IPv6。', '0x0800 等', '协议类型']),
      F(['data', 'Data', '数据', '变长', '数据', 5, '上层协议的数据单元，如 IP 数据报。', '上层 PDU', '载荷'])
    ],
    sections: [
      { id: 'sublayer', num: '03', title: '数据链路层的两个子层', en: 'DLL Sublayers', intro: '802 模型把数据链路层拆成 LLC 与 MAC 两个子层。', stack: [{ label: '网络层', names: 'IP / IPX / ARP' }, { label: 'LLC', names: '802.2 · SAP / SNAP（本页）', focus: true }, { label: 'MAC', names: '802.3 以太网 / 802.5 令牌环' }, { label: '物理层', names: '双绞线 / 光纤' }] },
      { id: 'snap', num: '04', title: 'SNAP 封装', en: 'SNAP', intro: '当长度字段取代以太类型时，SNAP 用来恢复协议类型标识。', table: T(['字段', '值', '作用'], [['DSAP/SSAP', '0xAA / 0xAA', '标识 SNAP 封装'], ['Control', '0x03', '无编号信息帧'], ['OUI', '0x000000', '标准以太类型'], ['EtherType', '0x0800 等', '真正的上层协议']]) },
      { id: 'modes', num: '05', title: '服务类型', en: 'Service Types', intro: 'LLC 提供面向连接与无连接两类服务。', table: T(['服务', '模式', '特点'], [['Type 1', '无连接', '不建立链路，直接发送 UI 帧'], ['Type 2', '面向连接', '建立链路、编号与确认'], ['Type 3', '确认无连接', '每帧确认但不建链路']]) },
      { id: 'today', num: '06', title: '现状', en: 'Today', intro: 'LLC/SNAP 因 Ethernet II 的普及而少见。', callout: { title: '为什么淡出', text: '现代以太网普遍使用 Ethernet II 帧，直接用 1536 以上的类型字段标识上层协议（如 0x0800），无需 LLC/SNAP。LLC/SNAP 主要残留在令牌环、旧 FDDI 网络及少数协议（如某些 STP/AARP 实现）中，作为历史兼容机制存在。' } }
    ],
    relatedNum: '07',
    related: REL([['IPX', 'IPX · 曾使用 LLC/SNAP 的上层协议', 0], ['Ethernet', 'Ethernet · 承载 MAC', 1], ['VLAN', 'VLAN · 二层封装', 2], ['STP', 'STP · 使用 LLC 的协议', 3]]),
    reference: 'IEEE 802.2 · RFC 1042 · IEEE 802.3'
  },

  {
    file: 'rtcp-xr.html', abbr: 'RTCP XR', titleCn: 'RTP 扩展报告',
    eyebrow: 'RTCP Extension Reports · RFC 3611',
    crumb: 'VoIP / LAYER 4 / RTCP XR',
    tagline: '为 RTP 会话提供更细粒度的质量统计，把丢包、抖动与时延等度量反馈给发送端。',
    facts: [['协议族', 'VoIP · 媒体质量'], ['OSI 层次', '第 4 层'], ['标准', 'RFC 3611'], ['承载', 'RTCP 扩展报告块'], ['报告类型', 'Loss / Jitter / DLRR'], ['用途', 'QoS 监控']],
    overview: {
      paras: [
        'RTCP XR（RTCP Extended Reports）在标准 RTCP 的发送者/接收者报告之外，定义了一组可扩展的报告块，用于更精确地度量 RTP 媒体质量：丢包率与突发丢包、抖动、往返时延（DLRR）、目的地丢包（VoIP metrics）等。',
        'XR 报文以 RTCP 报文头（PT=207）开头，后接多个报告块，每个块有自己的 BT（Block Type）与长度。它为网络运营商与应用提供可观测性，支撑 QoS 监控、故障定位与自适应码率决策。'
      ],
      callout: { title: '为什么从 RTCP 页拆出', text: 'RTCP 定义基础收发报告（SR/RR）、SDES 与 BYE；RTCP XR 引入独立的报文类型（PT 207）与一整套报告块体系（loss、jitter、DLRR、VoIP metrics 等），是 RFC 3611 单独标准化的扩展协议，内容与基础 RTCP 明显不同。' }
    },
    format: {
      title: 'RTCP XR 报文', en: 'RTCP XR Packet',
      intro: 'RTCP XR 用 PT=207 标识，头部之后串联多个报告块，每块以 BT 与长度开头。',
      diagramTitle: 'RTCP XR · PT=207 / LENGTH / SSRC + REPORT BLOCKS (BT / LENGTH / METRICS)',
      diagramSub: '报文类型 · 长度 · SSRC · 报告块',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '报文头'], [1, 'SSRC'], [2, '块类型'], [3, '块长度'], [4, '度量值'], [5, '扩展']]),
      rows: [
        R([['pt', 'PT (207)', '8 bit', 8, 0], ['length', 'Length', '16 bit', 16, 1], ['ssrc', 'SSRC', '32 bit', 8, 2]]),
        R([['bt', 'Block Type', '8 bit', 8, 3], ['blockLen', 'Block Length', '16 bit', 16, 4], ['metrics', 'Metrics', '变长', 8, 5]])
      ]
    },
    fields: [
      F(['pt', 'PT', '报文类型', '8 bit', '头部', 0, 'RTCP 报文类型，XR 固定为 207（0xCF），区别于 SR(200)/RR(201)。', '207', 'XR 标识']),
      F(['length', 'Length', '长度', '16 bit', '头部', 1, '以 32 位字为单位的报文长度减一，指示整个 XR 报文大小。', '字长-1', '报文长度']),
      F(['ssrc', 'SSRC', '同步源', '32 bit', '头部', 2, '报告发送者的同步源标识，指明这份 XR 报告针对哪个媒体源。', '32 bit', '源标识']),
      F(['bt', 'Block Type', '块类型', '8 bit', '报告块', 3, '报告块种类：1 丢包、2 突发丢包、3 抖动、4 DLRR、5 VoIP 度量、6 目标比特率等。', '1 / 2 / 3 / 4', '度量类型']),
      F(['blockLen', 'Block Length', '块长度', '16 bit', '报告块', 4, '该报告块的长度，用于分隔同一 XR 报文中的多个块。', '32 位字', '块分隔']),
      F(['metrics', 'Metrics', '度量值', '变长', '报告块', 5, '度量数据，如丢包数、抖动值、最后接收 RR 时间（LRRR）与时延（DLRR）等。', '统计数据', '质量度量'])
    ],
    sections: [
      { id: 'blocks', num: '03', title: '主要报告块', en: 'Report Blocks', intro: 'XR 用不同 BT 承载各类质量度量。', table: T(['BT', '名称', '度量的指标'], [['1', 'Loss RLE', '丢包/接收序列（游程编码）'], ['2', 'Burst Loss/Gap', '突发丢包与间隙分布'], ['3', 'Jitter Buffer', '抖动缓冲配置与丢弃'], ['4', 'DLRR', '往返时延（配合 LRRR）'], ['5', 'VoIP Metrics', 'MOS、时延、丢包、抖动']]) },
      { id: 'qos', num: '04', title: 'QoS 监控价值', en: 'QoS Value', intro: 'XR 让质量评估从"能不能收到"细化到"质量如何"。', stack: [{ label: '媒体', names: 'RTP 音视频流' }, { label: '基础反馈', names: 'RTCP SR/RR · 基本丢包抖动' }, { label: '细粒度', names: 'RTCP XR · 详细质量块', focus: true }, { label: '分析', names: ' QoS 监控 / 故障定位' }, { label: '决策', names: '码率自适应 / 路由优化' }] },
      { id: 'dlrr', num: '05', title: '往返时延测量', en: 'DLRR', intro: 'DLRR 块用成对时间戳测端到端往返时延。', table: T(['字段', '含义', '作用'], [['LRRR', '最近收到 RR 的时间', '基准时间'], ['DLRR', '自 LRRR 起的时延', '差值反映往返'], ['SSRC', '目标源', '针对哪个发送端']]) },
      { id: 'compare', num: '06', title: '与基础 RTCP 对比', en: 'vs RTCP', intro: 'XR 是 RTCP 反馈能力的扩展。', table: T(['维度', 'RTCP SR/RR', 'RTCP XR'], [['报文类型', 'PT 200/201', 'PT 207'], ['度量粒度', '基本丢包/抖动', '详细多维度量'], ['报告块', '固定格式', '可扩展 BT 块'], ['用途', '基本反馈与同步', 'QoS 监控分析']]) }
    ],
    relatedNum: '07',
    related: REL([['RTCP', 'RTCP · 基础报告协议', 0], ['RTP', 'RTP · 被监控的媒体流', 1], ['SRTP', 'SRTP · 安全媒体', 2], ['SIP', 'SIP · 呼叫控制', 3]]),
    reference: 'RFC 3611 · RFC 3550 · RFC 7005'
  },

  {
    file: 'tn5250.html', abbr: 'TN5250', titleCn: 'Telnet 5250 仿真',
    eyebrow: 'TN5250 · RFC 2877',
    crumb: 'IBM / LAYER 7 / TN5250',
    tagline: '通过 Telnet 访问 IBM AS/400 的 5250 终端，把字符流映射为 5250 数据流的终端仿真协议。',
    facts: [['协议族', 'IBM · 终端仿真'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 2877'], ['承载', 'Telnet (TCP 23)'], ['目标', 'AS/400 · iSeries'], ['终端类型', '5250']],
    overview: {
      paras: [
        'TN5250 是访问 IBM AS/400（iSeries）系统的终端仿真协议。它经由 Telnet 建立连接，通过 Telnet 选项协商（如终端类型 TN5250）进入 5250 数据流模式，把本地键盘与屏幕映射为 IBM 5250 终端的字段格式化显示。',
        '与 TN3270（面向大型机 3270 终端）类似，TN5250 面向 5250 终端，但两者的控制码、数据格式与屏幕模型不同。5250 使用数据流的字段属性与 7 位 EBCDIC 字符，仿真器负责在 ASCII 终端与 EBCDIC 主机之间转换。'
      ],
      callout: { title: '为什么从 TN3270 页拆出', text: 'TN3270 仿真 3270 终端（大型机 z/OS），TN5250 仿真 5250 终端（AS/400），两者字节序、控制码与屏幕处理模型不同，对应不同的 IBM 平台与 RFC（1041 vs 2877）。只是名字与用途相似，属于两个独立的终端仿真协议。' }
    },
    format: {
      title: 'TN5250 数据流', en: 'TN5250 Data Stream',
      intro: 'TN5250 在 Telnet 连接上传输 5250 数据流，含 EBCDIC 字符与 5250 控制码。',
      diagramTitle: 'TN5250 · TELNET HEADER + 5250 CTRL / FIELD ATTRIBUTE / EBCDIC DATA',
      diagramSub: 'Telnet 封装 · 控制码 · 字段属性 · EBCDIC 数据',
      maxBits: 24, hideRuler: true,
      legend: L([[0, 'Telnet'], [1, '控制码'], [2, '字段属性'], [3, '数据'], [4, '协商'], [5, '保留']]),
      rows: [
        R([['iac', 'IAC / TN5250', '8 bit', 8, 0], ['ctrl', '5250 Control', '8 bit', 8, 1], ['attr', 'Field Attribute', '8 bit', 8, 2]]),
        R([['data', 'EBCDIC Data', '变长', 16, 3], ['neg', 'Telnet 选项协商', '变长', 8, 4]])
      ]
    },
    fields: [
      F(['iac', 'IAC / TN5250', '转义封装', '8 bit', '封装', 0, '通过 Telnet 的 IAC 机制协商终端类型 TN5250，进入 5250 数据流模式。', 'IAC 0xFF', '模式切换']),
      F(['ctrl', '5250 Control', '控制码', '8 bit', '控制', 1, '5250 数据流控制字符，如写屏幕、清屏、光标定位与字段格式化命令。', 'W / NL 等', '屏幕控制']),
      F(['attr', 'Field Attribute', '字段属性', '8 bit', '数据', 2, '描述屏幕字段的属性：可输入/仅显示、高亮、颜色、校验等。', '字段属性', '显示格式']),
      F(['data', 'EBCDIC Data', '数据', '变长', '数据', 3, '屏幕字段内容，用 7 位 EBCDIC 编码，仿真器需转换为本地字符集。', 'EBCDIC', '屏幕内容']),
      F(['neg', 'Telnet 选项协商', '选项协商', '变长', '协商', 4, '协商终端类型（TERMINAL-TYPE = TN5250）、二进制模式等参数。', '终端类型', '会话协商'])
    ],
    sections: [
      { id: 'flow', num: '03', title: '连接与协商', en: 'Connection Flow', intro: 'TN5250 先建立 Telnet 连接，再协商进入 5250 模式。', table: T(['步骤', '交互', '作用'], [['1', 'TCP 连接到端口 23', '建立 Telnet 会话'], ['2', '协商 TERMINAL-TYPE=TN5250', '告知对端终端类型'], ['3', '协商二进制/ suppression', '避免数据被 Telnet 改写'], ['4', '开始 5250 数据流', '屏幕与键盘交互']]) },
      { id: 'data', num: '04', title: '5250 数据流与 EBCDIC', en: 'Data Stream', intro: '5250 用字段化屏幕与 EBCDIC 字符，与 ASCII 终端不同。', table: T(['方面', 'TN5250', '普通终端'], [['字符编码', '7 位 EBCDIC', 'ASCII / UTF-8'], ['屏幕模型', '字段属性 + 格式化', '裸字符流'], ['主机', 'AS/400 iSeries', 'Unix / Linux'], ['仿真', '需 5250 仿真器', '通用终端即可']]) },
      { id: 'stack', num: '05', title: '协议栈', en: 'Protocol Stack', intro: 'TN5250 是承载在 Telnet 之上的应用层仿真。', stack: [{ label: '应用', names: '5250 屏幕仿真 / EBCDIC 转换' }, { label: '仿真', names: 'TN5250 数据流（本页）', focus: true }, { label: '承载', names: 'Telnet · 选项协商 + 字节流' }, { label: '传输', names: 'TCP · 端口 23' }, { label: '主机', names: 'IBM AS/400 · iSeries' }] },
      { id: 'compare', num: '06', title: '与 TN3270 对比', en: 'vs TN3270', intro: '两种终端仿真面向不同 IBM 平台。', table: T(['维度', 'TN3270', 'TN5250'], [['目标主机', 'z/OS 大型机', 'AS/400 / iSeries'], ['终端类型', '3270', '5250'], ['标准', 'RFC 1041 / 1576', 'RFC 2877'], ['屏幕模型', '3270 字段', '5250 字段']]) }
    ],
    relatedNum: '07',
    related: REL([['TN3270', 'TN3270 · 另一种 IBM 终端仿真', 0], ['Telnet', 'Telnet · 承载协议', 1], ['SSH', 'SSH · 安全远程登录', 2], ['SNA', 'SNA · IBM 网络体系', 3]]),
    reference: 'RFC 2877 · RFC 1041 · TN5250 Emulation'
  }
];

PAGES.forEach(p => {
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  if (typeof p.format.intro === 'string') p.format.intro = [p.format.intro];
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
