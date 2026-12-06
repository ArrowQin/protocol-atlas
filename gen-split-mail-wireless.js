/* 不合理别名拆分 · 批 2：邮件 / 无线 / 接入
 * POP3 / IMAP / Bluetooth / NFC / OpenVPN / SFTP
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
    file: 'pop3.html', abbr: 'POP3', titleCn: '邮局协议第 3 版',
    eyebrow: 'Post Office Protocol v3 · RFC 1935',
    crumb: 'TCP/IP / LAYER 7 / POP3',
    tagline: '把邮件从服务器拉取到本地客户端的简单协议，用三个状态阶段完成取信，设计追求极简。',
    facts: [['协议族', 'TCP/IP · 邮件'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 1935'], ['端口', 'TCP 110 / 995(TLS)'], ['报文', '命令行 + +OK/-ERR'], ['模式', '下载并删除 / 保留']],
    overview: {
      paras: [
        'POP3 是邮件获取协议，让客户端从服务器把邮件取到本地。它基于 TCP，采用简单的请求—响应模型：客户端发命令，服务器用 +OK 或 -ERR 应答。',
        'POP3 会话经历三个状态：授权（USER/PASS 登录）、事务（LIST/RETR/DELE 等操作邮件）、更新（QUIT 时提交删除）。它的设计目标是尽可能简单，因此不保存服务器端状态、不支持在服务器上管理文件夹。'
      ],
      callout: { title: '为什么从 SMTP 页拆出', text: 'SMTP 负责“发送”邮件（推），POP3 负责“收取”邮件（拉），方向相反、报文体系完全不同。SMTP 用状态码 + 邮件信封，POP3 用命令 + +OK/-ERR。两者只是同属邮件生态，不是同一协议的不同模式。' }
    },
    format: {
      title: 'POP3 命令与响应', en: 'POP3 Command & Response',
      intro: 'POP3 报文是单行文本命令与单行状态响应；RETR 等命令后可跟多行邮件内容。',
      diagramTitle: 'POP3 SESSION · COMMAND / ARG / STATUS / INFO',
      diagramSub: '命令 · 参数 · 状态 · 响应信息',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '命令'], [1, '参数'], [2, '状态'], [3, '信息'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['cmd', 'Command', '文本', 10, 0], ['arg', 'Argument', '文本', 12, 1], ['crlf', 'CRLF', '2 B', 10, 0]]),
        R([['status', '+OK / -ERR', '状态', 12, 2], ['info', 'Info / Data', '文本', 20, 3]])
      ]
    },
    fields: [
      F(['cmd', 'Command', '命令', '文本', '命令', 0, 'POP3 命令：USER、PASS、STAT、LIST、RETR、DELE、NOOP、RSET、QUIT、APOP、TOP、UIDL。', 'RETR / DELE / QUIT', '操作类型']),
      F(['arg', 'Argument', '参数', '文本', '命令', 1, '命令参数，如报文编号或用户名；部分命令无参数。', '报文号 / 用户名', '可选参数']),
      F(['crlf', 'CRLF', '行结束', '2 B', '命令', 0, '命令行以 CRLF（回车换行）结束。', '\\r\\n', '行结束符']),
      F(['status', '+OK / -ERR', '状态指示', '文本', '响应', 2, '响应首字符：+OK 表示成功，-ERR 表示失败，其后可跟说明文本。', '+OK / -ERR', '成功或失败']),
      F(['info', 'Info / Data', '响应信息', '文本', '响应', 3, '状态后的说明信息；STAT/LIST 返回统计，RETR 后跟多行邮件内容，以单行句点结束。', '统计 / 邮件正文', '响应内容'])
    ],
    sections: [
      { id: 'states', num: '03', title: '三个会话状态', en: 'Session States', intro: 'POP3 会话严格按授权—事务—更新三阶段推进。', table: T(['状态', '可用命令', '说明'], [['授权 AUTHORIZATION', 'USER / PASS / APOP / QUIT', '验证用户身份'], ['事务 TRANSACTION', 'STAT / LIST / RETR / DELE / NOOP / RSET / UIDL / TOP', '查询与操作邮件'], ['更新 UPDATE', 'QUIT', '提交删除，结束会话']]) },
      { id: 'cmd', num: '04', title: '核心命令', en: 'Commands', intro: 'POP3 用少量命令完成取信。', table: T(['命令', '作用'], [['USER / PASS', '提交用户名与口令'], ['STAT', '查询邮件数量与总大小'], ['LIST [n]', '列出邮件或某封的大小'], ['RETR n', '取回第 n 封邮件全文'], ['DELE n', '标记第 n 封待删除'], ['UIDL', '取邮件唯一标识，支持本地去重']]) },
      { id: 'mode', num: '05', title: '下载模式与安全', en: 'Modes & Security', intro: 'POP3 默认下载后删除，也可配置为保留副本。', callout: { title: 'POP3 与 IMAP 的差异', text: 'POP3 把邮件下载到本地，通常不保留服务器状态，适合单设备访问；IMAP 在服务器端管理邮箱并同步状态，适合多设备。POP3 原版明文传输口令，应配合 SSL/TLS（POP3S，端口 995）或 STLS 使用。' }, table: T(['方面', 'POP3', 'IMAP'], [['邮件存放', '下载到本地', '保留在服务器'], ['多设备同步', '弱', '强'], ['服务器 folders', '不支持', '支持'], ['典型端口', '110 / 995', '143 / 993']]) }
    ],
    relatedNum: '06',
    related: REL([['IMAP', 'IMAP · 服务器端邮箱管理', 0], ['SMTP', 'SMTP · 邮件发送', 1], ['TLS', 'TLS · POP3S 加密', 2], ['DNS', 'DNS · MX 邮件路由', 3]]),
    reference: 'RFC 1935 · RFC 2595 (STLS)'
  },

  {
    file: 'imap.html', abbr: 'IMAP', titleCn: '互联网消息访问协议',
    eyebrow: 'Internet Message Access Protocol v4 · RFC 3501',
    crumb: 'TCP/IP / LAYER 7 / IMAP',
    tagline: '在服务器端管理邮箱并同步状态的邮件访问协议，让多设备看到一致的邮箱视图。',
    facts: [['协议族', 'TCP/IP · 邮件'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 3501 (IMAP4rev1)'], ['端口', 'TCP 143 / 993(TLS)'], ['报文', '带标签命令 + 状态响应'], ['特性', '服务器文件夹 / 标志 / 搜索']],
    overview: {
      paras: [
        'IMAP 是比 POP3 更强大的邮件访问协议。它把邮件保留在服务器上，客户端通过命令查询、读取、标记和管理邮件，服务器维护邮箱状态并同步到所有设备。',
        'IMAP 命令带一个标签（tag），响应也带相同标签并附带状态（OK/NO/BAD），支持流水线操作。它引入了文件夹层次、邮件标志（已读/已答/标记）、服务器端搜索与部分获取（只取正文片段或附件的一部分），非常适合移动与多设备场景。'
      ],
      callout: { title: '为什么从 SMTP 页拆出', text: 'SMTP 是邮件传输协议（发送和中继），IMAP 是邮箱访问协议（读取与管理）。IMAP 有独立的命令语法、状态机与邮箱数据模型（RFC 3501），与 SMTP 的信封—数据模型完全不同，只是同属邮件系统。' }
    },
    format: {
      title: 'IMAP 命令与响应', en: 'IMAP Command & Response',
      intro: 'IMAP 命令以标签开头，后跟命令与参数；服务器响应带相同标签、状态与结果数据。',
      diagramTitle: 'IMAP · TAG / COMMAND / ARG / STATUS / DATA',
      diagramSub: '标签 · 命令 · 参数 · 状态 · 数据',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '标签'], [1, '命令'], [2, '参数'], [3, '状态'], [4, '数据'], [5, '保留']]),
      rows: [
        R([['tag', 'Tag', '文本', 8, 0], ['cmd', 'Command', '文本', 12, 1], ['arg', 'Arguments', '文本', 12, 2]]),
        R([['status', 'OK / NO / BAD', '状态', 12, 3], ['data', 'Untagged Data', '文本', 20, 4]])
      ]
    },
    fields: [
      F(['tag', 'Tag', '命令标签', '文本', '命令', 0, '每条命令的唯一标签（如 A001），响应携带相同标签以配对；* 开头为未标记响应。', 'A001 等', '请求响应配对']),
      F(['cmd', 'Command', '命令', '文本', '命令', 1, 'IMAP 命令：LOGIN、SELECT、EXAMINE、FETCH、STORE、SEARCH、COPY、APPEND、EXPUNGE、LIST、LOGOUT。', 'FETCH / STORE / SEARCH', '操作类型']),
      F(['arg', 'Arguments', '参数', '文本', '命令', 2, '命令参数，如邮箱名、报文序号集、要抓取的字段（BODY[]、FLAGS）等。', '邮箱 / 序号集', '操作对象']),
      F(['status', 'OK / NO / BAD', '完成状态', '文本', '响应', 3, '带标签的完成结果：OK 成功、NO 操作失败、BAD 命令语法错误。', 'OK / NO / BAD', '执行结果']),
      F(['data', 'Untagged Data', '未标记数据', '文本', '响应', 4, '以 * 开头的响应，携带邮箱状态、邮件数据等，如 * EXISTS、* FETCH。', '* EXISTS / FETCH', '服务器数据'])
    ],
    sections: [
      { id: 'model', num: '03', title: '邮箱数据模型', en: 'Mailbox Model', intro: 'IMAP 把邮箱建模为服务器上的邮件集合与状态。', table: T(['概念', '说明'], [['Mailbox', '邮箱，通常对应一个文件夹，可嵌套'], ['Message', '邮件，有唯一 UID 与序号'], ['Flags', '标志：\\Seen、\\Answered、\\Flagged、\\Deleted、\\Draft'], ['UID', '稳定唯一的邮件标识，跨会话不变']]) },
      { id: 'states', num: '04', title: '会话状态', en: 'Session States', intro: 'IMAP 连接根据所选邮箱处于不同状态。', table: T(['状态', '说明'], [['未认证 Not Authenticated', '连接建立，尚未登录'], ['已认证 Authenticated', '登录成功，未选邮箱'], ['已选中 Selected', '已 SELECT 某邮箱，可操作邮件'], ['登出 Logout', '会话结束']]) },
      { id: 'cmd', num: '05', title: '核心命令', en: 'Commands', intro: 'IMAP 的强项在于服务器端的查询与状态管理。', callout: { title: '部分获取节省带宽', text: 'IMAP 的 FETCH 可以只取邮件的某个部分（如 BODY[HEADER] 或某个 MIME 附件片段），客户端无需下载整封邮件就能显示列表或预览。这对移动网络与大附件场景至关重要。' }, table: T(['命令', '作用'], [['LOGIN / AUTHENTICATE', '认证登录'], ['SELECT / EXAMINE', '选择邮箱（读写 / 只读）'], ['FETCH', '按序号或 UID 取邮件或字段'], ['STORE', '修改邮件标志'], ['SEARCH', '服务器端按条件搜索'], ['UID', '以 UID 形式执行命令']]) }
    ],
    relatedNum: '06',
    related: REL([['POP3', 'POP3 · 下载式取信', 0], ['SMTP', 'SMTP · 邮件发送', 1], ['TLS', 'TLS · IMAPS 加密', 2], ['HTTP', 'HTTP · Webmail 承载', 3]]),
    reference: 'RFC 3501 · RFC 9051 (IMAP4rev2)'
  },

  {
    file: 'bluetooth.html', abbr: 'Bluetooth', titleCn: '蓝牙',
    eyebrow: 'Bluetooth · IEEE 802.15.1',
    crumb: 'TCP/IP / LAYER 1 / Bluetooth',
    tagline: '短距离无线通信技术，用跳频与低功耗设计连接耳机、键鼠与传感器等个人设备。',
    facts: [['协议族', 'TCP/IP · 短距无线'], ['OSI 层次', '第 1–2 层'], ['标准', 'IEEE 802.15.1'], ['频段', '2.4 GHz ISM'], ['版本', '经典 BR/EDR / 低功耗 BLE'], ['拓扑', '微微网（主/从）']],
    overview: {
      paras: [
        '蓝牙是工作在 2.4 GHz ISM 频段的短距离无线通信技术，用于个人设备间的连接。它采用跳频扩频（FHSS）抗干扰，以微微网（Piconet）组织设备：一个主设备最多连接七个从设备。',
        '蓝牙分两条路线：经典蓝牙（BR/EDR）面向音频与较高速率数据传输，协议栈含 L2CAP、RFCOMM、SDP；低功耗蓝牙（BLE）面向传感器与 IoT，用 GAP/GATT 模型，以极低功耗间歇工作。'
      ],
      callout: { title: '为什么从 Wi-Fi 页拆出', text: '蓝牙与 Wi-Fi 虽都工作在 2.4 GHz、都属于无线接入，但介质访问控制、协议栈、帧格式与拓扑完全不同：蓝牙用跳频 + 主从时分，Wi-Fi 用 CSMA/CA。蓝牙是独立完整的技术体系，不是 Wi-Fi 的一个变体。' }
    },
    format: {
      title: 'Bluetooth 基带帧', en: 'Bluetooth Baseband Packet',
      intro: '蓝牙基带包以接入码开头，后跟包头与载荷；不同物理链路类型对应不同包格式。',
      diagramTitle: 'BLUETOOTH PACKET · ACCESS CODE / HEADER / PAYLOAD',
      diagramSub: '接入码 · 包头 · 载荷',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '接入码'], [1, '包头'], [2, '载荷'], [3, '校验'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['access', 'Access Code', '72 bit', 12, 0], ['header', 'Packet Header', '54 bit', 10, 1]]),
        R([['payload', 'Payload', '变长', 16, 2], ['crc', 'CRC', '16 bit', 6, 3]])
      ]
    },
    fields: [
      F(['access', 'Access Code', '接入码', '72 bit', '基带', 0, '接入码用于同步与标识微微网，由 64 位训练序列 + 前导/尾码组成；主设备接入码标识该微微网。', '72 bit', '同步与组网']),
      F(['header', 'Packet Header', '包头', '54 bit', '基带', 1, '包头含从设备地址（3 bit）、包类型、流控位、确认位与头部纠错（HEC）。', '地址 + 类型 + 控制', '链路控制']),
      F(['payload', 'Payload', '载荷', '变长', '基带', 2, '载荷承载语音或数据，长度随包类型变化，可包含 L2CAP 帧或应用层数据。', '变长', '实际数据']),
      F(['crc', 'CRC', '帧校验', '16 bit', '基带', 3, '对载荷计算的 CRC，检测传输错误（部分控制包无 CRC）。', '16 bit', '差错检测'])
    ],
    sections: [
      { id: 'stack', num: '03', title: '协议栈', en: 'Protocol Stack', intro: '蓝牙协议栈从物理层到应用层分层清晰。', stack: [{ label: '物理', names: '2.4GHz 射频 · 跳频 · GFSK' }, { label: '基带', names: '链路控制 · 包格式 · 时分双工' }, { label: 'L2CAP', names: '逻辑链路控制与适配' }, { label: '上层', names: 'RFCOMM · SDP · ATT/GATT', focus: true }, { label: '应用', names: 'A2DP · HID · BLE Profile' }] },
      { id: 'classic', num: '04', title: '经典蓝牙与 BLE', en: 'BR/EDR vs BLE', intro: '两条路线面向不同场景，物理层与协议栈都有差异。', table: T(['维度', '经典 BR/EDR', '低功耗 BLE'], [['速率', '1–3 Mbps', '125 kbps – 2 Mbps'], ['功耗', '较高', '极低，纽扣电池可运行数月'], ['拓扑', '微微网 1:7', '星型，连接数更多'], ['协议', 'RFCOMM / SDP / A2DP', 'ATT / GATT'], ['用途', '音频、文件传输', '传感器、信标、可穿戴']]) },
      { id: 'app', num: '05', title: '典型应用', en: 'Profiles', intro: '蓝牙用 Profile 定义具体应用的行为规范。', callout: { title: 'Profile 保证互操作', text: '蓝牙设备要互通，不仅物理层兼容，还必须支持相同的 Profile（应用规范），如 A2DP 用于立体声音乐、HID 用于键鼠、HFP 用于免提通话。Profile 规定了设备角色、命令流程与数据格式。' }, table: T(['Profile', '用途'], [['A2DP', '高质量立体声音频'], ['HFP / HSP', '免提与耳机通话'], ['HID', '键盘、鼠标、游戏手柄'], ['PAN', '蓝牙个人局域网']]) }
    ],
    relatedNum: '06',
    related: REL([['Wi-Fi', 'Wi-Fi · 另一种短距无线', 0], ['NFC', 'NFC · 更短距通信', 1], ['Zigbee', 'Zigbee · IoT 无线对比', 2], ['USB', 'USB · 有线外设对比', 3]]),
    reference: 'IEEE 802.15.1 · Bluetooth Core Specification'
  },

  {
    file: 'nfc.html', abbr: 'NFC', titleCn: '近场通信',
    eyebrow: 'Near Field Communication · ISO/IEC 14443',
    crumb: 'TCP/IP / LAYER 1 / NFC',
    tagline: '工作在 13.56 MHz 的极短距通信技术，用电磁感应耦合实现刷卡、支付与设备碰一碰。',
    facts: [['协议族', 'TCP/IP · 短距无线'], ['OSI 层次', '第 1–2 层'], ['标准', 'ISO/IEC 14443 / NFC Forum'], ['频段', '13.56 MHz'], ['距离', '通常 < 10 cm'], ['模式', '读写 / 点对点 / 卡模拟']],
    overview: {
      paras: [
        'NFC 是基于 RFID 技术发展起来的极短距离无线通信技术，工作频率 13.56 MHz，通信距离通常在 10 厘米以内。它用电磁感应耦合，天然具有近距离、低速率、高安全性的特点。',
        'NFC 有三种工作模式：读写器模式（读标签）、点对点模式（两设备交换数据）、卡模拟模式（手机模拟成门禁卡或支付卡）。数据常以 NDEF（NFC Data Exchange Format）格式封装。'
      ],
      callout: { title: '为什么从 Wi-Fi 页拆出', text: 'NFC 用 13.56 MHz 与负载调制，通信距离厘米级，靠电磁耦合；Wi-Fi 用 2.4/5 GHz 无线电波，距离数十米。两者频段、耦合方式、协议栈与应用场景完全不同，只是都属于无线技术。' }
    },
    format: {
      title: 'ISO 14443A 帧 / NDEF 记录', en: 'NFC Frame & NDEF',
      intro: '底层用 ISO 14443A 帧传输，应用层数据常封装为 NDEF 记录（头 + 类型 + 长度 + 载荷）。',
      diagramTitle: 'NFC NDEF RECORD · MB/ME/CF/SR/IL/TNF / TYPE / LEN / PAYLOAD',
      diagramSub: '标志位 · 类型 · 载荷长度 · 载荷',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '标志'], [1, '类型'], [2, '长度'], [3, '载荷'], [4, 'ID'], [5, '保留']]),
      rows: [
        R([['flags', 'Header Flags', '位标志', 8, 0], ['tlen', 'Type Length', '8 bit', 8, 1], ['plen', 'Payload Length', '8/32 bit', 8, 2], ['il', 'ID Length', '8 bit', 8, 5]]),
        R([['type', 'Type', '变长', 14, 1], ['payload', 'Payload', '变长', 18, 3]])
      ]
    },
    fields: [
      F(['flags', 'Header Flags', '记录头标志', '位标志', 'NDEF', 0, '包含 MB（消息开始）、ME（消息结束）、CF（分块）、SR（短记录）、IL（含 ID）与 TNF（类型名格式）。', 'MB / ME / SR / TNF', '记录结构']),
      F(['tlen', 'Type Length', '类型长度', '8 bit', 'NDEF', 1, 'Type 字段的字节数。', '8 bit', '类型长度']),
      F(['plen', 'Payload Length', '载荷长度', '8/32 bit', 'NDEF', 2, '载荷字节数；SR=1 时用 1 字节，否则用 4 字节。', '1 或 4 字节', '载荷长度']),
      F(['il', 'ID Length', 'ID 长度', '8 bit', 'NDEF', 5, '当 IL=1 时存在，表示 ID 字段长度。', '8 bit', '可选 ID']),
      F(['type', 'Type', '类型', '变长', 'NDEF', 1, '由 TNF 解释的类型字段，如 text/plain、application/vnd.nfc 等 URI 或 MIME 类型。', 'MIME / URI', '载荷语义']),
      F(['payload', 'Payload', '载荷', '变长', 'NDEF', 3, '实际数据，如文本（含语言码 + UTF-8 文本）、URL、vCard 等。', '变长', '实际内容'])
    ],
    sections: [
      { id: 'modes', num: '03', title: '三种工作模式', en: 'Operating Modes', intro: 'NFC 按设备角色分为三种模式。', table: T(['模式', '说明', '典型应用'], [['读写器模式', '主动读取/写入 NFC 标签', '扫标签、读取海报'], ['点对点模式', '两设备交换 NDEF 消息', 'Android Beam、碰一碰'], ['卡模拟模式', '设备模拟成非接触卡', '移动支付、门禁卡']]) },
      { id: 'ndef', num: '04', title: 'NDEF 数据格式', en: 'NDEF', intro: 'NDEF 是 NFC 应用层的标准数据格式，由若干记录组成消息。', callout: { title: '短记录的优化', text: 'NDEF 用 SR 标志区分短记录：载荷小于 256 字节时长度字段只用 1 字节，否则用 4 字节。这种细节体现了 NFC 对传输效率与标签容量的精打细算。' }, table: T(['记录类型', 'TNF', '用途'], [['well-known', '0x01', '文本、URI 等常见类型'], ['media', '0x02', 'MIME 类型数据'], ['absolute URI', '0x03', '绝对 URI'], ['unknown', '0x05', '未知类型']]) },
      { id: 'secure', num: '05', title: '安全特性', en: 'Security', intro: '极短距离本身就带来天然的安全优势。', table: T(['特性', '意义'], [['距离限制', '<10 cm，难以远距离窃听'], ['电磁耦合', '需要靠近才能建立链路'], ['卡模拟 + SE', '配合安全元件存储支付凭证'], ['支付标准', 'Apple Pay / 银联云闪付等基于 NFC']]) }
    ],
    relatedNum: '06',
    related: REL([['Bluetooth', 'Bluetooth · 短距无线对比', 0], ['Wi-Fi', 'Wi-Fi · 无线局域网', 1], ['Zigbee', 'Zigbee · IoT 无线对比', 2], ['USB', 'USB · 有线外设对比', 3]]),
    reference: 'ISO/IEC 14443 · NFC Forum NDEF Specification'
  },

  {
    file: 'openvpn.html', abbr: 'OpenVPN', titleCn: '开放 VPN',
    eyebrow: 'OpenVPN · SSL/TLS VPN',
    crumb: 'VPN / LAYER 4 / OpenVPN',
    tagline: '基于 TLS 的开源 VPN，可在 TCP/UDP 上运行，以灵活的认证与配置成为应用最广泛的 SSL VPN。',
    facts: [['协议族', 'VPN / 安全'], ['OSI 层次', '第 2–4 层'], ['传输', 'UDP 1194 / TCP 443'], ['加密', 'TLS + 对称密码'], ['认证', '证书 / 用户名口令 / 双因素'], ['模式', 'TUN（三层）/ TAP（二层）']],
    overview: {
      paras: [
        'OpenVPN 是开源的 SSL/TLS VPN 实现，用 TLS 完成密钥交换与身份认证，用对称加密保护数据通道。它可在 UDP 或 TCP 上运行，能伪装成 HTTPS 流量（TCP 443），穿透防火墙能力强。',
        'OpenVPN 支持两种隧道模式：TUN 工作在网络层（路由 IP 包），TAP 工作在数据链路层（桥接以太网帧）。认证方式灵活，可用 PKI 证书、用户名口令、OTP 等多种组合。'
      ],
      callout: { title: '为什么从 WireGuard 页拆出', text: 'WireGuard 是极简的现代 VPN 协议，用 Noise 框架与固定密码套件，代码量小；OpenVPN 是基于 TLS 的成熟方案，认证方式丰富、配置灵活、可跑 TCP。两者的握手协议、数据包格式与设计哲学完全不同。' }
    },
    format: {
      title: 'OpenVPN 数据包头', en: 'OpenVPN Packet',
      intro: 'OpenVPN 数据通道包以操作码与密钥 ID 开头，后跟时间戳/IV、加密载荷与 HMAC。',
      diagramTitle: 'OPENVPN DATA · OPCODE / KEY-ID / IV / CIPHERTEXT / HMAC',
      diagramSub: '操作码 · 密钥号 · IV · 密文 · 认证码',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '操作码'], [1, '密钥 ID'], [2, 'IV'], [3, '密文'], [4, 'HMAC'], [5, '保留']]),
      rows: [
        R([['opcode', 'Opcode', '5 bit', 8, 0], ['keyid', 'Key ID', '3 bit', 8, 1], ['iv', 'IV / Time', '变长', 16, 2]]),
        R([['cipher', 'Ciphertext', '变长', 20, 3], ['hmac', 'HMAC', '变长', 12, 4]])
      ]
    },
    fields: [
      F(['opcode', 'Opcode', '操作码', '5 bit', '包头', 0, '数据包类型：P_DATA_V1/V2 数据、P_CONTROL 控制消息等，占首字节高 5 位。', 'P_DATA / P_CONTROL', '包类型']),
      F(['keyid', 'Key ID', '密钥编号', '3 bit', '包头', 1, '密钥 ID，占首字节低 3 位，支持多个密钥（如重协商期间的新旧密钥）。', '0–7', '密钥选择']),
      F(['iv', 'IV / Time', '初始化向量', '变长', '包头', 2, '加密用的初始化向量；部分模式含时间戳与包序号，用于抗重放。', 'IV + 序号', '加密与抗重放']),
      F(['cipher', 'Ciphertext', '密文', '变长', '载荷', 3, '加密后的隧道数据（IP 包或以太网帧），加密算法由 TLS 协商决定。', '加密载荷', '实际数据']),
      F(['hmac', 'HMAC', '消息认证码', '变长', '帧尾', 4, 'HMAC 校验密文完整性，防止篡改与伪造。', 'HMAC-SHA', '完整性校验'])
    ],
    sections: [
      { id: 'tls', num: '03', title: '控制通道与数据通道', en: 'Control & Data Channel', intro: 'OpenVPN 分离控制面与数据面。', table: T(['通道', '作用', '加密'], [['控制通道', 'TLS 握手、认证、密钥协商', 'TLS（证书）'], ['数据通道', '封装实际隧道流量', '对称加密（AES 等）+ HMAC']]) },
      { id: 'mode', num: '04', title: 'TUN 与 TAP', en: 'TUN vs TAP', intro: '两种模式决定 VPN 工作在哪一层。', callout: { title: '选 TUN 还是 TAP', text: 'TUN（路由模式）只传 IP 包，效率高、适合大多数远程访问；TAP（桥接模式）传完整以太网帧，能支持广播与二层协议（如 DHCP、NetBIOS），适合需要“像在本地局域网”的场景，但开销更大。' }, table: T(['模式', '层次', '承载', '特点'], [['TUN', '第 3 层', 'IP 包', '路由，效率高'], ['TAP', '第 2 层', '以太网帧', '桥接，支持广播']]) },
      { id: 'compare', num: '05', title: '与 WireGuard 对比', en: 'vs WireGuard', intro: 'OpenVPN 成熟灵活，WireGuard 简洁高效。', table: T(['维度', 'OpenVPN', 'WireGuard'], [['握手', 'TLS', 'Noise 框架'], ['密码套件', '可协商、丰富', '固定、现代'], ['代码量', '大', '小（易审计）'], ['传输', 'TCP / UDP', '仅 UDP'], ['认证', '证书 / 口令 / OTP', '公密钥']]) }
    ],
    relatedNum: '06',
    related: REL([['WireGuard', 'WireGuard · 现代 VPN 对比', 0], ['TLS', 'TLS · 控制通道加密', 1], ['IPsec', 'IPsec · 另一种 VPN 体系', 2], ['UDP', 'UDP · 数据承载', 3]]),
    reference: 'OpenVPN Protocol Specification · RFC 8446'
  },

  {
    file: 'sftp.html', abbr: 'SFTP', titleCn: 'SSH 文件传输协议',
    eyebrow: 'SSH File Transfer Protocol · RFC 4253',
    crumb: 'TCP/IP / LAYER 7 / SFTP',
    tagline: '基于 SSH 加密通道的交互式文件传输协议，单连接、支持断点续传与远程文件管理。',
    facts: [['协议族', 'TCP/IP · 文件传输'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 4253（SSH 承载）'], ['端口', 'TCP 22'], ['报文', 'length + type + id + payload'], ['通道', '复用 SSH 单连接']],
    overview: {
      paras: [
        'SFTP 是运行在 SSH 之上的文件传输协议。它借 SSH 的加密与认证建立安全通道，在此通道内用二进制报文完成文件读写、目录操作与权限管理。注意它与基于 FTP 的 FTPS 无关。',
        'SFTP 把所有操作封装成请求—响应报文对，每个请求带请求 ID，响应带回相同 ID 与状态码。它支持断点续传、随机读写文件偏移、符号链接与属性操作，且只用一个 TCP 连接（对比 FTP 的控制+数据双通道）。'
      ],
      callout: { title: '为什么从 FTP 页拆出', text: 'SFTP 与 FTP 只是名字像，协议毫无关系：SFTP 基于 SSH，用二进制报文和单连接；FTP 用文本命令与双通道。之前已把 TFTP 从 FTP 拆出，SFTP 同理——它有独立的报文格式与完整的远程文件系统操作集。' }
    },
    format: {
      title: 'SFTP 报文格式', en: 'SFTP Packet',
      intro: '每个 SFTP 报文以 4 字节长度开头，后跟 1 字节类型、请求 ID 与类型相关的数据。',
      diagramTitle: 'SFTP PACKET · LENGTH / TYPE / REQUEST-ID / PAYLOAD',
      diagramSub: '长度 · 类型 · 请求号 · 数据',
      maxBits: 32,
      hideRuler: true,
      legend: L([[0, '长度'], [1, '类型'], [2, '请求 ID'], [3, '数据'], [4, '保留'], [5, '保留']]),
      rows: [
        R([['length', 'Length', '32 bit', 12, 0], ['type', 'Type', '8 bit', 8, 1], ['reqid', 'Request ID', '32 bit', 12, 2]]),
        R([['payload', 'Payload', '变长', 32, 3]])
      ]
    },
    fields: [
      F(['length', 'Length', '报文长度', '32 bit', '包头', 0, '整个报文的字节数（不含 length 字段本身），用于分帧。', '32 bit', '分帧']),
      F(['type', 'Type', '报文类型', '8 bit', '包头', 1, '报文类型：INIT、OPEN、READ、WRITE、CLOSE、OPENDIR、READDIR、STAT、RENAME、REMOVE 等，以及状态码 SSH_FXP_STATUS。', 'SSH_FXP_*', '操作类型']),
      F(['reqid', 'Request ID', '请求标识', '32 bit', '包头', 2, '请求 ID，响应携带相同 ID 以匹配；支持流水线发送多个请求。', '32 bit', '请求响应配对']),
      F(['payload', 'Payload', '数据', '变长', '载荷', 3, '与类型相关的数据，如文件路径、偏移、长度、文件属性或返回的状态码与数据。', '变长', '操作数据'])
    ],
    sections: [
      { id: 'model', num: '03', title: '请求—响应模型', en: 'Request/Response', intro: 'SFTP 所有操作都是带 ID 的请求—响应对。', table: T(['环节', '说明'], [['请求', '客户端发 SSH_FXP_* 报文，携带 request ID'], ['响应', '服务器回 SSH_FXP_STATUS 或数据报文，带回相同 ID'], ['流水线', '可连续发多个请求，用 ID 区分响应'], ['状态', '响应含状态码（OK / EOF / No such file 等）']]) },
      { id: 'ops', num: '04', title: '文件操作集', en: 'Operations', intro: 'SFTP 提供完整的远程文件系统操作能力。', table: T(['类别', '操作'], [['文件', 'OPEN / READ / WRITE / CLOSE / STAT / RENAME / REMOVE'], ['目录', 'OPENDIR / READDIR / MKDIR / RMDIR / REALPATH'], ['属性', 'SETSTAT / FSETSTAT（改权限、时间、属主）'], ['链接', 'SYMLINK / READLINK']]) },
      { id: 'compare', num: '05', title: '与 FTP / FTPS 对比', en: 'Comparison', intro: 'SFTP 与 FTP 系列在架构上有本质区别。', callout: { title: 'SFTP 不是 FTP over SSL', text: 'FTPS（FTP over TLS）才是 FTP 的加密版，仍用双通道；SFTP 是另起炉灶的协议，跑在 SSH 单连接上。两者端口不同（FTPS 990/21，SFTP 22），互不兼容。' }, table: T(['维度', 'SFTP', 'FTP / FTPS'], [['基础', 'SSH', 'FTP'], ['连接', '单连接', '控制 + 数据双通道'], ['端口', '22', '21 / 990'], ['加密', '内建（SSH）', 'FTPS 才有']]) }
    ],
    relatedNum: '06',
    related: REL([['SSH', 'SSH · 底层加密通道', 0], ['FTP', 'FTP · 名字相近的不同协议', 1], ['TFTP', 'TFTP · 另一种文件传输', 2], ['TLS', 'TLS · FTPS 的加密基础', 3]]),
    reference: 'RFC 4253 · SSH File Transfer Protocol Draft'
  }
];

PAGES.forEach(p => {
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  if (typeof p.format.intro === 'string') p.format.intro = [p.format.intro];
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
