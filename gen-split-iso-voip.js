/* 不合理别名拆分 · 批 1：ISO 应用套件 + VoIP 信令
 * X.500 / X.400 / FTAM / H.323 / MGCP / H.248 / T.38 / SDP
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
    file: 'x500.html', abbr: 'X.500', titleCn: '目录服务',
    eyebrow: 'X.500 Directory Services · ITU-T / ISO 9594',
    crumb: 'ISO / LAYER 7 / X.500',
    tagline: '面向全球电话网的分布式目录服务，定义了信息模型与访问协议，是 LDAP 的前身与理论基础。',
    facts: [['协议族', 'ISO / OSI 应用'], ['OSI 层次', '第 7 层'], ['标准', 'ITU-T X.500 / ISO 9594'], ['访问协议', 'DAP（目录访问协议）'], ['信息模型', '条目 + 属性 + DN'], ['后继', 'LDAP（轻量版）']],
    overview: {
      paras: [
        'X.500 是 ITU-T 与 ISO 联合定义的分布式目录服务标准，目标是构建一个全球范围的“电话簿”，让网络中的用户、资源和设备的信息可以被统一组织与查询。',
        '它采用树状的信息模型：每个目录条目由区别名（DN）唯一标识，包含若干属性；目录系统代理（DSA）分层互联，形成分布式目录信息树（DIT）。用户通过目录用户代理（DUA）用 DAP 协议访问。'
      ],
      callout: { title: '为什么从 X.509 页拆出', text: 'X.509 只是 X.500 目录体系中“认证框架”的那一部分，后来独立演变为公钥证书标准。X.500 本身是完整的目录服务架构（信息模型 + DAP + DSA 互联），与证书格式不是一回事，仅因编号相邻曾被合并。' }
    },
    format: {
      title: '目录条目与 DAP 请求', en: 'Directory Entry & DAP Request',
      intro: 'X.500 的信息以条目为单位组织；对目录的访问通过 DAP 的 Read / Search 等操作完成，抽象语法用 ASN.1 描述。',
      diagramTitle: 'X.500 ENTRY · DN / RDN / ATTRIBUTES / OBJECTCLASS',
      diagramSub: '区别名 · 相对名 · 属性集 · 对象类',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '区别名'], [1, '相对名'], [2, '属性'], [3, '对象类'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['dn', 'DN', '变长', 12, 0], ['rdn', 'RDN', '变长', 10, 1], ['oc', 'ObjectClass', 'OID', 10, 3]]),
        R([['attr1', 'Attribute Type', 'OID', 16, 2], ['attr2', 'Attribute Value', '变长', 16, 2]])
      ]
    },
    fields: [
      F(['dn', 'DN', '区别名', '变长', '条目标识', 0, '区别名（Distinguished Name）在目录树中唯一标识一个条目，由根到叶的 RDN 序列组成，如 cn=alice,ou=eng,o=example。', '唯一路径名', '全局唯一']),
      F(['rdn', 'RDN', '相对区别名', '变长', '条目标识', 1, 'RDN 是 DN 中的一级，由一个或多个“属性=值”对构成，如 cn=alice。', '属性=值', 'DN 的一级']),
      F(['oc', 'ObjectClass', '对象类', 'OID', '条目内容', 3, '对象类决定条目必须包含与可以包含哪些属性，定义了条目的类型语义。', 'OID 标识', '约束属性集']),
      F(['attr1', 'Attribute Type', '属性类型', 'OID', '条目内容', 2, '属性的类型用对象标识符（OID）表示，如 2.5.4.3 代表 commonName。', 'OID', '语义类型']),
      F(['attr2', 'Attribute Value', '属性值', '变长', '条目内容', 2, '属性的具体值，类型由 Attribute Type 决定，可有多个值。', '变长', '可多值'])
    ],
    sections: [
      { id: 'model', num: '03', title: '信息模型与 DIT', en: 'Information Model', intro: 'X.500 把目录信息抽象为条目树，所有操作都围绕条目与属性展开。', table: T(['概念', '含义', '类比'], [['DIT', '目录信息树，条目的树状集合', '文件系统目录树'], ['Entry', '条目，一个被命名的信息集合', '文件 / 目录项'], ['DN / RDN', '全局名 / 相对名', '绝对路径 / 文件名'], ['Attribute', '属性，类型 + 一个或多个值', '键值对']]) },
      { id: 'arch', num: '04', title: '分布式架构', en: 'Distributed Architecture', intro: '目录信息分散在多个 DSA 上，通过目录操作与知识引用串成一体。', table: T(['角色', '名称', '职责'], [['DUA', '目录用户代理', '代表用户向 DSA 发出请求'], ['DSA', '目录系统代理', '持有目录信息，处理查询与更新'], ['DSP', '目录系统协议', 'DSA 之间的协作与转发'], ['DOP', '目录操作协议', '管理工具对 DSA 的操作']]) },
      { id: 'dap', num: '05', title: 'DAP 与 LDAP 的关系', en: 'DAP vs LDAP', intro: 'LDAP 是 X.500 的轻量化改造，去掉了复杂的 OSI 协议栈，改用 TCP/IP。', callout: { title: 'X.500 没有流行起来的原因', text: 'DAP 建立在完整的 OSI 协议栈（OSI 会话层、表示层、ASN.1 BER 编码）之上，实现复杂、开销大。LDAP 保留了 X.500 的信息模型与 DN 命名，但改用简单的 TCP 连接与轻量编码，才让目录服务真正普及。' }, table: T(['方面', 'X.500 / DAP', 'LDAP'], [['传输', 'OSI 协议栈', 'TCP/IP（389 / 636）'], ['编码', 'ASN.1 BER', 'BER（早期）/ 文本 LDIF'], ['部署', '分布式 DSA 互联', '通常单一目录服务器'], ['复杂度', '高', '低']]) },
      { id: 'legacy', num: '06', title: '影响与遗产', en: 'Legacy', intro: 'X.500 虽未广泛部署，但其概念深刻影响了现代目录与身份体系。', table: T(['概念', '去向'], [['条目 / DN / 属性模型', '被 LDAP 完整继承'], ['对象类与模式（Schema）', 'LDAP Schema、AD 架构的基础'], ['X.509 认证框架', '独立成为公钥证书标准'], ['命名空间思想', 'DNS 与目录服务共用的树状模型']]) }
    ],
    relatedNum: '07',
    related: REL([['X.509', 'X.509 · 源自本体系认证框架', 0], ['LDAP', 'LDAP · 轻量化后继', 1], ['ASN.1', 'ASN.1 · DAP 的抽象语法', 2], ['DNS', 'DNS · 另一种树状命名', 3]]),
    reference: 'ITU-T X.500 · ISO/IEC 9594 · RFC 4511'
  },

  {
    file: 'x400.html', abbr: 'X.400', titleCn: '消息处理系统',
    eyebrow: 'X.400 Message Handling System · ITU-T',
    crumb: 'ISO / LAYER 7 / X.400',
    tagline: 'ITU-T 定义的电子邮件标准体系，以富寻址、强投递报告与严格的编码规则著称，是 SMTP 之外的另一条邮件路线。',
    facts: [['协议族', 'ISO / OSI 应用'], ['OSI 层次', '第 7 层'], ['标准', 'ITU-T X.400 / ISO 10021'], ['核心协议', 'P1 / P2 / P3 / P7'], ['寻址', 'ORAddress（多属性地址）'], ['编码', 'ASN.1 BER']],
    overview: {
      paras: [
        'X.400 是 ITU-T 定义的消息处理系统（MHS），目标是在全球范围内提供可靠、可追溯的电子邮件与消息交换。它与互联网世界的 SMTP 几乎同期发展，但走了不同的设计路线。',
        'X.400 用 ASN.1 定义消息结构，用 ORAddress 作为丰富的多属性地址，支持投递报告、未投递通知、优先级与安全标签等 SMTP 早期不具备的能力。它曾在欧洲、政府机构与运营商网络中广泛使用。'
      ],
      callout: { title: '为什么从 X.509 页拆出', text: 'X.400 是完整的电子邮件系统（消息格式 + 寻址 + 传输协议族），X.509 是公钥证书标准。两者只是都属于 ITU-T X.5xx / OSI 应用体系，编号相近，协议内容与报文格式毫无共同之处。' }
    },
    format: {
      title: 'X.400 消息结构', en: 'X.400 Message',
      intro: '一条 X.400 消息由信封（Envelope）与内容（Content）组成，信封负责寻址与路由，内容携带正文与附件。',
      diagramTitle: 'X.400 MESSAGE · ENVELOPE / ORADDRESS / CONTENT / BODY',
      diagramSub: '信封 · 源/目的地址 · 内容类型 · 正文',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '信封'], [1, '地址'], [2, '内容'], [3, '正文'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['originator', 'Originator', 'ORAddress', 10, 1], ['recipient', 'Recipient', 'ORAddress', 10, 1], ['priority', 'Priority', '枚举', 6, 0], ['flags', 'Flags', '位串', 6, 0]]),
        R([['ctype', 'Content-Type', 'OID', 12, 2], ['subject', 'Subject', '变长', 10, 2], ['body', 'Body Parts', '变长', 10, 3]])
      ]
    },
    fields: [
      F(['originator', 'Originator', '发信人地址', 'ORAddress', '信封', 1, '发信人的 ORAddress，由国家、组织、部门、姓名等多个属性组成，比单一邮件地址表达力更强。', '多属性地址', '结构化寻址']),
      F(['recipient', 'Recipient', '收信人地址', 'ORAddress', '信封', 1, '一个或多个收件人的 ORAddress，支持收件人类型（To / Cc / Bcc）。', '多属性地址', '支持多个'],),
      F(['priority', 'Priority', '优先级', '枚举', '信封', 0, '消息优先级：low / normal / high / urgent，影响投递处理次序。', 'low–urgent', '投递次序']),
      F(['flags', 'Flags', '标志位', '位串', '信封', 0, '控制标志，如请求投递报告、未投递通知、内容返回等。', '位串', '报告控制']),
      F(['ctype', 'Content-Type', '内容类型', 'OID', '内容', 2, '用对象标识符标识内容类型，如 interpersonal message（P2）、文件传输（P7）。', 'OID', '内容分类']),
      F(['subject', 'Subject', '主题', '变长', '内容', 2, '消息主题文本。', '文本', '摘要']),
      F(['body', 'Body Parts', '正文部件', '变长', '内容', 3, '消息正文，可包含多个主体部分（文本、附件等），各部分可有不同的编码与类型。', '多部件', '正文 + 附件'])
    ],
    sections: [
      { id: 'proto', num: '03', title: 'P 系列协议', en: 'P-Protocols', intro: 'X.400 把邮件系统的不同环节拆成独立的协议。', table: T(['协议', '全称 / 作用', '对应组件'], [['P1', '消息传送协议，MTA 之间转发', 'MTA ↔ MTA'], ['P2', '人际消息协议，定义内容格式', 'UA 之间'], ['P3', '用户代理到消息传送代理的提交/投递', 'UA ↔ MTA'], ['P7', '消息存储访问协议', 'UA ↔ Message Store']]) },
      { id: 'mhs', num: '04', title: '消息处理系统组成', en: 'MHS Components', intro: 'X.400 把用户接口、存储与转发分离成多个代理。', table: T(['组件', '名称', '职责'], [['UA', '用户代理', '撰写与阅读邮件'], ['MS', '消息存储', '为用户保存邮件'], ['MTA', '消息传送代理', '路由与转发邮件'], ['AU', '访问单元', '与其他网络（如传真）互通']]) },
      { id: 'addr', num: '05', title: 'ORAddress 寻址', en: 'OR Addressing', intro: 'ORAddress 由多个属性构成，可表达国家、组织、部门等层级。', callout: { title: '比邮件地址更强的表达力', text: 'ORAddress 如 /C=GB/O=Example/OU=Sales/CN=Alice，天然带有组织层级，便于按机构路由与策略管理。但代价是地址冗长、不易记忆，这也是它在与简单 email 地址的竞争中处于劣势的原因之一。' }, table: T(['属性', '含义', '示例'], [['C', '国家', 'GB'], ['O', '组织', 'Example'], ['OU', '部门', 'Sales'], ['CN', '常用名', 'Alice']]) },
      { id: 'compare', num: '06', title: '与 SMTP 的对比', en: 'vs SMTP', intro: 'X.400 与 SMTP 代表了邮件系统的两种设计哲学。', table: T(['维度', 'X.400', 'SMTP'], [['标准组织', 'ITU-T / ISO', 'IETF'], ['地址', 'ORAddress 多属性', 'user@domain 单一字符串'], ['编码', 'ASN.1 BER', '文本 + MIME'], ['投递报告', '内建强机制', 'DSN 扩展'], ['部署', '运营商 / 政府为主', '互联网主流']]) }
    ],
    relatedNum: '07',
    related: REL([['SMTP', 'SMTP · 另一条邮件路线', 0], ['X.500', 'X.500 · 同属 OSI 应用体系', 1], ['ASN.1', 'ASN.1 · 消息抽象语法', 2], ['X.509', 'X.509 · 同体系证书标准', 3]]),
    reference: 'ITU-T X.400 · ISO 10021 · RFC 2153'
  },

  {
    file: 'ftam.html', abbr: 'FTAM', titleCn: '文件传输访问与管理',
    eyebrow: 'File Transfer Access and Management · ISO 8571',
    crumb: 'ISO / LAYER 7 / FTAM',
    tagline: 'ISO 定义的应用层文件服务，用虚拟文件存储抽象屏蔽异构系统差异，支持远端的读写、访问与管理。',
    facts: [['协议族', 'ISO / OSI 应用'], ['OSI 层次', '第 7 层'], ['标准', 'ISO/IEC 8571'], ['核心抽象', '虚拟文件存储 VFS'], ['能力', '传输 + 访问 + 管理'], ['编码', 'ASN.1 BER']],
    overview: {
      paras: [
        'FTAM 是 ISO 为 OSI 环境定义的文件传输、访问与管理协议。它不仅能在主机间传整个文件，还支持按记录、按字段访问远端文件，并对文件属性与目录进行管理。',
        '它的核心思想是“虚拟文件存储”（Virtual File Store）：定义一个统一的文件模型，不同系统的本地文件映射到这个模型，从而屏蔽操作系统间的差异。FTAM 的操作用 ASN.1 描述，走 OSI 表示层与会话层。'
      ],
      callout: { title: '为什么从 X.509 页拆出', text: 'FTAM 是完整的文件应用协议（有 FSP 原语、虚拟文件模型、状态机），X.509 是证书格式标准。两者只是同属 ISO/OSI 应用套件，编号相近，没有协议层面的联系。' }
    },
    format: {
      title: 'FTAM 文件结构与 FSP', en: 'Virtual File & FSP',
      intro: 'FTAM 把文件建模为属性 + 文件结构 + 数据单元；访问通过文件服务原语（FSP）完成。',
      diagramTitle: 'FTAM VIRTUAL FILE · ATTRIBUTES / STRUCTURE / DATA UNITS',
      diagramSub: '文件属性 · 文件结构 · 数据单元',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '文件属性'], [1, '文件结构'], [2, '数据单元'], [3, 'FSP 原语'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['attr', 'File Attributes', '属性集', 12, 0], ['structure', 'File Structure', '枚举', 10, 1], ['ftype', 'File Type', '枚举', 10, 0]]),
        R([['fsp', 'FSP Primitive', 'ASN.1', 12, 3], ['dataunit', 'Data Unit', '变长', 20, 2]])
      ]
    },
    fields: [
      F(['attr', 'File Attributes', '文件属性', '属性集', '文件模型', 0, '描述文件的属性，如文件名、大小、创建时间、访问控制、计费信息等。', '属性集合', '元数据']),
      F(['structure', 'File Structure', '文件结构', '枚举', '文件模型', 1, '文件结构类型：扁平字节流、记录结构、分层结构等，决定如何组织与访问数据单元。', '扁平 / 记录 / 分层', '访问方式']),
      F(['ftype', 'File Type', '文件类型', '枚举', '文件模型', 0, '文件类型：顺序、随机、索引顺序等，影响定位与读写语义。', '顺序 / 随机', '读写语义']),
      F(['fsp', 'FSP Primitive', '服务原语', 'ASN.1', '操作', 3, '文件服务原语，如 OPEN、READ、WRITE、CLOSE、DELETE、LOCATE，用 ASN.1 定义请求与响应。', 'OPEN / READ / WRITE', '操作接口']),
      F(['dataunit', 'Data Unit', '数据单元', '变长', '数据', 2, '文件中的实际数据，按文件结构组织为字节、记录或更粗粒度的单元。', '变长', '实际内容'])
    ],
    sections: [
      { id: 'vfs', num: '03', title: '虚拟文件存储', en: 'Virtual File Store', intro: 'VFS 是 FTAM 屏蔽异构系统的关键抽象。', table: T(['层面', '说明'], [['虚拟文件', '统一的逻辑文件模型，与具体 OS 无关'], ['属性', '文件名、大小、访问权、计费等元数据'], ['结构', '字节流 / 记录 / 分层，定义数据单元组织'], ['映射', '本地系统把虚拟文件映射为实际文件']]) },
      { id: 'fsp', num: '04', title: '文件服务原语', en: 'File Service Primitives', intro: 'FTAM 用一组服务原语完成传输之外的精细访问。', table: T(['类别', '原语', '用途'], [['管理', 'OPEN / CLOSE / DELETE', '建立会话、结束、删除文件'], ['传输', 'READ / WRITE', '读写整个文件或数据单元'], ['访问', 'LOCATE / ERASE', '按记录定位与删除'], ['属性', 'READ ATTRIBUTES / CHANGE', '查询与修改文件属性']]) },
      { id: 'state', num: '05', title: '状态模型', en: 'State Model', intro: 'FTAM 会话有明确的状态机，约束什么操作在什么阶段可用。', callout: { title: '不只是“传文件”', text: '与 FTP 简单上传下载不同，FTAM 的完整状态机支持在已打开的文件上反复定位、局部读写、追加与修改。这种“远端文件访问”能力正是它名字里 Access and Management 的由来。' }, table: T(['状态', '说明'], [['未连接', '尚未建立 FTAM 会话'], ['空闲', '已连接，未选文件'], ['数据传输', '已打开文件，可读写'], ['完成', '传输结束，等待关闭']]) },
      { id: 'legacy', num: '06', title: '现状', en: 'Today', intro: 'FTAM 随 OSI 体系的退潮而淡出，但概念仍有影响。', table: T(['维度', '情况'], [['部署', '曾在欧洲与政府网络使用，现已少见'], ['替代', 'FTP/SFTP、NFS、SMB 成为主流'], ['遗产', '虚拟文件模型与属性管理思想被后续系统借鉴']]) }
    ],
    relatedNum: '07',
    related: REL([['X.400', 'X.400 · OSI 应用套件', 0], ['X.500', 'X.500 · OSI 目录服务', 1], ['ASF', 'ASN.1 · 描述语法', 2], ['FTP', 'FTP · 现代文件传输', 3]]),
    reference: 'ISO/IEC 8571-1..5 · ISO 10165'
  },

  {
    file: 'h323.html', abbr: 'H.323', titleCn: '多媒体通信框架',
    eyebrow: 'H.323 Multimedia Conferencing · ITU-T',
    crumb: 'VOIP / LAYER 7 / H.323',
    tagline: 'ITU-T 的可视电话与视频会议完整框架，组合呼叫信令、媒体控制与传输，构建点对点与多点会议系统。',
    facts: [['协议族', 'VoIP / 视频会议'], ['OSI 层次', '第 7 层'], ['标准', 'ITU-T H.323'], ['呼叫信令', 'H.225.0（Q.931 / RAS）'], ['媒体控制', 'H.245'], ['媒体传输', 'RTP / RTCP']],
    overview: {
      paras: [
        'H.323 是 ITU-T 为局域网上的实时音视频通信定义的框架标准，覆盖终端、网关、网守与多点控制单元（MCU），支持从简单的点对点通话到多方会议。',
        '它不是单一协议，而是一组协议的组合：H.225.0 负责呼叫建立与登记（RAS），H.245 负责能力协商与逻辑通道控制，RTP/RTCP 承载媒体，编解码遵循 G.7xx / H.26x 系列。'
      ],
      callout: { title: '为什么从 SIP 页拆出', text: 'H.323 是与 SIP 平行、独立完成的 VoIP 体系，有自己完整的协议族、网守架构与会议控制机制。SIP 是 IETF 的轻量文本信令，两者设计哲学与报文格式完全不同，只是都做 VoIP 呼叫控制。' }
    },
    format: {
      title: 'H.225.0 RAS 注册报文', en: 'H.225.0 RAS Registration',
      intro: 'H.323 终端通过 RAS（注册 / 接纳 / 状态）与网守通信；注册请求 RRQ 与其应答 RCF/RRJ 是典型报文。',
      diagramTitle: 'H.323 RAS · RRQ / RCF / ENDPOINT / CALL SIGNAL',
      diagramSub: '请求类型 · 终端标识 · 呼叫信号地址 · 注册状态',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '报文类型'], [1, '终端标识'], [2, '地址'], [3, '能力'], [4, '注册状态'], [5, '保留']]),
      rows: [
        R([['msgtype', 'Message Type', '枚举', 8, 0], ['endpoint', 'Endpoint ID', '变长', 12, 1], ['sigaddr', 'Signal Address', '地址', 12, 2]]),
        R([['capacity', 'Capacity', '整数', 10, 3], ['answer', 'Answer / Status', '枚举', 10, 4], ['regid', 'Reg ID', '32 bit', 12, 4]])
      ]
    },
    fields: [
      F(['msgtype', 'Message Type', '报文类型', '枚举', 'RAS', 0, 'RAS 报文类型：RRQ 注册请求、RCF 注册确认、RRJ 拒绝、ARQ 接纳请求、LRQ 位置请求等。', 'RRQ / RCF / ARQ', 'RAS 操作']),
      F(['endpoint', 'Endpoint ID', '终端标识', '变长', 'RAS', 1, '终端的唯一标识，网守据此管理注册终端。', '唯一 ID', '终端身份']),
      F(['sigaddr', 'Signal Address', '呼叫信号地址', '地址', 'RAS', 2, '终端监听呼叫信令的传输地址（IP + 端口），网守用它把来电路由到终端。', 'IP:Port', '呼叫路由']),
      F(['capacity', 'Capacity', '带宽容量', '整数', 'RAS', 3, '终端或网守请求的带宽容量，用于带宽管理与接纳控制。', '带宽单位', '带宽管理']),
      F(['answer', 'Answer / Status', '应答状态', '枚举', 'RAS', 4, 'RAS 应答的结果码，如确认、拒绝及拒绝原因。', '确认 / 拒绝', '请求结果']),
      F(['regid', 'Reg ID', '注册标识', '32 bit', 'RAS', 4, '网守分配的注册标识符，终端在后续 RAS 交互中引用。', '32 bit', '会话关联'])
    ],
    sections: [
      { id: 'arch', num: '03', title: '组件与架构', en: 'Architecture', intro: 'H.323 定义了四类网元，组合出完整会议系统。', table: T(['网元', '名称', '职责'], [['Terminal', '终端', '参与实时音视频通信的端点'], ['Gateway', '网关', '与 PSTN / 其他网络互通，做媒体转换'], ['Gatekeeper', '网守', '地址解析、带宽管理、接入控制'], ['MCU', '多点控制单元', '多点会议的音视频混合与切换']]) },
      { id: 'proto', num: '04', title: '协议族分工', en: 'Protocol Suite', intro: 'H.323 由多个协议协同完成一次通话。', table: T(['协议', '用途'], [['H.225.0 RAS', '终端与网守的注册、接纳、状态'], ['H.225.0 Q.931', '呼叫建立与释放信令'], ['H.245', '能力交换、主从决定、逻辑通道控制'], ['RTP / RTCP', '媒体传输与质量反馈']]) },
      { id: 'flow', num: '05', title: '一次呼叫的建立', en: 'Call Flow', intro: '从注册到通话，H.323 有严格的多阶段流程。', callout: { title: '与 H.225 / H.245 页的关系', text: '本站的 H.225 页聚焦 Q.931 呼叫控制报文与 H.245 能力交换消息；本页从框架整体视角讲解网元分工与协议族协作。想深入某类报文，可从下方相关协议跳转。' }, table: T(['阶段', '协议', '动作'], [['1 注册', 'RAS', '终端向网守 RRQ，取得 RCF'], ['2 接入', 'RAS', 'ARQ 请求带宽与接纳'], ['3 呼叫', 'Q.931', 'SETUP / CONNECT 建立呼叫'], ['4 协商', 'H.245', '能力交换、打开逻辑通道'], ['5 通话', 'RTP / RTCP', '传输媒体并监控质量'], ['6 释放', 'H.245 / Q.931', '关闭通道、结束呼叫']]) },
      { id: 'compare', num: '06', title: '与 SIP 的对比', en: 'vs SIP', intro: 'H.323 与 SIP 是 VoIP 的两大信令体系。', table: T(['维度', 'H.323', 'SIP'], [['组织', 'ITU-T', 'IETF'], ['报文', 'ASN.1 二进制', '文本，类似 HTTP'], ['架构', '网守集中管理', '分布式，无中心'], ['复杂度', '高，功能完备', '轻量，易扩展'], ['现状', '传统视频会议/专网', '互联网 VoIP 主流']]) }
    ],
    relatedNum: '07',
    related: REL([['H.225', 'H.225 · 呼叫信令与 H.245', 0], ['SIP', 'SIP · 另一套 VoIP 信令', 1], ['RTP', 'RTP · 媒体承载', 2], ['SDP', 'SDP · 媒体描述', 3]]),
    reference: 'ITU-T H.323 · H.225.0 · H.245'
  },

  {
    file: 'mgcp.html', abbr: 'MGCP', titleCn: '媒体网关控制协议',
    eyebrow: 'Media Gateway Control Protocol · RFC 2705',
    crumb: 'VOIP / LAYER 7 / MGCP',
    tagline: '用瘦客户端模型让呼叫控制与媒体处理分离，媒体网关只做转换，智能集中在呼叫代理上。',
    facts: [['协议族', 'VoIP / 网关控制'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 2705'], ['传输', 'UDP 2427'], ['报文', '文本命令 + 响应码'], ['模型', '端点 + 连接']],
    overview: {
      paras: [
        'MGCP 是 IETF 的媒体网关控制协议，采用“瘦网关、胖控制器”的架构：媒体网关（MG）只负责媒体格式的转换与传送，所有呼叫控制逻辑由外部的呼叫代理（CA / MGC）集中处理。',
        '协议用文本报文：呼叫代理向网关发送命令（如 CRCX 创建连接、MDCX 修改连接、DLCX 删除连接），网关执行后用响应码确认。它用端点（Endpoint）标识物理或逻辑端口，用连接（Connection）把端点关联起来。'
      ],
      callout: { title: '为什么从 SIP 页拆出', text: 'MGCP 是控制器—网关之间的主从协议，报文是命令—响应文本；SIP 是对等的用户信令协议，报文是对话式请求—响应。两者在 VoIP 架构中处于不同接口（呼叫控制层 vs 用户接入层），协议角色与格式都不同。' }
    },
    format: {
      title: 'MGCP 命令报文', en: 'MGCP Command',
      intro: 'MGCP 报文由命令行与参数行组成，命令指定端点与事务 ID，参数携带连接与媒体信息。',
      diagramTitle: 'MGCP COMMAND · VERB / ENDPOINT / TXID / PARAMS',
      diagramSub: '命令 · 端点 · 事务号 · 参数',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '命令动词'], [1, '端点'], [2, '事务 ID'], [3, '参数'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['verb', 'Verb', '文本', 10, 0], ['endpoint', 'Endpoint Name', '文本', 12, 1], ['txid', 'Transaction ID', '整数', 10, 2]]),
        R([['param1', 'Parameter Name', '文本', 12, 3], ['param2', 'Parameter Value', '文本', 20, 3]])
      ]
    },
    fields: [
      F(['verb', 'Verb', '命令动词', '文本', '命令行', 0, '命令动词：EPCF 端点配置、CRCX 创建连接、MDCX 修改连接、DLCX 删除连接、RQNT 请求通知、NTFY 通知、AUEP 审计端点。', 'CRCX / MDCX / DLCX', '操作类型']),
      F(['endpoint', 'Endpoint Name', '端点名', '文本', '命令行', 1, '目标端点名称，如 aaln/1@gw.example.com，标识网关上的物理或逻辑端口。', '端点@网关', '操作对象']),
      F(['txid', 'Transaction ID', '事务标识', '整数', '命令行', 2, '事务 ID，命令与响应使用相同 ID 配对，并用于检测重复。', '整数', '请求响应配对']),
      F(['param1', 'Parameter Name', '参数名', '文本', '参数行', 3, '参数名，如 C: 连接 ID、M: 媒体描述、R:  ringing 信号、L: 本地连接选项。', 'C / M / R / L', '参数类型']),
      F(['param2', 'Parameter Value', '参数值', '文本', '参数行', 3, '参数对应的值，例如 SDP 格式的媒体描述或信号列表。', '文本 / SDP', '参数内容'])
    ],
    sections: [
      { id: 'model', num: '03', title: '瘦网关架构', en: 'Thin Gateway', intro: 'MGCP 把智能从网关移到控制器，网关只做媒体处理。', table: T(['组件', '名称', '职责'], [['MG', '媒体网关', '终结媒体流、做编解码与 PSTN 接口'], ['MGC / CA', '媒体网关控制器 / 呼叫代理', '集中处理呼叫控制逻辑'], ['Endpoint', '端点', '网关上的物理/逻辑媒体端口'], ['Connection', '连接', '两个端点之间的媒体通道']]) },
      { id: 'verbs', num: '04', title: '常用命令', en: 'Commands', intro: 'MGCP 用少量命令完成连接生命周期管理。', table: T(['命令', '含义'], [['CRCX', '创建连接并分配连接 ID'], ['MDCX', '修改已建立连接的参数'], ['DLCX', '删除连接，释放资源'], ['RQNT', '请求网关监测事件并通知'], ['NTFY', '网关上报检测到的事件'], ['AUEP / AUCX', '审计端点/连接状态']]) },
      { id: 'compare', num: '05', title: '与 H.248 / SIP 的关系', en: 'Comparison', intro: 'MGCP 与 H.248 同为网关控制协议，SIP 则是用户信令。', callout: { title: 'MGCP 与 H.248 的演进', text: 'H.248/Megaco 是 IETF 与 ITU-T 在 MGCP 基础上联合开发的后继协议，模型更通用（用 Context / Termination 取代 Endpoint / Connection），支持文本和二进制两种编码，能力更强。' }, table: T(['维度', 'MGCP', 'H.248', 'SIP'], [['定位', '网关控制', '网关控制（更通用）', '用户信令'], ['模型', '端点 / 连接', '上下文 / 终止点', '对话 / 事务'], ['编码', '文本', '文本 / ASN.1', '文本']]) }
    ],
    relatedNum: '06',
    related: REL([['H.248', 'H.248 · 后继网关控制协议', 0], ['H.323', 'H.323 · 另一套 VoIP 体系', 1], ['SIP', 'SIP · 用户信令', 2], ['SDP', 'SDP · 媒体描述', 3]]),
    reference: 'RFC 2705 · RFC 2805'
  },

  {
    file: 'h248.html', abbr: 'H.248', titleCn: 'Megaco 媒体网关控制',
    eyebrow: 'Megaco / H.248 · RFC 3525 · ITU-T H.248',
    crumb: 'VOIP / LAYER 7 / H.248',
    tagline: 'MGCP 的后继，用上下文与终止点模型统一描述媒体网关连接，支持文本与二进制两种编码。',
    facts: [['协议族', 'VoIP / 网关控制'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 3525 / ITU-T H.248'], ['传输', 'UDP / TCP（3525 等）'], ['编码', '文本 / ASN.1 BER'], ['模型', 'Context + Termination']],
    overview: {
      paras: [
        'H.248（又称 Megaco）是 IETF 与 ITU-T 联合制定的媒体网关控制协议，用于媒体网关控制器（MGC）控制媒体网关（MG）。它是 MGCP 的演进，抽象更通用、能力更完整。',
        '核心模型是“上下文（Context）”与“终止点（Termination）”：终止点是媒体流的源或宿（如一个时隙或一个 RTP 流），上下文是一组终止点的关联关系。通过对终止点执行 Add / Subtract / Modify 等命令，控制器精确操控媒体连接。'
      ],
      callout: { title: '为什么从 SIP 页拆出', text: 'H.248 是 MGC 与 MG 之间的网关控制协议，用事务—上下文—命令的层次结构与专有编码；SIP 是端到端用户信令。二者角色、报文结构与交互模型都不同，仅同属 VoIP 领域。' }
    },
    format: {
      title: 'H.248 事务与命令', en: 'H.248 Transaction',
      intro: '一个事务包含事务 ID 与若干动作（Action），每个动作针对一个上下文执行命令。',
      diagramTitle: 'H.248 TRANSACTION · TXID / CONTEXT / COMMAND / TERMINATION',
      diagramSub: '事务号 · 上下文 · 命令 · 终止点',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '事务'], [1, '上下文'], [2, '命令'], [3, '终止点'], [4, '描述符'], [5, '保留']]),
      rows: [
        R([['txid', 'Transaction ID', '整数', 10, 0], ['ctxid', 'Context ID', '整数', 10, 1], ['cmd', 'Command', '枚举', 12, 2]]),
        R([['termid', 'Termination ID', '标识', 12, 3], ['desc', 'Descriptors', 'ASN.1/文本', 20, 4]])
      ]
    },
    fields: [
      F(['txid', 'Transaction ID', '事务标识', '整数', '事务', 0, '事务 ID，命令与应答配对；事务可包含多个 Action，一次下发多个上下文的操作。', '整数', '请求响应配对']),
      F(['ctxid', 'Context ID', '上下文标识', '整数', '动作', 1, '上下文 ID，标识一组被关联的终止点；特殊值 ALL / CHOOSE 用于批量操作。', '整数 / ALL', '媒体关联组']),
      F(['cmd', 'Command', '命令', '枚举', '动作', 2, '命令类型：Add 加入终止点、Subtract 移除、Modify 修改、Move 移动、AuditValue 查询值、AuditCapabilities 查询能力、Notify 通知。', 'Add / Subtract / Modify', '操作类型']),
      F(['termid', 'Termination ID', '终止点标识', '标识', '动作', 3, '终止点 ID，标识媒体流的源或宿，如物理时隙或 RTP 流。', '终止点 ID', '媒体端点']),
      F(['desc', 'Descriptors', '描述符', 'ASN.1/文本', '动作', 4, '描述符携带命令的细节参数，如 Media（媒体）、Modem、Events、Signals、DigitMap 等。', 'Media / Events / Signals', '参数集合'])
    ],
    sections: [
      { id: 'model', num: '03', title: '上下文与终止点', en: 'Context & Termination', intro: 'H.248 用两个核心抽象统一描述媒体连接。', table: T(['概念', '含义', '示例'], [['Termination', '媒体流的源或宿', '一个 RTP 流 / 一个 PSTN 时隙'], ['Context', '终止点之间的关联', '一次通话把两个终止点放入同一上下文'], ['Null Context', '未关联的终止点', '等待加入连接的空闲端点'], ['Descriptor', '命令的详细参数', 'Media 描述编解码与地址']]) },
      { id: 'cmd', num: '04', title: '命令集', en: 'Commands', intro: '控制器用一组命令操纵上下文内的终止点。', table: T(['命令', '作用'], [['Add', '向上下文加入终止点'], ['Subtract', '从上下文移除终止点'], ['Modify', '修改终止点属性/事件'], ['Move', '把终止点移到另一上下文'], ['Notify', '网关上报事件'], ['AuditValue / AuditCapabilities', '查询当前值 / 能力']]) },
      { id: 'encap', num: '05', title: '两种编码', en: 'Encodings', intro: 'H.248 同时定义文本与二进制编码，适应不同实现。', callout: { title: '文本还是二进制', text: '文本编码（文本形式的命令与描述符）可读、易调试，适合控制面路径带宽充足的设备间通信；ASN.1 BER 二进制编码紧凑，适合资源受限或大批量网关场景。两者语义等价。' }, table: T(['编码', '特点', '适用'], [['文本', '可读、易调试', '开发调试、带宽充足'], ['ASN.1 BER', '紧凑、解析快', '大规模部署、受限设备']]) }
    ],
    relatedNum: '06',
    related: REL([['MGCP', 'MGCP · 前身协议', 0], ['H.323', 'H.323 · 另一套 VoIP 体系', 1], ['SIP', 'SIP · 用户信令', 2], ['SDP', 'SDP · 媒体描述', 3]]),
    reference: 'RFC 3525 · ITU-T H.248.1'
  },

  {
    file: 't38.html', abbr: 'T.38', titleCn: 'IP 传真协议',
    eyebrow: 'T.38 Real-time Facsimile over IP · ITU-T',
    crumb: 'VOIP / LAYER 7 / T.38',
    tagline: '把传统传真信号数字化后经 IP 实时传输，用冗余纠错对抗丢包，让传真穿过 VoIP 网络。',
    facts: [['协议族', 'VoIP / 传真'], ['OSI 层次', '第 7 层'], ['标准', 'ITU-T T.38'], ['传输', 'UDP + UDPTL'], ['载荷', 'IFP 传真数据包'], ['纠错', '冗余 / FEC']],
    overview: {
      paras: [
        'T.38 是 ITU-T 定义的在 IP 网络上实时传输传真的方法。它把调制解调器的传真信号在网关处解调为数字数据（IFP，Internet Facsimile Protocol 包），经 IP 传输到对端网关再重新调制。',
        '由于 UDP 会丢包，T.38 在 UDPTL 层引入冗余与前向纠错：每个 IFP 包可携带前面若干包的副本，接收端用冗余恢复丢失的数据，保证传真这种对丢包敏感的业务可靠传输。'
      ],
      callout: { title: '为什么从 SIP 页拆出', text: 'SIP 负责建立包括传真在内的多媒体会话，但 T.38 是传真数据本身的编码与传输协议（UDPTL + IFP + 冗余机制），属于会话建立之后的数据面，有自己的报文格式与纠错逻辑。' }
    },
    format: {
      title: 'T.38 / UDPTL 数据包', en: 'T.38 UDPTL Packet',
      intro: 'UDPTL 载荷由主 IFP 包、冗余副本与可选纠错字段组成，用序列号与分块号组织。',
      diagramTitle: 'T.38 UDPTL · SEQ / PRIMARY IFP / REDUNDANCY / FEC',
      diagramSub: '序列号 · 主数据 · 冗余副本 · 前向纠错',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '序列号'], [1, '主 IFP'], [2, '冗余'], [3, 'FEC'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['seq', 'Sequence', '16 bit', 8, 0], ['primary', 'Primary IFP', '变长', 14, 1], ['redundancy', 'Redundancy', '变长', 10, 2]]),
        R([['fec', 'FEC', '变长', 14, 3], ['span', 'Span / Count', '8 bit', 18, 0]])
      ]
    },
    fields: [
      F(['seq', 'Sequence', '序列号', '16 bit', 'UDPTL 头', 0, 'UDPTL 包序列号，接收端据此检测丢包与排序。', '16 bit', '丢包检测']),
      F(['primary', 'Primary IFP', '主 IFP 包', '变长', '载荷', 1, '当前的传真数据包，携带解调后的数字传真数据（如 HDLC 帧或比特流）。', 'IFP 数据', '当前传真数据']),
      F(['redundancy', 'Redundancy', '冗余副本', '变长', '载荷', 2, '携带之前若干 IFP 包的副本，主包丢失时可用冗余恢复。', '历史包副本', '抗丢包']),
      F(['fec', 'FEC', '前向纠错', '变长', '载荷', 3, '可选的纠错字段，用异或等算法对一组包生成校验，增强恢复能力。', '纠错数据', '增强恢复']),
      F(['span', 'Span / Count', '跨度 / 计数', '8 bit', 'UDPTL 头', 0, '描述冗余包的跨度与数量，指导接收端如何解析 redundancy 区。', '8 bit', '解析冗余'])
    ],
    sections: [
      { id: 'how', num: '03', title: '工作原理', en: 'How It Works', intro: 'T.38 在网关处把传真信号数字化，避开 VoIP 上直接传音频传真的问题。', table: T(['步骤', '动作'], [['1', '发送网关把传真调制信号解调为数字 IFP 数据'], ['2', '封装为 UDPTL 包经 UDP 发送'], ['3', '接收网关校验/纠错，还原 IFP 数据'], ['4', '重新调制成传真信号送给对端传真机']]) },
      { id: 'redundancy', num: '04', title: '抗丢包机制', en: 'Anti-loss', intro: '传真对丢包极敏感，T.38 用冗余与 FEC 换取可靠性。', callout: { title: '为什么不用 TCP', text: '传真要求实时性，TCP 重传带来的延迟会破坏传真时序。T.38 选择 UDP + 冗余：宁可多发几份旧数据，也不等待重传。这体现了实时业务“以带宽换延迟”的典型取舍。' }, table: T(['机制', '做法', '代价'], [['冗余副本', '每包附带前 N 个包的副本', '带宽增加'], ['FEC', '对一组包做异或校验', '计算与带宽开销'], ['序列号', '检测丢包与排序', '少量头部开销']]) },
      { id: 'modes', num: '05', title: '传输模式', en: 'Modes', intro: 'T.38 支持实时与存储转发两种模式。', table: T(['模式', '特点', '适用'], [['实时模式', '低延迟，边收边传', '网络条件好的实时传真'], ['存储转发', '先完整接收再传输', '网络不稳、非实时场景'], ['一句话传真', '强制回落到 T.38', '双方都支持 T.38 时']]) }
    ],
    relatedNum: '06',
    related: REL([['SIP', 'SIP · 建立传真会话', 0], ['H.323', 'H.323 · 视频会议体系', 1], ['RTP', 'RTP · 媒体传输对比', 2], ['UDP', 'UDP · 承载协议', 3]]),
    reference: 'ITU-T T.38 · RFC 4000'
  },

  {
    file: 'sdp.html', abbr: 'SDP', titleCn: '会话描述协议',
    eyebrow: 'Session Description Protocol · RFC 4566',
    crumb: 'VOIP / LAYER 7 / SDP',
    tagline: '用简洁的文本行描述多媒体会话的媒体类型、编解码与传输地址，是 SIP 与 WebRTC 的通用“媒价协商语言”。',
    facts: [['协议族', 'VoIP / 会话描述'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 4566'], ['格式', '文本 key=value 行'], ['承载', 'SIP / HTTP / WebRTC'], ['编码', 'UTF-8']],
    overview: {
      paras: [
        'SDP 是一种会话描述格式，而不是传输协议。它用一系列 `<type>=<value>` 文本行描述会话的元信息、媒体组成、编解码器、传输地址与网络带宽，供通信双方协商媒体参数。',
        'SDP 分为会话级（v=、o=、s=、c=、t=）与媒体级（m= 及其 a= 属性）两部分。它本身不负责传输，而是被 SIP、WebRTC、RTSP 等协议携带，是多媒体协商的通用语言。'
      ],
      callout: { title: '为什么从 SIP 页拆出', text: 'SDP 是独立的会话描述格式（RFC 4566），被 SIP、WebRTC、RTSP 等多种协议复用；SIP 只是它的承载者之一。把 SDP 当作 SIP 的别名会掩盖它作为通用媒体描述语言的独立地位。' }
    },
    format: {
      title: 'SDP 报文结构', en: 'SDP Session Description',
      intro: 'SDP 由会话级字段与若干媒体描述块组成，每行一个类型字母加等号与值。',
      diagramTitle: 'SDP · v / o / s / c / t / m / a LINES',
      diagramSub: '版本 · 发起者 · 会话名 · 连接 · 时间 · 媒体 · 属性',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '会话级'], [1, '连接信息'], [2, '媒体级'], [3, '属性'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['v', 'v=', '版本', 6, 0], ['o', 'o=', '发起者', 8, 0], ['s', 's=', '会话名', 8, 0], ['t', 't=', '时间', 10, 0]]),
        R([['c', 'c=', '连接', 10, 1], ['m', 'm=', '媒体', 12, 2], ['a', 'a=', '属性', 10, 3]])
      ]
    },
    fields: [
      F(['v', 'v=', '协议版本', '文本行', '会话级', 0, 'SDP 版本，当前固定为 v=0。', 'v=0', '固定值']),
      F(['o', 'o=', '发起者', '文本行', '会话级', 0, '会话发起者标识与会话版本，格式 o=<username> <sess-id> <sess-version> <nettype> <addrtype> <unicast-address>。', '用户名+ID+版本', '唯一标识会话']),
      F(['s', 's=', '会话名', '文本行', '会话级', 0, '会话名称，必须存在，可为 - 表示无名称。', '文本', '会话标识']),
      F(['t', 't=', '时间', '文本行', '会话级', 0, '会话的起止时间（NTP 时间戳），0 0 表示永久会话。', '开始 结束', '有效期']),
      F(['c', 'c=', '连接信息', '文本行', '会话级', 1, '连接地址信息：网络类型、地址类型与地址，如 c=IN IP4 192.0.2.1，可在会话级或媒体级出现。', 'IN IP4 地址', '传输地址']),
      F(['m', 'm=', '媒体描述', '文本行', '媒体级', 2, '媒体行：m=<media> <port> <proto> <fmt>，如 m=audio 49170 RTP/AVP 0，描述一种媒体流及其格式列表。', 'audio/video + 端口', '媒体流定义']),
      F(['a', 'a=', '属性', '文本行', '媒体级', 3, '属性行扩展会话或媒体信息，如 a=rtpmap、a=sendrecv、a=fingerprint（WebRTC）、a=candidate（ICE）。', 'rtpmap / candidate', '扩展参数'])
    ],
    sections: [
      { id: 'struct', num: '03', title: '会话级与媒体级', en: 'Structure', intro: 'SDP 用缩进层级组织：会话级字段在前，媒体描述跟随其后并继承会话级设置。', table: T(['级别', '字段', '作用范围'], [['会话级', 'v o s c t', '整个会话，作为媒体级默认值'], ['媒体级', 'm 及其后 a c', '仅该媒体流，可覆盖会话级']]) },
      { id: 'example', num: '04', title: '一个简单示例', en: 'Example', intro: '一段音频会话的 SDP 片段。', table: T(['行', '含义'], [['v=0', 'SDP 版本 0'], ['o=alice 2890844526 2890844526 IN IP4 192.0.2.1', '发起者与地址'], ['s=Call', '会话名'], ['c=IN IP4 192.0.2.1', '媒体地址'], ['t=0 0', '永久会话'], ['m=audio 49170 RTP/AVP 0', '音频流，RTP，PCMU 编码']]) },
      { id: 'usage', num: '05', title: '使用场景', en: 'Usage', intro: 'SDP 是多种多媒体协议的共同协商语言。', callout: { title: '只描述，不传输', text: 'SDP 不建立连接、不传输媒体，它只是“描述”。实际的会话控制由 SIP/WebRTC 完成，媒体由 RTP/SRTP 传输。这种“描述与控制分离”让 SDP 能被多种协议复用。' }, table: T(['协议', '如何使用 SDP'], [['SIP', '在 INVITE 的 body 中携带，协商媒体'], ['WebRTC', 'Offer/Answer 交换，配合 ICE 候选'], ['RTSP', 'DESCRIBE 响应中返回媒体描述']]) }
    ],
    relatedNum: '06',
    related: REL([['SIP', 'SIP · 主要承载协议', 0], ['WebRTC', 'WebRTC · Offer/Answer 协商', 1], ['RTP', 'RTP · 描述的媒体承载', 2], ['H.323', 'H.323 · 另一套 VoIP 体系', 3]]),
    reference: 'RFC 4566 · RFC 3264 (Offer/Answer)'
  }
];

PAGES.forEach(p => {
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  if (typeof p.format.intro === 'string') p.format.intro = [p.format.intro];
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
