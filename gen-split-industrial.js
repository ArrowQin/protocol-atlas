/* 拆分批次：工业协议 IEC 104 / DNP3 / S7comm / FINS / HART / Foundation Fieldbus */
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
    file: 'iec104.html', abbr: 'IEC 104', titleCn: 'IEC 60870-5-104 远动协议',
    eyebrow: 'IEC 60870-5-104 · Telecontrol over TCP/IP',
    crumb: 'ICS / IEC 61850 FAMILY / IEC 104',
    tagline: '电力调度中心的"千里眼"。把变电站的遥测遥信通过 TCP 网络送到调度端。',
    facts: [['协议族', 'ICS / 电力'], ['OSI 层次', '第 7 层'], ['标准', 'IEC 60870-5-104'], ['承载', 'TCP 端口 2404'], ['基础', 'IEC 60870-5-101'], ['应用', 'SCADA 远动通信']],
    overview: {
      paras: [
        'IEC 60870-5-104（简称 IEC 104）是电力自动化领域最常用的远动通信协议。它把 IEC 101 的 ASDU（应用服务数据单元）搬到 TCP/IP 上，用于调度中心与变电站之间传输遥测（测量值）、遥信（开关状态）、遥控命令与告警事件。',
        '报文采用典型的"启动字符 + 长度 + 控制域 + ASDU"结构。APCI（应用协议控制信息）负责连接管理与序号确认，ASDU 承载实际数据。它用 TCP 保证可靠传输，取代了早期 101 的串口链路。'
      ],
      callout: { title: '104 = 101 over TCP/IP', text: 'IEC 104 的 ASDU 格式与 IEC 101 基本一致，主要差别是把链路层换成 TCP，并加了 APCI 控制域管理序列号与确认。这让远动通信能直接跑在电力专用数据网上。' }
    },
    format: {
      title: 'IEC 104 APDU 格式', en: 'IEC 60870-5-104 APDU',
      intro: ['IEC 104 的 APDU 以 0x68 启动，长度字段后是四字节控制域（APCI）与可选的 ASDU。'],
      diagramTitle: 'IEC 104 APDU',
      diagramSub: 'TCP 2404 · 启动字符 0x68',
      maxBits: 32,
      rows: [
        R([['start', '启动字符', '8 bit', 4, 0], ['len', '长度', '8 bit', 4, 1], ['ctrl1', '控制域 1', '8 bit', 5, 2], ['ctrl2', '控制域 2', '8 bit', 5, 2]]),
        R([['ctrl3', '控制域 3', '8 bit', 5, 2], ['ctrl4', '控制域 4', '8 bit', 5, 2], ['asdu', 'ASDU', '变长', 16, 3]])
      ],
      legend: L([[0, '启动字符'], [1, 'APDU 长度'], [2, '四字节控制域'], [3, '应用服务数据单元']])
    },
    fields: [
      F(['start', '启动字符', '启动字符', '8 bit', 'APCI', 0, '固定为 0x68，标识一个 APDU 的开始。接收方靠它做帧同步。', '固定 0x68', '帧同步标志']),
      F(['len', 'Length', '长度', '8 bit', 'APCI', 1, 'APDU 中控制域与 ASDU 的总字节长度，不含启动字符与长度字段本身。最大 253。', '控制域 + ASDU 长度', '最大 253 字节']),
      F(['ctrl1', 'Control 1', '控制域 1', '8 bit', 'APCI', 2, '四字节控制域的第一字节。I 格式（编号信息传输）中高两位为 00，低 7 位是发送序号低 7 位；S/U 格式有不同编码。', 'I 格式含发送序号', '区分 I/S/U 三种格式']),
      F(['ctrl2', 'Control 2', '控制域 2', '8 bit', 'APCI', 2, '控制域第二字节。I 格式中是发送序号高 7 位（最低位为 0）。', '发送序号高 7 位', '与 ctrl1 组成序号']),
      F(['ctrl3', 'Control 3', '控制域 3', '8 bit', 'APCI', 2, '控制域第三字节。I 格式中是接收序号低 7 位。', '接收序号低 7 位', '确认对端数据']),
      F(['ctrl4', 'Control 4', '控制域 4', '8 bit', 'APCI', 2, '控制域第四字节。I 格式中是接收序号高 7 位（最低位为 0）。', '接收序号高 7 位', '捎带确认机制']),
      F(['asdu', 'ASDU', '应用服务数据单元', '变长', '应用数据', 3, '承载实际远动数据：类型标识（如 1=单点遥信、9=归一化遥测）、可变结构限定词、传送原因、公共地址、信息对象地址与值。', '类型标识 + 数据对象', '遥信/遥测/遥控都在这里'])
    ],
    sections: [
      S('format', '03', '三种 APDU 格式', 'APDU Formats', ['IEC 104 定义三种 APDU：I 格式（编号的信息传输，携带 ASDU 与收发序号）、S 格式（编号的确认，只确认不传数据）、U 格式（未编号的控制，用于启动/停止/测试连接）。'], { table: T(['格式', '用途', '携带 ASDU'], [['I 格式', '数据传输 + 捎带确认', '是'], ['S 格式', '单独确认', '否'], ['U 格式', '连接控制（STARTDT/STOPDT/TESTFR）', '否']]) }),
      S('asdu', '04', 'ASDU 与信息类型', 'ASDU Types', ['ASDU 的类型标识决定数据类型：1=单点信息（遥信）、3=双点信息、9=归一化测量值、13=带时标测量值、45=单点命令（遥控）、58=带时标单点事件。传送原因（COT）说明是周期、突发还是命令确认。'], { callout: { title: '时标支撑事件顺序记录', text: '带时标的 ASDU（如类型 13、58）携带毫秒级时间戳，让调度端能还原事件发生的精确顺序（SOE），这对事故分析至关重要。' } }),
      S('cyber', '05', '安全考量', 'Security', ['IEC 104 设计时未考虑网络安全：无认证、无加密、源地址可伪造。现代电力监控系统通常把它放在物理隔离的专用网络，或通过安全网关/IPsec 隧道承载，并配合白名单与访问控制。'], { table: T(['风险', '缓解措施'], [['无认证', '网络隔离 + 白名单'], ['明文传输', 'IPsec / 专用通道'], ['序号可预测', '监控异常报文'], ['未授权遥控', '遥控需二次确认']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['IEC 104 用 TCP 承载。'], { stack: [{ label: 'L7 · IEC 104', names: 'APDU ← 当前协议 · ASDU' }, { label: 'L4 · 传输', names: 'TCP · 端口 2404' }, { label: 'L3 · 网络', names: 'IPv4 · 电力数据网' }] })
    ],
    relatedNum: '07',
    related: REL([['IEC 61850', 'IEC 61850 · 变电站通信', 0], ['DNP3', 'DNP3 · 另一远动协议', 1], ['S7comm', 'S7comm · 工业控制', 2], ['TCP', 'TCP · 承载协议', 3]]),
    reference: 'IEC 60870-5-104 · UCA IUG'
  },
  {
    file: 'dnp3.html', abbr: 'DNP3', titleCn: '分布式网络协议',
    eyebrow: 'Distributed Network Protocol 3 · IEEE 1815',
    crumb: 'ICS / IEC 61850 FAMILY / DNP3',
    tagline: '北美电力与公用事业的主流 SCADA 协议。可靠、带时间戳，专为恶劣信道设计。',
    facts: [['协议族', 'ICS / 电力'], ['OSI 层次', '第 7 层'], ['标准', 'IEEE 1815'], ['承载', 'TCP/UDP 20000 · 串口'], ['特点', '可靠事件上报'], ['应用', '电力/水利 SCADA']],
    overview: {
      paras: [
        'DNP3 是北美电力、水利、油气等公用事业广泛使用的 SCADA 通信协议。它采用分层设计：数据链路层负责帧传输，传输层负责分片重组，应用层承载带时间戳的数据对象。',
        'DNP3 的强项是事件上报：厂站设备可以缓存带时标的事件（变化遥信、遥测越限），在主站轮询时批量上报，并支持断点续传——即使通信中断，恢复后也能补齐丢失的事件。'
      ],
      callout: { title: 'DNP3 的三层结构', text: '链路层用 FT3 帧格式（含 CRC 校验）、传输层把大数据分成 16 字节块（TH）并编号、应用层用对象（Object）+ 变体（Variation）组织数据。这种分层让它能在串口、TCP、UDP 等多种载体上运行。' }
    },
    format: {
      title: 'DNP3 FT3 数据链路帧', en: 'DNP3 FT3 Frame',
      intro: ['DNP3 链路帧以 0x0564 起始，含长度、控制、源/目的地址、数据与 CRC 校验。'],
      diagramTitle: 'DNP3 FT3 FRAME',
      diagramSub: '0x0564 前导 · 16 位 CRC',
      maxBits: 32,
      rows: [
        R([['preamble', '前导字节', '2 B', 6, 0], ['len', '长度', '1 B', 3, 1], ['ctrl', '控制', '1 B', 3, 2]]),
        R([['dest', '目的地址', '2 B', 5, 3], ['src', '源地址', '2 B', 5, 3], ['data', '数据', '变长', 10, 4]]),
        R([['crc', 'CRC', '2 B', 16, 5]])
      ],
      legend: L([[0, '前导同步'], [1, '帧长度'], [2, '链路控制'], [3, '地址'], [4, '链路数据'], [5, 'CRC 校验']])
    },
    fields: [
      F(['preamble', 'Preamble', '前导字节', '2 B', '链路层', 0, '固定 0x0564，标识帧开始并用于同步。', '固定 0x0564', '帧同步标志']),
      F(['len', 'Length', '长度', '1 B', '链路层', 1, '链路数据部分的长度。', '数据长度', '不含头尾']),
      F(['ctrl', 'Control', '控制', '1 B', '链路层', 2, '链路控制字段，含方向位、PRM（主/从）、功能码（如 3=用户数据、4=确认、9=请求状态）。', '方向 + 功能码', '主站与从站用不同功能码']),
      F(['dest', 'Destination', '目的地址', '2 B', '链路层', 3, '目的站点地址，16 位，支持 65535 个地址。', '16 位站址', '可广播']),
      F(['src', 'Source', '源地址', '2 B', '链路层', 3, '发送站点地址。', '16 位站址', '标识发送方']),
      F(['data', 'Data', '链路数据', '变长', '链路层', 4, '传输层的数据块（TH）与用户数据。', '传输层分片', '最多 16 字节一块']),
      F(['crc', 'CRC', '循环冗余校验', '2 B', '链路层', 5, '16 位 CRC 校验整个帧，检测传输错误。', '16 位 CRC', '恶劣信道可靠传输'])
    ],
    sections: [
      S('objects', '03', '对象与变体', 'Objects & Variations', ['DNP3 应用层用对象号（Object Group）标识数据类型，变体号（Variation）指定数据格式。如对象 1 是单点状态，变体 2 是带时标；对象 30 是模拟量，变体 3 是 32 位浮点带时标。主站通过对象/变体精确请求所需数据。'], { table: T(['对象', '含义', '常见变体'], [['1', '单点状态', '0=不带时标 · 2=带时标'], ['30', '模拟量输入', '1=16位 · 3=32位浮点'], ['10', '二进制命令', '1=脉冲 · 2=锁存'], ['50', '时间', '1=时间同步']]) }),
      S('event', '04', '事件缓冲与断点续传', 'Event Buffer', ['DNP3 从站维护事件缓冲区：当遥信变位或遥测越限时，记录带时标的事件。主站用"读取事件"请求获取，从站按序号逐批上报。通信中断期间的事件保留在缓冲区，恢复后继续上报，不丢失。'], { callout: { title: '变化上报而非全量轮询', text: '传统轮询周期性读取全部数据，浪费带宽且难以及时发现瞬时事件。DNP3 的类数据（Class 0/1/2/3）机制让主站只取变化部分，事件驱动大幅提高效率。' } }),
      S('security', '05', '安全增强 (SA)', 'Secure Authentication', ['原生 DNP3 无加密与强认证。IEEE 1815 定义了 DNP3 SA（安全认证），用 HMAC-SHA256 对报文签名，提供认证与完整性。现代部署也常用 TLS 隧道（DNP3 over TLS）保护传输。'], { table: T(['版本', '安全能力'], [['原生 DNP3', '无认证无加密'], ['DNP3 SA', 'HMAC 认证 + 完整性'], ['DNP3 over TLS', '加密通道 + 证书认证']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['DNP3 可跑在串口、TCP 或 UDP 上。'], { stack: [{ label: 'L7 · DNP3', names: '应用层对象 ← 当前协议' }, { label: 'L4 → L2', names: 'TCP 20000 / UDP / 串口 FT3' }, { label: '链路', names: 'FT3 帧 · CRC 校验' }] })
    ],
    relatedNum: '07',
    related: REL([['IEC 61850', 'IEC 61850 · 变电站通信', 0], ['IEC 104', 'IEC 104 · 另一远动协议', 1], ['Modbus TCP', 'Modbus · 工业通信', 2], ['TCP', 'TCP · 承载协议', 3]]),
    reference: 'IEEE 1815 · DNP3 User Group'
  },
  {
    file: 's7comm.html', abbr: 'S7comm', titleCn: '西门子 S7 通信协议',
    eyebrow: 'Siemens S7 Communication Protocol',
    crumb: 'ICS / FIELDBUS FAMILY / S7COMM',
    tagline: '走进西门子 PLC 的钥匙。读写数据块、上传程序、监控运行状态都靠它。',
    facts: [['协议族', 'ICS / 工业'], ['OSI 层次', '第 7 层'], ['厂商', 'Siemens'], ['承载', 'TCP 102 (ISO-on-TCP)'], ['基础', 'TPKT + COTP'], ['用途', 'PLC 数据访问']],
    overview: {
      paras: [
        'S7comm 是西门子 SIMATIC S7 系列 PLC 的专有通信协议，用于上位机（SCADA、工程软件 TIA Portal）与 PLC 之间交换数据：读写过程映像区（I/Q）、数据块（DB）、标记位（M），以及上传下载程序、读取诊断信息。',
        '它采用多层封装：最外层是 TPKT（RFC 1006），里面是 ISO-COTP（面向连接的传输协议），再里面才是 S7 报文头与参数/数据区。这种"三段式"结构让它在工业以太网里独树一帜。'
      ],
      callout: { title: 'S7comm 与 S7comm-Plus', text: '传统 S7comm 用明文功能码（0x04 读、0x05 写）。新版固件引入 S7comm-Plus，增加了认证与更复杂的作业结构，TIA Portal 与 PLC 之间的通信多用后者。' }
    },
    format: {
      title: 'S7comm 封装结构', en: 'S7comm Encapsulation',
      intro: ['一个 S7comm 请求从外到内是 TPKT 头、COTP 头、S7 头，然后是参数与数据。'],
      diagramTitle: 'S7COMM · TPKT + COTP + S7',
      diagramSub: 'TCP 102 · ISO-on-TCP',
      maxBits: 32,
      rows: [
        R([['tpkt', 'TPKT Header', '4 B', 8, 0], ['cotp', 'COTP Header', '3 B', 7, 1], ['s7head', 'S7 Header', '10 B', 12, 2]]),
        R([['param', 'Parameter', '变长', 12, 3], ['data', 'Data', '变长', 10, 4]])
      ],
      legend: L([[0, 'TPKT 封装'], [1, 'ISO-COTP'], [2, 'S7 协议头'], [3, '功能参数'], [4, '读写数据']])
    },
    fields: [
      F(['tpkt', 'TPKT Header', 'TPKT 头', '4 B', '封装层', 0, '版本(0x03)、保留(0x00)、总长度(2 B)。TPKT 是 RFC 1006 定义的等时传输封装，让 ISO 协议能跑在 TCP 上。', '版本 3 + 长度', 'ISO-on-TCP 的外壳']),
      F(['cotp', 'COTP Header', 'COTP 头', '3 B', '封装层', 1, '长度(1 B)、PDU 类型(0xF0=数据)、TPDU 编号。COTP 提供面向连接的传输语义。', 'PDU 类型 0xF0', '连接导向传输']),
      F(['s7head', 'S7 Header', 'S7 头', '10 B', 'S7 层', 2, '协议 ID(0x32)、报文类型(0x01 请求/0x03 响应)、冗余识别、协议数据单元引用、参数长度、数据长度、错误类与错误码。', '协议 ID 0x32', '报文类型与错误指示']),
      F(['param', 'Parameter', '参数区', '变长', 'S7 层', 3, '功能码决定操作：0x04=读变量、0x05=写变量、0x06=下载块、0x1A=上传块、0x1C=启动/停止 CPU。参数区含功能码与变量规格。', '0x04 读 · 0x05 写 · 0x1C 控制', '功能码决定操作类型']),
      F(['data', 'Data', '数据区', '变长', '载荷', 4, '读写操作的实际数据：读请求只有返回码，读响应携带变量值；写请求携带要写入的数据。', '返回码 + 变量值', '实际传输的数据'])
    ],
    sections: [
      S('func', '03', '核心功能码', 'Function Codes', ['S7comm 用功能码区分操作：读变量（0x04）、写变量（0x05）、读/写块（0x1A/0x1C 等）。变量地址用面积码（I=输入、Q=输出、M=位存储、DB=数据块）+ 字节/位偏移表示。'], { table: T(['功能码', '操作'], [['0x04', '读变量（Read Var）'], ['0x05', '写变量（Write Var）'], ['0x06', '下载块到 PLC'], ['0x1A', '从 PLC 上传块'], ['0x1C', 'CPU 启动/停止'], ['0x07', '读 SZL 诊断信息']]) }),
      S('addr', '04', '寻址模型', 'Addressing', ['S7 的地址空间由区域（Area）和偏移构成：I（输入映像）、Q（输出映像）、M（位存储区）、DB（数据块，带块号）、T（定时器）、C（计数器）。读写可指定字节数（位/字节/字/双字）与位偏移。'], { callout: { title: 'DB 块是数据核心', text: '数据块（DB）是 PLC 中存放工艺参数与运行状态的主要区域。上位机读写 DB 中的偏移量（如 DB1.DBW10）来监控和控制生产过程，这是 S7comm 最常见的用途。' } }),
      S('security', '05', '安全现状', 'Security', ['传统 S7comm 无认证、无加密，任何能连到 TCP 102 端口的人都能读写 PLC——这是工控安全的重大隐患。西门子新版 CPU 支持 S7comm-Plus（带认证）与 TLS，但大量存量设备仍在用明文协议。'], { table: T(['风险', '防护'], [['无认证读写', '网络分区 + 防火墙'], ['明文传输', 'VPN / 工业防火墙'], ['CPU 启停未授权', '关闭远程控制功能'], ['协议指纹暴露', '端口白名单']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['S7comm 是多层封装的典型。'], { stack: [{ label: 'L7 · S7comm', names: '功能参数 + 数据 ← 当前协议' }, { label: '封装', names: 'TPKT · COTP · S7 Header' }, { label: 'L4 · 传输', names: 'TCP · 端口 102' }] })
    ],
    relatedNum: '07',
    related: REL([['Fieldbus', 'Fieldbus · 现场总线族', 0], ['PROFINET', 'PROFINET · 工业以太网', 1], ['Modbus TCP', 'Modbus · 另一工业协议', 2], ['TCP', 'TCP · 承载协议', 3]]),
    reference: 'Siemens S7 Protocol · RFC 1006'
  },
  {
    file: 'fins.html', abbr: 'FINS', titleCn: 'FINS 工厂网络服务协议',
    eyebrow: 'Factory Interface Network Service · OMRON',
    crumb: 'ICS / FIELDBUS FAMILY / FINS',
    tagline: '欧姆龙 PLC 的网络通信协议。读写内存、监控节点，串起工厂设备。',
    facts: [['协议族', 'ICS / 工业'], ['OSI 层次', '第 7 层'], ['厂商', 'OMRON'], ['承载', 'UDP 9600 / TCP 9600'], ['网络', 'FINS 网络 · 以太网'], ['用途', 'PLC 内存读写']],
    overview: {
      paras: [
        'FINS（Factory Interface Network Service）是欧姆龙为其 PLC 与上位机设计的通信协议。它支持读写 PLC 的内存区（DM、CIO、HR、WR 等）、控制运行状态、读取节点状态，是欧姆龙工业自动化生态的通信基础。',
        'FINS 报文由 FINS 头（含源/目的节点地址、指令、响应码）与命令体组成。它既能跑在欧姆龙专有的 FINS 网络上，也能封装在 UDP/TCP 里跑在以太网上（FINS over Ethernet）。'
      ],
      callout: { title: '节点地址需要路由', text: 'FINS 用网络号、节点号、单元号三级地址定位目标。跨以太网与 FINS 网络时，需配置网关（如以太网单元）做地址转换，源/目的地址在 FINS 头中逐跳传递。' }
    },
    format: {
      title: 'FINS 报文格式', en: 'FINS Message Format',
      intro: ['FINS 报文由 12 字节头部与命令/响应体组成，头部含地址、控制与服务信息。'],
      diagramTitle: 'FINS MESSAGE',
      diagramSub: 'UDP/TCP 9600 · FINS 头 12 B',
      maxBits: 32,
      rows: [
        R([['srcaddr', '源地址', '2 B', 6, 0], ['dstaddr', '目的地址', '2 B', 6, 0], ['srcunit', '源单元', '1 B', 3, 1]]),
        R([['dstunit', '目的单元', '1 B', 3, 1], ['sid', '服务 ID', '1 B', 3, 2], ['rc', '响应码', '2 B', 5, 3]]),
        R([['cmd', '命令码', '2 B', 6, 4], ['body', '命令体', '变长', 12, 5]])
      ],
      legend: L([[0, '节点地址'], [1, '单元号'], [2, '服务标识'], [3, '响应状态'], [4, '命令码'], [5, '命令数据']])
    },
    fields: [
      F(['srcaddr', 'Source Addr', '源地址', '2 B', 'FINS 头', 0, '源节点地址（网络号 + 节点号），标识请求来源。', '标识发送节点', '用于响应回送']),
      F(['dstaddr', 'Dest Addr', '目的地址', '2 B', 'FINS 头', 0, '目的节点地址，标识目标 PLC。', '标识目标节点', '跨网需网关路由']),
      F(['srcunit', 'Source Unit', '源单元号', '1 B', 'FINS 头', 1, '源单元编号，区分同一节点上的多个 CPU 或通信单元。', '单元标识', '多 CPU 场景']),
      F(['dstunit', 'Dest Unit', '目的单元号', '1 B', 'FINS 头', 1, '目的单元编号。', '目标单元', '通常为 CPU 单元']),
      F(['sid', 'Service ID', '服务 ID', '1 B', 'FINS 头', 2, '服务标识符，用于匹配请求与响应（并发时区分）。', '请求响应配对', '类似事务 ID']),
      F(['rc', 'Response Code', '响应码', '2 B', 'FINS 头', 3, '响应状态：0x0000 表示成功，其他值表示错误类型（如 0x0401=非法地址）。请求报文中为 0。', '0 = 成功', '错误诊断依据']),
      F(['cmd', 'Command Code', '命令码', '2 B', '命令体', 4, '主命令与子命令组合：0x0101=读内存区、0x0102=写内存区、0x0401=读 CPU 状态、0x2801=改变运行模式。', '0x0101 读 · 0x0102 写', '决定操作类型']),
      F(['body', 'Command Body', '命令体', '变长', '命令体', 5, '命令的具体参数：内存区代码、起始地址、数量与读写数据。', '地址 + 数据', '实际数据载荷'])
    ],
    sections: [
      S('memory', '03', '内存区寻址', 'Memory Areas', ['FINS 用区域代码标识 PLC 内不同的内存区：CIO（00）、WR（37）、HR（82）、AR（80）、DM（82/用 D 区）、EM 等。命令体指定区域代码、起始字地址与读取字数。'], { table: T(['区域', '代码', '用途'], [['CIO', '00', '输入输出映像'], ['WR', '37', '内部辅助继电器'], ['HR', '82', '保持继电器'], ['DM', '82 (D)', '数据存储器'], ['AR', '80', '特殊辅助继电器']]) }),
      S('transport', '04', '承载方式', 'FINS over Ethernet', ['FINS 可跑在多种载体上：欧姆龙专有 FINS 网络、以太网（UDP/TCP 9600）、串行链路。以太网上用 UDP 时效率高但无确认，用 TCP 时可靠但要处理粘包。'], { callout: { title: 'UDP 模式需自己做超时重传', text: 'FINS over UDP 依靠服务 ID（SID）匹配请求与响应。若超时未收到响应，上位机需自行重发。TCP 模式则由传输层保证可靠，更适合大数据量场景。' } }),
      S('compare', '05', '与 S7comm 对比', 'FINS vs S7comm', ['FINS 与 S7comm 是两大 PLC 厂商各自的专有协议：欧姆龙用 FINS，西门子用 S7comm。功能类似（内存读写、状态监控），但报文格式、端口与寻址模型完全不同。'], { table: T(['方面', 'FINS', 'S7comm'], [['厂商', 'OMRON', 'Siemens'], ['端口', 'UDP/TCP 9600', 'TCP 102'], ['封装', 'FINS 头直接封装', 'TPKT + COTP'], ['寻址', '区域码 + 字地址', '区域 + 字节/位']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['FINS 可封装在 UDP 或 TCP 中。'], { stack: [{ label: 'L7 · FINS', names: 'FINS 头 + 命令 ← 当前协议' }, { label: 'L4 · 传输', names: 'UDP / TCP · 端口 9600' }, { label: 'L3 · 网络', names: 'IPv4 · 工厂以太网' }] })
    ],
    relatedNum: '07',
    related: REL([['Fieldbus', 'Fieldbus · 现场总线族', 0], ['S7comm', 'S7comm · 西门子同类协议', 1], ['EtherCAT', 'EtherCAT · 工业以太网', 2], ['UDP', 'UDP · 承载协议', 3]]),
    reference: 'OMRON FINS Protocol · Network Manual'
  },
  {
    file: 'hart.html', abbr: 'HART', titleCn: '可寻址远程传感器高速通道',
    eyebrow: 'Highway Addressable Remote Transducer · HART Foundation',
    crumb: 'ICS / FIELDBUS FAMILY / HART',
    tagline: '在 4–20mA 模拟信号上叠加数字通信，让老仪表也能"说话"。',
    facts: [['协议族', 'ICS / 仪表'], ['OSI 层次', '第 1–7 层'], ['标准', 'HART 7 / IEC 61158'], ['承载', '4–20mA + FSK'], ['调制', 'Bell 202 · 1200/2200 Hz'], ['应用', '过程自动化仪表']],
    overview: {
      paras: [
        'HART 是一种混合通信协议：它在传统 4–20mA 模拟电流环上叠加小幅度的 FSK 数字信号（Bell 202，1200Hz 代表 1、2200Hz 代表 0），实现数字通信而不干扰模拟读数。这让大量存量 4–20mA 仪表无需换线就能升级为智能设备。',
        'HART 支持点对点（模拟 + 数字同时传）和多点（多台设备挂在同一对线上，纯数字）两种模式。主设备（控制系统或手操器）轮询从设备（变送器、执行器），读取测量值、设备参数、诊断信息。'
      ],
      callout: { title: '数字信号平均值为零', text: 'FSK 信号是叠加在直流电流上的交流分量，其平均值为零，因此不影响 4–20mA 的模拟测量。这正是 HART 能与既有模拟系统共存的关键——老系统读模拟量，新系统读数字量。' }
    },
    format: {
      title: 'HART 帧格式', en: 'HART Frame Format',
      intro: ['HART 帧由前导码、启动字符、地址、命令、字节数、数据与校验和组成。'],
      diagramTitle: 'HART FRAME',
      diagramSub: 'Bell 202 FSK · 1200/2200 Hz',
      maxBits: 32,
      rows: [
        R([['preamble', '前导码', '变长', 8, 0], ['start', '启动字符', '1 B', 4, 1], ['addr', '地址', '1–5 B', 6, 2]]),
        R([['cmd', '命令', '1 B', 4, 3], ['count', '字节数', '1 B', 4, 4], ['data', '数据', '变长', 10, 5]]),
        R([['checksum', '校验和', '1 B', 16, 6]])
      ],
      legend: L([[0, '前导同步'], [1, '帧起始'], [2, '设备地址'], [3, '命令码'], [4, '数据长度'], [5, '数据'], [6, '纵向校验']])
    },
    fields: [
      F(['preamble', 'Preamble', '前导码', '变长', '帧头', 0, '若干 0xFF 字节，用于接收方时钟同步。典型为 5 字节。', '通常 5 个 0xFF', '时钟同步']),
      F(['start', 'Start Char', '启动字符', '1 B', '帧头', 1, '0x02（短帧/突发）或 0x80/0x82（长帧），标识帧格式与地址长度。', '0x02 / 0x80', '区分长短帧']),
      F(['addr', 'Address', '地址', '1–5 B', '帧头', 2, '短帧 1 字节（含轮询地址 0），长帧 5 字节（含制造商 ID、设备类型、设备号）。', '短 1 B · 长 5 B', '唯一标识现场设备']),
      F(['cmd', 'Command', '命令', '1 B', '命令', 3, '命令号：0=读主变量(PV)、1=读 PV 单位、3=读动态变量、6=写轮询地址、9=读设备身份。通用命令所有设备都支持。', '0=读 PV · 3=读动态变量', '通用/常规/设备专用命令']),
      F(['count', 'Byte Count', '字节数', '1 B', '命令', 4, '数据字段的字节数，接收方据此读取。', '数据长度', '有符号整数']),
      F(['data', 'Data', '数据', '变长', '载荷', 5, '命令的响应或请求数据：测量值、单位、设备状态、参数等。', '测量值 + 状态', '命令相关']),
      F(['checksum', 'Checksum', '校验和', '1 B', '帧尾', 6, '纵向奇偶校验（所有字节异或），检测帧传输错误。', '异或校验', '简单但有效'])
    ],
    sections: [
      S('fsk', '03', 'FSK 叠加原理', 'FSK Overlay', ['HART 用 Bell 202 调制：1200Hz 表示逻辑 1，2200Hz 表示逻辑 0，幅度约 0.5mA。由于正弦波正负半周抵消，平均值近似为零，不干扰 4–20mA 的直流测量。'], { table: T(['信号', '频率', '含义'], [['逻辑 1', '1200 Hz', 'Mark'], ['逻辑 0', '2200 Hz', 'Space'], ['模拟量', 'DC 4–20 mA', '主测量值'], ['数字叠加', '±0.5 mA 交流', '平均值≈0']]) }),
      S('modes', '04', '两种工作模式', 'Operating Modes', ['点对点模式下，一台设备占用一个回路，4–20mA 传主变量，HART 数字信号传其他参数（如温度、诊断）。多点模式下，多台设备并联在同一回路上，全部用数字通信，回路电流固定 4mA。'], { callout: { title: '多点模式牺牲模拟量', text: '多点模式可挂 15 台（或更多）设备，但回路电流被固定在 4mA 不再代表测量值——所有数据都通过 HART 数字报文传输。这是总线化与模拟兼容的取舍。' } }),
      S('cmd', '05', '命令体系', 'Command Set', ['HART 命令分三类：通用命令（0–30，所有设备支持）、常规命令（31–127，多设备支持）、设备专用命令（128–255，厂商自定义）。主设备按需轮询，实现读测量值、改量程、读诊断等功能。'], { table: T(['类别', '命令号', '特点'], [['通用命令', '0–30', '所有设备支持'], ['常规命令', '31–127', '多数设备支持'], ['设备专用', '128–255', '厂商自定义']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['HART 直接跑在电流环上，也有 HART-IP 版本跑在以太网。'], { stack: [{ label: 'L7 · HART', names: '命令帧 ← 当前协议' }, { label: 'L1–L2', names: 'Bell 202 FSK · 4–20 mA 环路' }, { label: '变体', names: 'HART-IP · UDP TCP/IP' }] })
    ],
    relatedNum: '07',
    related: REL([['Fieldbus', 'Fieldbus · 现场总线族', 0], ['Foundation Fieldbus', 'FF · 全数字总线', 1], ['IEC 61850', 'IEC 61850 · 变电站自动化', 2]]),
    reference: 'HART Specification · IEC 61158'
  },
  {
    file: 'foundation-fieldbus.html', abbr: 'Foundation Fieldbus', titleCn: '基金会现场总线',
    eyebrow: 'FOUNDATION Fieldbus · IEC 61158',
    crumb: 'ICS / FIELDBUS FAMILY / FOUNDATION FIELDBUS',
    tagline: '全数字的过程自动化总线。把控制功能下放到现场设备，不怕控制室"掉线"。',
    facts: [['协议族', 'ICS / 仪表'], ['OSI 层次', '第 1/2/7 层'], ['标准', 'IEC 61158 Type 2'], ['速率', 'H1 31.25 kbps / HSE 100 Mbps'], ['特点', '功能块分散控制'], ['应用', '流程工业']],
    overview: {
      paras: [
        'FOUNDATION Fieldbus（FF）是流程工业的全数字现场总线。它用一根双绞线连接多台智能仪表（变送器、阀门定位器），不仅能传测量值，还能在设备间分散执行控制策略——控制回路可在现场设备内闭环运行，不依赖上位机。',
        'FF 分两级：H1（31.25 kbps，距离 1900m，可总线供电）连接现场设备；HSE（High Speed Ethernet，100 Mbps）作为骨干网连接控制器与 H1 网段。两者通过网关互联，共享统一的功能块模型。'
      ],
      callout: { title: '功能块让控制下沉', text: 'FF 定义标准功能块：AI（模拟输入）、PID（控制算法）、AO（模拟输出）等。把 PID 块放进变送器或阀门定位器，控制回路就能在现场闭环运行——即使与上位机通信中断，控制也不中断。' }
    },
    format: {
      title: 'FF H1 帧格式', en: 'FOUNDATION Fieldbus H1 Frame',
      intro: ['FF H1 帧由前导码、帧定界符、目的/源地址、控制、数据（LPDU）与 FCS 组成。'],
      diagramTitle: 'FF H1 FRAME',
      diagramSub: '31.25 kbps · IEC 61158 Type 2',
      maxBits: 32,
      rows: [
        R([['preamble', '前导码', '变长', 8, 0], ['delim', '定界符', '1 B', 4, 1], ['dest', '目的地址', '1–4 B', 6, 2]]),
        R([['src', '源地址', '1–4 B', 6, 2], ['ctrl', '控制', '1 B', 3, 3], ['lpdu', 'LPDU 数据', '变长', 9, 4]]),
        R([['fcs', 'FCS', '2 B', 16, 5]])
      ],
      legend: L([[0, '前导同步'], [1, '帧定界'], [2, '链路地址'], [3, '链路控制'], [4, '链路数据'], [5, '帧校验']])
    },
    fields: [
      F(['preamble', 'Preamble', '前导码', '变长', '链路层', 0, '特殊码型用于时钟同步与帧定界，接收方据此锁定比特流。', '时钟同步', '物理层前导']),
      F(['delim', 'Delimiter', '帧定界符', '1 B', '链路层', 1, '标识帧开始，包含特殊编码区别于前导码。', '帧开始标志', '与前导码区分']),
      F(['dest', 'Destination', '目的地址', '1–4 B', '链路层', 2, '目的站点地址，可是单播、组播或广播。', '单播/组播/广播', '支持灵活寻址']),
      F(['src', 'Source', '源地址', '1–4 B', '链路层', 2, '发送站点地址。', '标识发送方', '链路层唯一']),
      F(['ctrl', 'Control', '控制', '1 B', '链路层', 3, '链路控制字段，含帧类型（令牌、数据、确认）与服务质量指示。', '帧类型 + QoS', '令牌传递机制']),
      F(['lpdu', 'LPDU', '链路协议数据单元', '变长', '载荷', 4, '上层报文：包含 FMS（报文规范）与功能块应用数据。', 'FMS + 功能块数据', '承载控制与测量']),
      F(['fcs', 'FCS', '帧校验序列', '2 B', '链路层', 5, '16 位 CRC 校验帧完整性。', '16 位 CRC', '检测传输错误'])
    ],
    sections: [
      S('fb', '03', '功能块模型', 'Function Blocks', ['FF 的核心是功能块：AI（模拟输入）采集传感器数据、PID 执行控制算法、AO（模拟输出）驱动执行器。功能块通过"连线"（功能块连接）交换数据，可在不同设备间分布，构成完整的控制策略。'], { table: T(['功能块', '作用'], [['AI', '模拟输入 · 采集测量值'], ['PID', '比例积分微分控制'], ['AO', '模拟输出 · 驱动阀门'], ['DI/DO', '数字输入/输出'], ['CALC', '自定义计算']]) }),
      S('schedule', '04', '调度与令牌', 'Scheduling & Token', ['H1 网段用令牌传递+调度通信：链路活动调度器（LAS）按预定义的时间表周期性地"拉"各设备的功能块数据（如每 100ms 采一次 AI），保证控制的确定性。令牌则让设备有机会发送非周期数据（报警、事件）。'], { callout: { title: 'LAS 是网段的大脑', text: '每个 H1 网段有一个链路活动调度器（LAS），负责发布令牌、执行调度表、维护设备列表。冗余 LAS 可在主 LAS 故障时接管，保证网段持续运行。' } }),
      S('h1hse', '05', 'H1 与 HSE', 'H1 & HSE', ['H1 用 31.25 kbps、可总线供电、适合连接现场仪表；HSE 用 100 Mbps 以太网，连接控制器与 H1 网关。两者用相同的用户层协议，功能块可跨网段通信。'], { table: T(['特性', 'H1', 'HSE'], [['速率', '31.25 kbps', '100 Mbps'], ['供电', '可总线供电', '独立供电'], ['介质', '双绞线', '以太网'], ['距离', '≤1900 m', '标准以太网']]) }),
      S('stack', '06', '协议栈中的位置', 'Encapsulation', ['FF 是完整协议栈，跨物理层到应用层。'], { stack: [{ label: 'L7 · 用户层', names: '功能块 · FMS ← 当前协议' }, { label: 'L2 · 链路', names: 'LLC · LAS 调度' }, { label: 'L1 · 物理', names: 'H1 31.25 kbps · HSE 100M' }] })
    ],
    relatedNum: '07',
    related: REL([['Fieldbus', 'Fieldbus · 现场总线族', 0], ['HART', 'HART · 混合信号总线', 1], ['PROFINET', 'PROFINET · 工业以太网', 2], ['EtherCAT', 'EtherCAT · 实时以太网', 3]]),
    reference: 'FOUNDATION Fieldbus · IEC 61158-2'
  }
];

PAGES.forEach(p => {
  const out = { file: p.file, abbr: p.abbr, titleCn: p.titleCn, eyebrow: p.eyebrow, crumb: p.crumb, tagline: p.tagline, facts: p.facts, overview: p.overview, format: p.format, fields: p.fields, sections: p.sections, relatedNum: p.relatedNum, related: p.related, reference: p.reference };
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '-', p.fields.length, '字段');
});
