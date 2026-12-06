/* 不合理别名拆分 · 批 3：数据 / 工业 / 主机 / IoT
 * JSON / OPC DA / PROFIBUS / IMS / MQTT-SN / oneM2M / RPL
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
    file: 'json.html', abbr: 'JSON', titleCn: '对象简谱',
    eyebrow: 'JavaScript Object Notation · RFC 8259',
    crumb: 'IoT / LAYER 6 / JSON',
    tagline: '人类可读、机器可解析的轻量数据交换格式，是 Web API 与配置文件的事实标准。',
    facts: [['协议族', 'IoT / 数据表示'], ['OSI 层次', '第 6 层（表示）'], ['标准', 'RFC 8259'], ['数据类型', '对象 / 数组 / 字符串 / 数字 / 布尔 / null'], ['编码', 'UTF-8'], ['特点', '文本、自描述、语言无关']],
    overview: {
      paras: [
        'JSON 是一种轻量级的数据交换格式，源自 JavaScript 对象字面量，但已成为与语言无关的独立标准（RFC 8259）。它用键值对对象与有序数组表达结构化数据，语法简洁、可读性好。',
        'JSON 只有六种基本类型：对象、数组、字符串、数字、布尔值与 null。它比 XML 更紧凑、解析更快，因此成为 Web API、配置文件与消息 payload 的主流选择。'
      ],
      callout: { title: '为什么从 CBOR 页拆出', text: 'CBOR 是紧凑的二进制序列化格式，JSON 是文本数据格式，二者编码方式、语法规则、适用场景完全不同——只是目标相近（都是数据交换）。文本与二进制是两条路线，JSON 不应作为 CBOR 的别名。' }
    },
    format: {
      title: 'JSON 值类型结构', en: 'JSON Value Types',
      intro: '一个 JSON 文档就是一个值，值可以是对象、数组或六种基本类型之一；对象与数组可嵌套。',
      diagramTitle: 'JSON VALUE · OBJECT / ARRAY / STRING / NUMBER / BOOL / NULL',
      diagramSub: '对象 · 数组 · 字符串 · 数字 · 布尔 · 空值',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '结构类型'], [1, '标量类型'], [2, '键'], [3, '值'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['object', 'Object {}', '结构', 10, 0], ['array', 'Array []', '结构', 10, 0], ['string', 'String ""', '标量', 12, 1]]),
        R([['number', 'Number', '标量', 8, 1], ['bool', 'true/false', '标量', 8, 1], ['null', 'null', '标量', 8, 1], ['key', 'Key', '文本', 8, 2]])
      ]
    },
    fields: [
      F(['object', 'Object', '对象', '结构', '容器', 0, '无序的键值对集合，用花括号 {} 包裹；键为字符串，值可为任意 JSON 类型。', '{"k": v}', '键值对容器']),
      F(['array', 'Array', '数组', '结构', '容器', 0, '有序的值序列，用方括号 [] 包裹，元素可为任意类型。', '[v1, v2]', '有序序列']),
      F(['string', 'String', '字符串', '标量', '值类型', 1, '双引号包裹的 Unicode 字符序列，支持转义（\\n、\\uXXXX 等）。', '"text"', '文本值']),
      F(['number', 'Number', '数字', '标量', '值类型', 1, '十进制数字，可含小数与指数，遵循 IEEE 754 双精度范围。', '12.5e3', '数值']),
      F(['bool', 'Boolean', '布尔值', '标量', '值类型', 1, '只有 true 与 false 两个值。', 'true / false', '真假']),
      F(['null', 'Null', '空值', '标量', '值类型', 1, '表示空或无值，与 undefined 不同，是合法的值类型。', 'null', '空值']),
      F(['key', 'Key', '键', '文本', '容器', 2, '对象的键必须是字符串，用双引号包裹。', '"key"', '必须为字符串'])
    ],
    sections: [
      { id: 'types', num: '03', title: '数据类型', en: 'Data Types', intro: 'JSON 的类型系统刻意保持最小，便于跨语言映射。', table: T(['类型', '表示', '说明'], [['对象', '{...}', '键值对集合'], ['数组', '[...]', '有序值列表'], ['字符串', '"..."', 'Unicode 文本'], ['数字', '12 / 1.2e3', '双精度数值'], ['布尔', 'true / false', '逻辑值'], ['null', 'null', '空值']]) },
      { id: 'compare', num: '04', title: '与 XML / CBOR 对比', en: 'vs XML & CBOR', intro: 'JSON 在可读性与紧凑性之间取得平衡。', callout: { title: '文本 vs 二进制', text: 'JSON 是人类可读的文本，调试方便、生态最广，但体积与解析开销大于二进制格式。CBOR/MessagePack 用二进制编码更紧凑，适合带宽与算力受限的 IoT 场景。两者是按需求取舍的两条路线，不是版本关系。' }, table: T(['维度', 'JSON', 'XML', 'CBOR'], [['形式', '文本', '文本', '二进制'], ['可读性', '好', '一般', '差'], ['体积', '中等', '大', '小'], ['类型', '6 种', '需 Schema', '丰富']]) },
      { id: 'use', num: '05', title: '典型应用', en: 'Use Cases', intro: 'JSON 几乎无处不在。', table: T(['场景', '用法'], [['Web API', 'REST 请求/响应 payload'], ['配置', 'package.json、tsconfig.json'], ['NoSQL', 'MongoDB BSON 文档'], ['JWT', 'Claims 用 JSON 编码'], ['IoT', '设备遥测（轻量场景）']]) }
    ],
    relatedNum: '06',
    related: REL([['CBOR', 'CBOR · 二进制编码路线', 0], ['HTTP', 'HTTP · JSON 主要承载', 1], ['MessagePack', 'MessagePack · 同类二进制格式', 2], ['ASN.1', 'ASN.1 · 另一种数据描述体系', 3]]),
    reference: 'RFC 8259 · ECMA-404'
  },

  {
    file: 'opc-da.html', abbr: 'OPC DA', titleCn: 'OPC 数据访问',
    eyebrow: 'OPC Data Access · OPC Foundation',
    crumb: 'ICS / LAYER 7 / OPC DA',
    tagline: '基于 Windows COM/DCOM 的经典工业数据访问规范，让上位机统一读取 PLC 与仪表的过程数据。',
    facts: [['协议族', '工业控制 / OPC'], ['OSI 层次', '第 7 层'], ['标准', 'OPC DA 3.0'], ['底层', 'COM / DCOM（RPC）'], ['数据模型', 'Server → Group → Item'], ['平台', 'Windows']],
    overview: {
      paras: [
        'OPC DA（Data Access）是 OPC 基金会早期制定的工业数据访问规范，用统一的 COM 接口屏蔽不同厂商 PLC、DCS 与仪表的差异，让 SCADA/HMI 软件以一致方式读取实时过程数据。',
        '它把数据组织成三级对象：OPCServer 代表设备连接，OPCGroup 组织一批相关点位并设置采集周期，OPCItem 对应一个具体的过程变量（如温度、压力）。客户端通过同步或异步读写接口访问这些点位。'
      ],
      callout: { title: '为什么从 OPC UA 页拆出', text: 'OPC DA 基于微软 COM/DCOM，只能在 Windows 上、依赖 DCOM 配置，是上一代技术；OPC UA 是跨平台、面向服务、自带安全模型的新架构。两者是两代不同协议，不是版本关系。' }
    },
    format: {
      title: 'OPC DA 对象模型与数据项', en: 'OPC DA Object Model',
      intro: 'OPC DA 用 Server / Group / Item 三级对象组织数据，每个 Item 带有值、质量与时间戳。',
      diagramTitle: 'OPC DA ITEM · VALUE / QUALITY / TIMESTAMP / ITEMID',
      diagramSub: '值 · 质量戳 · 时间戳 · 点位标识',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '点位标识'], [1, '值'], [2, '质量'], [3, '时间戳'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['itemid', 'ItemID', '字符串', 12, 0], ['value', 'Value', 'VARIANT', 10, 1], ['quality', 'Quality', '16 bit', 10, 2]]),
        R([['timestamp', 'Timestamp', 'FILETIME', 16, 3], ['access', 'Access Rights', '枚举', 16, 1]])
      ]
    },
    fields: [
      F(['itemid', 'ItemID', '点位标识', '字符串', '对象模型', 0, '点位ID，标识一个具体过程变量，语法由服务器定义（如 Channel1.Device1.Tag1）。', '服务器定义的路径', '唯一点位']),
      F(['value', 'Value', '值', 'VARIANT', '数据', 1, '点位的当前值，用 COM VARIANT 类型表示，可为数值、字符串、布尔等。', 'VARIANT', '实际数据']),
      F(['quality', 'Quality', '质量戳', '16 bit', '数据', 2, '值的质量状态：GOOD / BAD / UNCERTAIN 及子状态，告诉客户端这个值和时间戳质量如何。', 'GOOD / BAD', '数据可信度']),
      F(['timestamp', 'Timestamp', '时间戳', 'FILETIME', '数据', 3, '值的采集时间（FILETIME），用于历史数据与趋势分析。', 'FILETIME', '采集时刻']),
      F(['access', 'Access Rights', '访问权限', '枚举', '对象模型', 1, '点位访问权限：读 / 写 / 读写。', '读 / 写 / 读写', '操作权限'])
    ],
    sections: [
      { id: 'model', num: '03', title: '三级对象模型', en: 'Object Model', intro: 'OPC DA 用 Server / Group / Item 组织过程数据。', table: T(['对象', '说明'], [['OPCServer', '代表一个 OPC 服务器（通常对应一台设备/系统）'], ['OPCGroup', '点位分组，设置采集周期、Deadband 与激活状态'], ['OPCItem', '具体过程变量，是读写的最小单位']]) },
      { id: 'io', num: '04', title: '读写方式', en: 'Read / Write', intro: 'OPC DA 提供同步与异步两种访问模式。', table: T(['方式', '特点', '适用'], [['同步读写', '调用阻塞直到返回', '简单、低频访问'], ['异步读写', '回调返回结果，不阻塞', '大量点位、高性能场景'], ['订阅（Advise）', '数据变化时主动回调', '实时监控']]) },
      { id: 'compare', num: '05', title: '与 OPC UA 对比', en: 'vs OPC UA', intro: 'OPC DA 是过去，OPC UA 是未来。', callout: { title: '为什么被 OPC UA 取代', text: 'OPC DA 依赖 COM/DCOM，受限于 Windows 平台，DCOM 的跨网段配置与防火墙穿透出了名地难搞，且缺少内建的安全模型。OPC UA 用面向服务的架构，跨平台、自带加密与认证、支持复杂信息模型，成为工业通信的新标准。' }, table: T(['维度', 'OPC DA', 'OPC UA'], [['底层', 'COM / DCOM', 'TCP / HTTPS / WebSocket'], ['平台', '仅 Windows', '跨平台'], ['安全', '依赖 Windows', '内建加密认证'], ['信息模型', '简单点位', '面向对象，丰富']]) }
    ],
    relatedNum: '06',
    related: REL([['OPC UA', 'OPC UA · 新一代架构', 0], ['PROFINET', 'PROFINET · 工业以太网', 1], ['EtherNet/IP', 'EtherNet/IP · 工业协议', 2], ['MSRPC', 'MSRPC · DCOM 底层', 3]]),
    reference: 'OPC Data Access 3.0 Specification · OPC Foundation'
  },

  {
    file: 'profibus.html', abbr: 'PROFIBUS', titleCn: '过程现场总线',
    eyebrow: 'PROFIBUS · IEC 61158 / DIN 19245',
    crumb: 'ICS / LAYER 2 / PROFIBUS',
    tagline: '西门子主导的经典工业现场总线，用令牌+主从混合介质访问连接控制器与分布式 IO。',
    facts: [['协议族', '工业控制 / 现场总线'], ['OSI 层次', '第 1–2 层'], ['标准', 'IEC 61158 / DIN 19245'], ['介质', 'RS-485 双绞线 / 光纤'], ['速率', '9.6 kbps – 12 Mbps'], ['类型', 'DP（分布式 IO）/ PA（过程自动化）']],
    overview: {
      paras: [
        'PROFIBUS 是德国西门子等公司推动的工业现场总线标准，广泛用于制造业自动化与过程控制。它基于 RS-485 物理层，用令牌传递与主从轮询混合的介质访问控制。',
        'PROFIBUS 分两大家族：PROFIBUS DP 面向高速分布式 IO（控制器与从站间周期性交换过程数据），PROFIBUS PA 面向过程自动化（本安型、可给现场仪表供电）。'
      ],
      callout: { title: '为什么从 PROFINET 页拆出', text: 'PROFIBUS 是基于 RS-485 的现场总线，用令牌+轮询；PROFINET 是基于工业以太网的协议，用标准以太网帧与 DCP/RT/IRT 通信。两者物理层、介质访问与帧格式完全不同，仅同属西门子工业网络家族。' }
    },
    format: {
      title: 'PROFIBUS DP 帧', en: 'PROFIBUS DP Telegram',
      intro: 'PROFIBUS 帧以起始符开始，含目的/源地址、功能码、数据长度与数据区，以 CRC 与结束符收尾。',
      diagramTitle: 'PROFIBUS FRAME · SD / DA / SA / FC / DATA / FCS',
      diagramSub: '起始符 · 目的 · 源 · 功能码 · 数据 · 校验',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '起始符'], [1, '地址'], [2, '功能码'], [3, '数据'], [4, '校验'], [5, '结束符']]),
      rows: [
        R([['sd', 'SD', '8 bit', 6, 0], ['da', 'DA', '8 bit', 6, 1], ['sa', 'SA', '8 bit', 6, 1], ['fc', 'FC', '8 bit', 6, 2], ['len', 'Length', '8 bit', 8, 3]]),
        R([['data', 'Data', '变长', 20, 3], ['fcs', 'FCS', '8 bit', 6, 4], ['ed', 'ED', '8 bit', 6, 5]])
      ]
    },
    fields: [
      F(['sd', 'SD', '起始符', '8 bit', '帧头', 0, '起始定界符，标识帧类型与格式（如 0x68 用于可变长数据帧）。', '0x68 等', '帧定界']),
      F(['da', 'DA', '目的地址', '8 bit', '帧头', 1, '目的站地址，指定接收从站；可为主站或广播地址。', '0–127', '接收方']),
      F(['sa', 'SA', '源地址', '8 bit', '帧头', 1, '源站地址，标识发送方。', '0–127', '发送方']),
      F(['fc', 'FC', '功能码', '8 bit', '帧头', 2, '功能码，区分令牌帧、主—从请求/响应、从站应答等，含FCB/FCS 位做帧计数。', '令牌 / 数据', '帧类型']),
      F(['len', 'Length', '数据长度', '8 bit', '帧头', 3, '数据区长度（字节数）。', '字节数', '长度']),
      F(['data', 'Data', '数据区', '变长', '载荷', 3, '承载过程数据或参数，最大 244 字节。', '≤244 B', '业务数据']),
      F(['fcs', 'FCS', '帧校验', '8 bit', '帧尾', 4, '帧校验序列，对本帧计算的校验和，检测传输错误。', '8 bit', '差错检测']),
      F(['ed', 'ED', '结束符', '8 bit', '帧尾', 5, '结束定界符（0x16），标识帧结束。', '0x16', '帧结束'])
    ],
    sections: [
      { id: 'access', num: '03', title: '介质访问控制', en: 'Media Access', intro: 'PROFIBUS 用令牌 + 主从混合方式共享总线。', table: T(['机制', '说明'], [['令牌传递', '主站间按逻辑环传递令牌，持令牌者可发起通信'], ['主从轮询', '持令牌主站轮询其从站，从站只在被问时回答'], ['确定性', '令牌周期固定，保证实时响应时间可预测']]) },
      { id: 'types', num: '04', title: 'DP 与 PA', en: 'DP vs PA', intro: '两种类型面向不同工业场景。', callout: { title: '同为 PROFIBUS，介质不同', text: 'DP 用 RS-485 双绞线，追求高速（可达 12 Mbps），适合车间级分布式 IO；PA 用 IEC 61158-2 本安物理层，速率固定 31.25 kbps，但可给现场仪表供电、适合防爆区域。两者通过耦合器互联。' }, table: T(['类型', '物理层', '速率', '场景'], [['DP', 'RS-485 / 光纤', '9.6k–12 Mbps', '制造业分布式 IO'], ['PA', 'IEC 61158-2', '31.25 kbps', '过程自动化、防爆区']]) },
      { id: 'compare', num: '05', title: '与 PROFINET 对比', en: 'vs PROFINET', intro: 'PROFINET 是 PROFIBUS 在以太网上的继任者。', table: T(['维度', 'PROFIBUS', 'PROFINET'], [['物理层', 'RS-485', '工业以太网'], ['速率', '≤12 Mbps', '100 Mbps+'], ['介质访问', '令牌 + 轮询', '交换式以太网'], ['实时', '令牌周期', 'RT / IRT']]) }
    ],
    relatedNum: '06',
    related: REL([['PROFINET', 'PROFINET · 以太网继任者', 0], ['RS-485', 'RS-485 · 底层物理层', 1], ['EtherCAT', 'EtherCAT · 另一种实时以太网', 2], ['IEC 104', 'IEC 104 · 电力规约', 3]]),
    reference: 'IEC 61158 · DIN 19245 · PROFIBUS Specification'
  },

  {
    file: 'ims.html', abbr: 'IMS', titleCn: '信息管理系统',
    eyebrow: 'IMS · Information Management System · IBM',
    crumb: 'IBM / LAYER 7 / IMS',
    tagline: 'IBM 的大型机层次数据库与事务处理系统，用 DL/I 语言在高可靠环境下管理核心业务数据。',
    facts: [['协议族', 'IBM / 大型机'], ['OSI 层次', '第 7 层（应用平台）'], ['产品', 'IBM IMS'], ['数据模型', '层次（树）模型'], ['接口', 'DL/I 调用'], ['特点', '高事务吞吐、强一致性']],
    overview: {
      paras: [
        'IMS 是 IBM 于 1960 年代推出的层次数据库与事务管理系统，至今仍在银行、保险等核心业务系统中运行。它把数据组织成树状结构，用 DL/I（Data Language Interface）语言进行查询与更新。',
        'IMS 同时是强大的事务处理器（IMS TM），能以极高的吞吐量处理联机交易，保证 ACID 特性。它与 DB2 关系数据库、CICS 事务服务器共同构成 IBM 大型机的核心软件栈。'
      ],
      callout: { title: '为什么从 CICS 页拆出', text: 'CICS 是 IBM 的联机事务处理监控器，IMS 是层次数据库 + 事务管理器，二者是独立的产品与体系：CICS 常搭配 DB2，IMS 有自己的 DL/I 数据库。仅因同属 IBM 大型机事务生态曾被合并。' }
    },
    format: {
      title: 'IMS 层次数据记录', en: 'IMS Hierarchical Record',
      intro: 'IMS 数据以树状段（Segment）组织，一条记录由根段到子段构成；DL/I 调用按键值定位。',
      diagramTitle: 'IMS RECORD · ROOT / CHILD / KEY / FIELD / SSA',
      diagramSub: '根段 · 子段 · 键 · 字段 · 检索参数',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '段结构'], [1, '键'], [2, '字段'], [3, '检索参数'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['root', 'Root Segment', '变长', 12, 0], ['child', 'Child Segment', '变长', 10, 0], ['key', 'Key Field', '变长', 10, 1]]),
        R([['data', 'Data Fields', '变长', 20, 2], ['ssa', 'SSA', '文本', 12, 3]])
      ]
    },
    fields: [
      F(['root', 'Root Segment', '根段', '变长', '结构', 0, '层次记录的顶层段，一个数据库记录只有一个根段，是访问的起点。', '记录起点', '树根']),
      F(['child', 'Child Segment', '子段', '变长', '结构', 0, '根段之下的子段，可有多层，体现一对多的数据关系。', '一对多', '层次嵌套']),
      F(['key', 'Key Field', '键字段', '变长', '结构', 1, '段中的键值，DL/I 用键值定位与检索段，支持顺序与随机访问。', '检索键', '定位段']),
      F(['data', 'Data Fields', '数据字段', '变长', '结构', 2, '段中承载的实际业务数据字段。', '变长', '业务数据']),
      F(['ssa', 'SSA', '检索语句', '文本', '访问', 3, '段搜索参数（Segment Search Argument），在 DL/I 调用中指定要访问的段路径与限定条件。', 'GU / GN / SSA', '路径检索'])
    ],
    sections: [
      { id: 'model', num: '03', title: '层次数据模型', en: 'Hierarchical Model', intro: 'IMS 用树结构表达数据，适合一对多的层级关系。', table: T(['概念', '说明'], [['Segment', '段，层次数据的基本单位，类似树的节点'], ['Root', '根段，每条记录唯一的顶层'], ['Child', '子段，隶属于父段，可多层'], ['Key', '键字段，用于定位与检索段']]) },
      { id: 'dli', num: '04', title: 'DL/I 语言', en: 'DL/I', intro: 'DL/I 是 IMS 的数据操作语言，通过调用访问数据库。', table: T(['调用', '含义'], [['GU', 'Get Unique，取满足条件的唯一段'], ['GN', 'Get Next，取下一个段'], ['GNP', 'Get Next within Parent，在父段内取下一个'], ['ISRT', '插入段'], ['REPL', '替换段'], ['DLTE', '删除段']]) },
      { id: 'tm', num: '05', title: '事务处理与地位', en: 'Transaction Manager', intro: 'IMS 也是高可靠的事务处理平台。', callout: { title: '至今仍在核心系统服役', text: 'IMS 以极高的可用性与事务吞吐著称，全球大量银行与保险的核心交易仍跑在 IMS 上。它的层次模型虽不如关系模型灵活，但在特定高吞吐场景下效率极高，且系统极其稳定。' }, table: T(['能力', '说明'], [['ACID', '强事务一致性'], ['高并发', '每秒处理上万笔交易'], ['恢复', '日志与检查点机制'], ['生态', '与 CICS / DB2 / z/OS 协同']]) }
    ],
    relatedNum: '06',
    related: REL([['CICS', 'CICS · IBM 事务监控器', 0], ['TN3270', 'TN3270 · 大型机终端接入', 1], ['SNA', 'SNA · IBM 网络体系', 2], ['MQTT', 'MQTT · 现代消息中间件对比', 3]]),
    reference: 'IBM IMS Documentation · DL/I Reference'
  },

  {
    file: 'mqtt-sn.html', abbr: 'MQTT-SN', titleCn: '传感器网络版 MQTT',
    eyebrow: 'MQTT for Sensor Networks · MQTT-SN',
    crumb: 'IoT / LAYER 5 / MQTT-SN',
    tagline: '为无线传感器与休眠设备优化的 MQTT 变体，用 UDP、短主题 ID 与睡眠机制降低开销。',
    facts: [['协议族', 'IoT / 消息'], ['OSI 层次', '第 5 层'], ['标准', 'MQTT-SN 1.2'], ['传输', 'UDP /  Zigbee / 串口'], ['优化', '主题 ID + 睡眠 + 网关'], ['目标', '受限传感器节点']],
    overview: {
      paras: [
        'MQTT-SN 是 MQTT 针对无线传感器网络（WSN）的适配版本。传感器节点通常带宽低、电量有限、需要长时间休眠，标准 MQTT 的 TCP 长连接与长主题名开销过大。',
        'MQTT-SN 改用 UDP，用 2 字节的主题 ID 取代长主题字符串，引入网关做协议转换，并支持睡眠模式：客户端休眠时网关缓存消息，唤醒后再投递。它还增加了自动网关发现与主题名预注册机制。'
      ],
      callout: { title: '为什么从 MQTT 页拆出', text: 'MQTT-SN 有独立报文格式（新增 ADVERTISE、SEARCHGW、REGACK、SLEEP 等报文类型）、独立传输层（UDP）与睡眠/网关机制，只与 MQTT 共享发布订阅思想。它是为不同网络环境设计的独立协议，不是 MQTT 的一个模式。' }
    },
    format: {
      title: 'MQTT-SN 报文', en: 'MQTT-SN Packet',
      intro: 'MQTT-SN 报文以长度与消息类型开头，后跟类型相关字段；PUBLISH 携带主题 ID 与数据。',
      diagramTitle: 'MQTT-SN PACKET · LENGTH / TYPE / TOPIC-ID / MSG-ID / DATA',
      diagramSub: '长度 · 类型 · 主题号 · 消息号 · 数据',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '长度'], [1, '类型'], [2, '主题 ID'], [3, '消息 ID'], [4, '数据'], [5, '保留']]),
      rows: [
        R([['length', 'Length', '8/16 bit', 10, 0], ['type', 'Msg Type', '8 bit', 8, 1], ['topicid', 'Topic ID', '16 bit', 14, 2]]),
        R([['msgid', 'Msg ID', '16 bit', 12, 3], ['data', 'Data', '变长', 20, 4]])
      ]
    },
    fields: [
      F(['length', 'Length', '报文长度', '8/16 bit', '包头', 0, '报文总长度；单字节或双字节（长度>255 时以 0x01 开头扩展）。', '1 或 2 字节', '分帧']),
      F(['type', 'Msg Type', '消息类型', '8 bit', '包头', 1, '消息类型：ADVERTISE、SEARCHGW、CONNECT、REGISTER、PUBLISH、SUBSCRIBE、SLEEP、PINGREQ 等。', 'PUBLISH / SLEEP', '操作类型']),
      F(['topicid', 'Topic ID', '主题标识', '16 bit', '载荷', 2, '2 字节主题 ID，取代 MQTT 的长主题字符串；通过 REGISTER 预先向网关注册主题名与 ID 的映射。', '16 bit', '压缩主题']),
      F(['msgid', 'Msg ID', '消息标识', '16 bit', '载荷', 3, '消息 ID，用于确认与重传（QoS>0 时）。', '16 bit', '可靠传输']),
      F(['data', 'Data', '数据', '变长', '载荷', 4, '实际载荷数据，即传感器读数或应用消息。', '变长', '业务数据'])
    ],
    sections: [
      { id: 'why', num: '03', title: '为传感器做的优化', en: 'Optimizations', intro: 'MQTT-SN 针对 WSN 的约束做了多项裁剪。', table: T(['优化', '说明', '收益'], [['UDP 传输', '免去 TCP 连接开销', '省电、省带宽'], ['主题 ID', '2 字节代替长字符串', '报文更短'], ['睡眠模式', '休眠时网关缓存消息', '电池寿命更长'], ['网关转换', '网关桥接到 MQTT  broker', '兼容 MQTT 生态']]) },
      { id: 'sleep', num: '04', title: '睡眠与网关', en: 'Sleep & Gateway', intro: '睡眠机制是 MQTT-SN 省电的关键。', callout: { title: '客户端睡，网关记', text: '客户端进入睡眠前用 SLEEP 报文告知网关睡眠时长；期间发往该客户端的消息由网关缓存，等客户端唤醒后发送 PINGREQ 时再一并投递。这让传感器可以大部分时间断电休眠。' }, table: T(['报文', '作用'], [['ADVERTISE', '网关周期性广播自己的存在'], ['SEARCHGW / GWINFO', '客户端主动搜索网关'], ['SLEEP', '声明睡眠时长'], ['PINGREQ', '唤醒并检查缓存消息']]) },
      { id: 'compare', num: '05', title: '与 MQTT 对比', en: 'vs MQTT', intro: '同思想，不同网络环境。', table: T(['维度', 'MQTT', 'MQTT-SN'], [['传输', 'TCP', 'UDP / WSN'], ['主题', '字符串', '2 字节 Topic ID'], ['省电', '依赖 TCP 长连接', '睡眠 + 网关缓存'], ['适用', '通用 IoT', '无线传感器/电池设备']]) }
    ],
    relatedNum: '06',
    related: REL([['MQTT', 'MQTT · 标准版消息协议', 0], ['CoAP', 'CoAP · 另一种受限协议', 1], ['6LoWPAN', '6LoWPAN · 低速网络适配', 2], ['UDP', 'UDP · 承载协议', 3]]),
    reference: 'MQTT-SN v1.2 Specification · OASIS'
  },

  {
    file: 'onem2m.html', abbr: 'oneM2M', titleCn: '跨行业 IoT 平台框架',
    eyebrow: 'oneM2M · Global IoT Standard',
    crumb: 'IoT / LAYER 7 / oneM2M',
    tagline: '跨行业的机器通信服务层标准，用统一资源模型与 RESTful API 打通不同领域的 IoT 平台。',
    facts: [['协议族', 'IoT / 服务层'], ['OSI 层次', '第 7 层'], ['标准', 'oneM2M（ETSI / 3GPP 等）'], ['架构', '公共服务层 CSE'], ['接口', 'RESTful 原语'], ['模型', '资源树 + 资源类型']],
    overview: {
      paras: [
        'oneM2M 是由多个国际标准组织联合制定的机器对机器（M2M）/ IoT 服务层框架。它位于设备与具体应用之间，提供公共服务功能（Common Services Functions），让不同行业的应用能共享通信、存储、安全与设备管理能力的。',
        'oneM2M 把一切建模为资源（Resource），组织成资源树，通过统一原语（CREATE/RETRIEVE/UPDATE/DELETE/NOTIFY）以 RESTful 方式访问。它向下屏蔽网络差异，向上提供一致的服务 API。'
      ],
      callout: { title: '为什么从 MQTT 页拆出', text: 'MQTT 是轻量消息传输协议（发布/订阅 + topic），oneM2M 是完整的服务层框架（资源模型 + 公共服务 + 多行业互操作）。两者不在同一层次：MQTT 可作为 oneM2M 的底层传输之一，把它当 MQTT 别名完全混淆了层级。' }
    },
    format: {
      title: 'oneM2M 请求原语', en: 'oneM2M Request Primitive',
      intro: 'oneM2M 用统一的请求原语操作资源，原语含操作类型、目标资源、来源、内容与请求标识等字段。',
      diagramTitle: 'ONEM2M PRIMITIVE · OP / TO / FR / RQI / RTY / CONTENT',
      diagramSub: '操作 · 目标 · 来源 · 请求号 · 类型 · 内容',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '操作'], [1, '寻址'], [2, '标识'], [3, '内容'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['op', 'Operation', '枚举', 8, 0], ['to', 'To', 'URI', 12, 1], ['fr', 'From', 'URI', 12, 1]]),
        R([['rqi', 'Request ID', '字符串', 10, 2], ['rty', 'Resource Type', '整数', 10, 2], ['content', 'Content', '资源', 12, 3]])
      ]
    },
    fields: [
      F(['op', 'Operation', '操作类型', '枚举', '原语', 0, '操作码：CREATE、RETRIEVE、UPDATE、DELETE、NOTIFY，对应资源的增删改查与通知。', 'CREATE / RETRIEVE', '操作类型']),
      F(['to', 'To', '目标资源', 'URI', '寻址', 1, '目标资源地址，指向资源树中的某个资源（如 /MN-CSE/device_1/data）。', '资源 URI', '操作对象']),
      F(['fr', 'From', '来源', 'URI', '寻址', 1, '请求发起者的标识，用于鉴权与响应投递。', '应用 / CSE ID', '发起者']),
      F(['rqi', 'Request ID', '请求标识', '字符串', '标识', 2, '请求 ID，响应携带相同 ID 以配对。', '唯一 ID', '请求响应配对']),
      F(['rty', 'Resource Type', '资源类型', '整数', '标识', 2, '资源类型编号，如 Application Entity、Container、Content Instance 等。', '类型号', '资源分类']),
      F(['content', 'Content', '内容', '资源', '载荷', 3, '请求携带的资源表示，如要创建的资源属性或更新内容。', '资源 XML/JSON', '数据内容'])
    ],
    sections: [
      { id: 'arch', num: '03', title: 'CSE 与公共服务', en: 'CSE & CSF', intro: 'oneM2M 的核心是公共服务层 CSE 与一组公共服务功能。', table: T(['概念', '说明'], [['CSE', '公共服务实体，部署在设备/网关/云端'], ['CSF', '公共服务功能，如注册、发现、数据存储、设备管理'], ['AE', '应用实体，使用 CSE 服务的具体应用'], ['NSE', '网络服务实体，屏蔽底层网络']]) },
      { id: 'resource', num: '04', title: '资源模型', en: 'Resource Model', intro: 'oneM2M 把信息统一建模为资源树。', callout: { title: '一切皆资源', text: '设备、应用、数据容器、订阅、安全凭证在 oneM2M 中都是资源，用统一 URI 寻址与统一原语操作。这种一致性让跨行业的应用能共享同一套服务层，而不需要为每种设备单独开发集成逻辑。' }, table: T(['资源类型', '用途'], [['AE', '应用实体注册信息'], ['Container', '数据容器'], ['ContentInstance', '一条数据实例'], ['Subscription', '事件订阅'], ['Group', '资源分组']]) },
      { id: 'compare', num: '05', title: '与 MQTT / CoAP 的关系', en: 'vs MQTT & CoAP', intro: 'oneM2M 是服务层，MQTT/CoAP 可作为其传输。', table: T(['层次', '协议', '角色'], [['服务层', 'oneM2M', '资源模型 + 公共服务 + 互操作'], ['传输层', 'MQTT / CoAP / HTTP', '消息传输'], ['网络层', 'IP / 蜂窝 / 低功耗网络', '承载']]) }
    ],
    relatedNum: '06',
    related: REL([['MQTT', 'MQTT · 可作底层传输', 0], ['CoAP', 'CoAP · 受限设备传输', 1], ['LwM2M', 'LwM2M · 设备管理对比', 2], ['HTTP', 'HTTP · RESTful 承载', 3]]),
    reference: 'oneM2M TS-0001 Functional Architecture · ETSI'
  },

  {
    file: 'rpl.html', abbr: 'RPL', titleCn: '低功耗有损网络路由',
    eyebrow: 'Routing Protocol for Low-Power and Lossy Networks · RFC 6550',
    crumb: 'IoT / LAYER 4 / RPL',
    tagline: '为低功耗有损网络设计的距离矢量路由协议，用目标函数与有向无环图构建节能多跳路由。',
    facts: [['协议族', 'IoT / 路由'], ['OSI 层次', '第 3 层（路由）'], ['标准', 'RFC 6550'], ['承载', 'ICMPv6 类型 155–158'], ['拓扑', 'DODAG（有向无环图）'], ['指标', 'OF 目标函数 + 路由度量']],
    overview: {
      paras: [
        'RPL 是 IETF 为低功耗有损网络（LLN）设计的路由协议，适用于由资源受限节点组成、链路不稳定、丢包率高的 IoT 场景，如智能电表、工业传感与楼宇自动化。',
        'RPL 构建一棵或多棵面向根的目标有向无环图（DODAG），节点按“等级（Rank）”向根汇聚。它用目标函数（OF）结合链路度量（跳数、链路质量、能耗）计算最优父节点，并通过 DIO/DAO 消息自底向上建图、自顶向下下发路由。'
      ],
      callout: { title: '为什么从 6LoWPAN 页拆出', text: '6LoWPAN 是 IPv6  over IEEE 802.15.4 的适配层（负责包头压缩与分片），RPL 是网络层的路由协议（负责选路与拓扑维护）。RPL 有自己的 DIO/DAO/DIS 报文与状态机，是独立协议，只是常与 6LoWPAN 一起部署。' }
    },
    format: {
      title: 'RPL 控制报文', en: 'RPL Control Message',
      intro: 'RPL 控制报文封装在 ICMPv6 中，由基础头部加类型特定的选项组成；DIO 用于建图，DAO 用于上报路由。',
      diagramTitle: 'RPL DIO · ICMPv6 / TYPE / CODE / RANK / DODAGID / OPTIONS',
      diagramSub: '类型 · 码 · 等级 · DODAG 标识 · 选项',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, 'ICMPv6'], [1, '类型/码'], [2, '等级'], [3, 'DODAG'], [4, '选项'], [5, '保留']]),
      rows: [
        R([['icmp', 'ICMPv6 Type', '8 bit', 8, 0], ['code', 'Code', '8 bit', 8, 1], ['rank', 'Rank', '16 bit', 8, 2], ['flags', 'Flags', '8 bit', 8, 3]]),
        R([['dodagid', 'DODAG ID', '128 bit', 14, 3], ['options', 'Options', '变长', 18, 4]])
      ]
    },
    fields: [
      F(['icmp', 'ICMPv6 Type', '报文类型', '8 bit', 'ICMPv6', 0, 'RPL 控制报文类型：155 DIO、156 DAO、157 DAO-ACK、158 DIS。', '155 / 156 / 157 / 158', '报文类型']),
      F(['code', 'Code', '代码', '8 bit', 'ICMPv6', 1, '类型内的代码值，区分具体操作。', '代码值', '操作细分']),
      F(['rank', 'Rank', '等级', '16 bit', 'RPL', 2, '节点在 DODAG 中的等级，数值越小越靠近根节点；子节点 Rank 必须大于父节点，避免环路。', '16 bit', '防环与选路']),
      F(['flags', 'Flags', '标志位', '8 bit', 'RPL', 3, '控制标志，如 Grounded（连接到根）、Mode 等。', 'Grounded / Mode', '拓扑状态']),
      F(['dodagid', 'DODAG ID', 'DODAG 标识', '128 bit', 'RPL', 3, 'DODAG 的唯一标识，通常为根节点的 IPv6 地址。', 'IPv6 地址', '标识拓扑实例']),
      F(['options', 'Options', '选项', '变长', 'RPL', 4, '携带目标函数、度量、前缀信息、源路由等 TLV 选项，随报文类型不同而异。', 'TLV 选项', '扩展信息'])
    ],
    sections: [
      { id: 'dodag', num: '03', title: 'DODAG 拓扑', en: 'DODAG', intro: 'RPL 用有向无环图组织网络，避免环路并支持多父节点冗余。', table: T(['概念', '说明'], [['DODAG', '面向根的有向无环图，是 RPL 的拓扑结构'], ['Rank', '节点等级，越靠近根越小'], ['Parent', '父节点，指向根方向的下一跳'], ['Objective Function', '目标函数，用度量计算最优父节点']]) },
      { id: 'msg', num: '04', title: '控制报文', en: 'Control Messages', intro: 'RPL 用少量 ICMPv6 报文完成建图与维护。', table: T(['报文', '方向', '作用'], [['DIO', '根→节点（广播）', '发布 DODAG 信息，建图与维护'], ['DAO', '节点→根', '上报父节点，构建上行路由'], ['DAO-ACK', '根→节点', '确认 DAO'], ['DIS', '节点→邻居', '请求邻居发送 DIO']]) },
      { id: 'of', num: '05', title: '目标函数与度量', en: 'Objective Function', intro: 'OF 决定节点如何根据度量选父节点。', callout: { title: '为有损链路而生', text: 'LLN 链路质量波动大，RPL 用目标函数综合跳数、期望传输次数（ETX）、能耗等度量选择父节点，并维护候选父节点集合。父节点失效时可快速切换，提升网络鲁棒性。' }, table: T(['度量', '含义'], [['Hop Count', '跳数'], ['ETX', '期望传输次数，反映链路质量'], ['Energy', '节点剩余能量'], ['Latency', '链路时延']]) }
    ],
    relatedNum: '06',
    related: REL([['6LoWPAN', '6LoWPAN · 底层适配', 0], ['ICMPv6', 'ICMPv6 · 报文承载', 1], ['IPv6', 'IPv6 · 网络层', 2], ['CoAP', 'CoAP · 同场景应用层', 3]]),
    reference: 'RFC 6550 · RFC 6551 (Metrics) · RFC 6552 (OF0)'
  }
];

PAGES.forEach(p => {
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  if (typeof p.format.intro === 'string') p.format.intro = [p.format.intro];
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
