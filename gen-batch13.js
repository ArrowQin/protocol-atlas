/* 第13批 · Microsoft 族详情页生成器
 * 紧凑定义 → protocols/pages/*.json
 */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'protocols', 'pages');
const C = ['#1f639e', '#25808e', '#74569c', '#a57322', '#8396a9', '#2f7d5b'];

const F = a => ({ key: a[0], name: a[1], zh: a[2], bits: a[3], group: a[4], color: C[a[5]], desc: a[6], points: [a[7], a[8]].filter(Boolean) });
// 方块保留完整名称；仅个别实测溢出的方块由 fix-bit-labels.js 后处理加 short
const R = r => r.map(([key, name, bits, span, ci]) => ({ key, name, bits, span, color: C[ci] }));
const L = a => a.map(([ci, label]) => ({ color: C[ci], label }));
const REL = a => a.map(([abbr, label, ci]) => ({ abbr, label, color: C[ci] }));

function build(P) {
  const o = P.over;
  const out = {
    file: P.file, abbr: P.abbr, titleCn: P.titleCn, eyebrow: P.eyebrow,
    crumb: P.crumb, tagline: P.tagline, facts: P.facts,
    overview: { paras: o[0], callout: o[1] ? { title: o[1][0], text: o[1][1] } : undefined },
    format: {
      title: P.fmt.title, en: P.fmt.en, intro: P.fmt.intro,
      diagramTitle: P.fmt.diagramTitle, diagramSub: P.fmt.diagramSub,
      maxBits: P.fmt.maxBits || 32, hideRuler: !!P.fmt.hideRuler,
      rows: P.fmt.rows.map(R), legend: L(P.fmt.legend)
    },
    fields: P.fields.map(F),
    sections: P.secs.map(s => ({
      id: s.id, num: s.num, title: s.title, en: s.en, intro: s.intro,
      callout: s.callout ? { title: s.callout[0], text: s.callout[1] } : undefined,
      table: s.table, stack: s.stack
    })),
    related: REL(P.related)
  };
  if (P.variants) out.variants = P.variants;
  if (P.relatedNum) out.relatedNum = P.relatedNum;
  out.reference = P.ref;
  return out;
}

const PAGES = [
/* ============ 1. SMB ============ */
{
  file: 'smb.html', abbr: 'SMB', titleCn: '服务器消息块', eyebrow: 'SMB: Server Message Block',
  crumb: 'MICROSOFT / LAYER 5–7 / SMB',
  tagline: 'Windows 文件与打印机共享的基石。SMB 把远程文件当作本地资源访问，从 NetBIOS 时代一路演进到 SMB3 的多通道与加密。',
  facts: [['协议族', 'Microsoft'], ['OSI 层次', '第 5–7 层 · 会话/表示/应用'], ['标准', 'MS-SMB2 · RFC 1001'], ['默认端口', '445 / TCP（SMB2/3）'], ['认证', 'NTLM · Kerberos'], ['当前版本', 'SMB 3.1.1']],
  over: [[
    'SMB 是<strong>客户端—服务器架构的文件共享协议</strong>，也用于打印机、命名管道与进程间通信。它最早由 IBM 开发，后经 Microsoft 大幅扩展，成为 Windows 网络的事实标准。',
    'SMB 的工作方式是「远程过程调用式」的：客户端发送 <em>SMB 命令</em>（如 Create、Read、Write、Close），服务器返回对应响应。上层应用看到的仍是普通文件路径（如 <code>\\\\server\\share\\file.txt</code>），完全感知不到网络细节。',
    'SMB1 因设计老旧、漏洞频发（EternalBlue 等）已被废弃；SMB2 大幅精简命令集，SMB3 引入多通道、SMB Direct（RDMA）、透明故障转移与端到端加密。'
  ], ['端口 139 与 445 的区别', 'SMB1 早期跑在 NetBIOS 会话服务（TCP 139）之上；SMB2 起直接使用 TCP 445，不再依赖 NetBIOS。现代环境只需开放 445。']],
  fmt: {
    title: 'SMB2 报文头格式', en: 'SMB2 Header Format',
    intro: ['所有 SMB2 报文以一个<strong>固定 64 字节头部</strong>开始，之后跟特定命令的结构体。头部携带命令类型、消息 ID、会话与树连接标识，服务器据此把请求分派到正确的会话与共享目录。', '下图为 SMB2 头部布局，方块宽度为视觉跨度。'],
    diagramTitle: 'SMB2 HEADER · MS-SMB2', diagramSub: '固定 64 字节 · 命令分派与会话寻址 · 视觉跨度',
    rows: [
      [['protocol','ProtocolId','4 B',4,0],['struct','StructureSize','2 B',3,0],['credit','CreditCharge','2 B',3,0],['status','Status','4 B',4,1]],
      [['command','Command','2 B',3,2],['creditResp','CreditResponse','2 B',3,2],['flags','Flags','4 B',4,2],['next','NextCommand','4 B',4,2]],
      [['msgId','MessageId','8 B',6,3],['processId','ProcessId','4 B',4,4],['treeId','TreeId','4 B',4,4]],
      [['sessionId','SessionId','8 B',6,3],['signature','Signature','16 B',8,5]]
    ],
    legend: [[0,'协议标识与长度'],[1,'返回状态'],[2,'命令与流控'],[3,'会话身份'],[4,'进程与树连接'],[5,'完整性签名']]
  },
  fields: [
    ['protocol','ProtocolId','协议标识','4 字节','协议标识',0,'固定为 0xFF 53 4D 42（"SMB" 的 ASCII 码加高位标志）。接收方用它快速确认这是一个 SMB2 报文，而不是其它协议。','固定值 0xFF534D42','SMB1 以 0xFF 开头'],
    ['struct','StructureSize','结构大小','2 字节','协议标识',0,'该头部结构体的字节数，SMB2 头部固定为 64。若值不匹配，接收方直接拒绝，避免版本错配。','SMB2 头部固定 64','用于版本校验'],
    ['credit','CreditCharge','信用点数','2 字节','协议标识',0,'Credits 流控机制：一个请求消耗多少信用点。大读写操作需要更多信用点，服务器通过 CreditResponse 补充。','大 IO 消耗更多信用','防止客户端无限并发'],
    ['status','Status','返回状态码','4 字节','返回状态',1,'仅响应报文有效，表示请求处理结果：0 为 success，其余为 NTSTATUS 错误码（如 STATUS_ACCESS_DENIED）。','0 = 成功','NTSTATUS 错误编码'],
    ['command','Command','命令码','2 字节','命令与流控',2,'指明要执行的操作：NEGOTIATE(0)、SESSION_SETUP(1)、TREE_CONNECT(3)、CREATE(5)、READ(8)、WRITE(9)、CLOSE(6) 等。','协商/会话/文件操作','决定后续结构体类型'],
    ['creditResp','CreditResponse','信用响应','2 字节','命令与流控',2,'服务器授予客户端的信用点数。客户端据此控制并发请求数量，实现端到端流控。','由服务器授予','控制并发窗口'],
    ['flags','Flags','标志位','4 字节','命令与流控',2,'最重要的一位是 SMB2_FLAGS_SIGNED，表示报文带有有效签名；其它位用于指明是否来自服务器、是否可压缩（SMB3.1.1）。','SIGNED 位标识签名','支持压缩标志（3.1.1）'],
    ['next','NextCommand','下一命令偏移','4 字节','命令与流控',2,'指向链中下一个 SMB2 报文的偏移量，为 0 表示这是最后一个。多个命令可打包在同一个 TCP 段中，减少往返。','0 = 链尾','支持命令链（compound）'],
    ['msgId','MessageId','消息编号','8 字节','会话身份',3,'客户端为每个请求分配的单调递增序号。服务器用它检测重放与乱序，异步响应也用它关联原请求。','单调递增','用于重放检测'],
    ['processId','ProcessId','进程标识','4 字节','进程与树连接',4,'标识发起请求的客户端进程，主要用于调试与披露跟踪（Lease breaking 场景）。','标识调用进程','SMB2 中多为保留用途'],
    ['treeId','TreeId','树连接标识','4 字节','进程与树连接',4,'TREE_CONNECT 成功后服务器返回的句柄，代表一个已挂载的共享目录。后续文件操作都带这个 ID。','指向已挂载共享','由服务器分配'],
    ['sessionId','SessionId','会话标识','8 字节','会话身份',3,'SESSION_SETUP 认证成功后返回的会话句柄，关联用户身份与密钥。所有后续请求必须携带。','关联认证用户','用于密钥派生'],
    ['signature','Signature','签名','16 字节','完整性',5,'对除签名本身外的整个报文做 HMAC（NTLM 会话密钥）或 AES-CMAC（Kerberos），防止中间人篡改。SMB3 还可对整个报文加密。','HMAC-SHA256 / AES-CMAC','SMB3 支持全报文加密']
  ],
  secs: [
    { id: 'session', num: '03', title: '一次文件访问的完整流程', en: 'Session Lifecycle', intro: [
      'SMB 连接建立需要四个阶段，任何一步失败都无法访问共享资源：',
      '<strong>NEGOTIATE</strong> → <strong>SESSION_SETUP</strong> → <strong>TREE_CONNECT</strong> → <strong>CREATE / READ / WRITE / CLOSE</strong>。'
    ], table: { head: ['阶段', '命令', '作用', '关键结果'], rows: [
      ['1 · 协商','NEGOTIATE','客户端列出支持的 SMB 方言，服务器选定一个','确定 SMB 3.1.1 等版本'],
      ['2 · 认证','SESSION_SETUP','交换 NTLM/Kerberos 凭据','获得 SessionId 与会话密钥'],
      ['3 · 挂载','TREE_CONNECT','指定共享名（如 IPC$、C$）','获得 TreeId'],
      ['4 · 操作','CREATE / READ / WRITE','打开句柄并读写文件','获得 FileId，传输数据'],
      ['5 · 断开','CLOSE / LOGOFF','关闭句柄与会话','释放资源']
    ] }, callout: ['命名管道与 IPC$', 'SMB 不只传文件。命名管道通过 <code>\\IPC$</code> 共享承载 RPC 通信，是 MSRPC、WMI、打印服务等大量 Windows 管理协议的实际传输通道。'] },
    { id: 'dialects', num: '04', title: '方言演进与安全', en: 'Dialects & Security', intro: [
      'SMB 用「方言（dialect）」描述版本。每次连接都要协商，双方取交集中最高的版本。版本差异直接决定可用特性与安全强度。'
    ], table: { head: ['方言', '年份', '关键特性', '现状'], rows: [
      ['SMB 1.0','1990s','命令繁多、效率低下','已废弃，高危（EternalBlue）'],
      ['SMB 2.0','2006','命令数从 100+ 降到 19，命令链','主流基线'],
      ['SMB 2.1','2009','更大的读写缓冲、租约','Windows 7 起'],
      ['SMB 3.0','2012','多通道、RDMA、加密、透明故障转移','Windows 8 / Server 2012'],
      ['SMB 3.1.1','2015','AES-GCM 加密、预认证完整性、压缩','Windows 10 起，当前推荐']
    ] }, callout: ['为什么必须禁用 SMB1', 'SMB1 存在著名的 EternalBlue（MS17-010）漏洞，WannaCry 勒索软件借此全球爆发。现代 Windows 默认关闭 SMB1，企业环境应显式确认其已禁用。'] },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['SMB 是应用层协议，其报文最终由 TCP 承载。不同方言的承载方式不同，理解这一点有助于排错与防火墙配置。'], stack: [
      { label: 'L7 · 应用', names: '文件/打印服务、命名管道、MSRPC ← 当前层' },
      { label: 'SMB', names: 'SMB2 头部 · 命令结构 · 认证 · 签名' },
      { label: 'L5 · 会话', names: 'NetBIOS（旧） / 直连 TCP（现代）' },
      { label: 'L4 · 传输', names: 'TCP 445（SMB2/3） · 或 TCP 139（SMB1 over NetBIOS）' },
      { label: '可选', names: 'SMB over QUIC：UDP 443 + TLS 1.3' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['下列协议都是 SMB 家族的成员或变体，在全景图中点击节点会直接跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['SMB2/3','SMB 第二/三代','SMB 的现代版本，命令精简、支持多通道与加密，是当前实际使用的 SMB。','MS-SMB2'],
    ['CIFS','通用互联网文件系统','SMB1 的公开化名称，曾用于 Unix 与 Windows 互操作，现多作为 SMB 的旧称。','RFC 1001'],
    ['SMB over QUIC','基于 QUIC 的 SMB','用 UDP 443 + TLS 1.3 封装 SMB，适用于公网与不可信网络，无入站端口暴露。','MS-SMB2']
  ] },
  relatedNum: '07',
  related: [['NTLM','NTLM · 认证机制',0],['Kerberos','Kerberos · 域认证',1],['MSRPC','MSRPC · IPC$ 承载',2],['NetBIOS','NetBIOS · 早期承载',3],['TCP','TCP · 传输层',4],['TLS','TLS · SMB over QUIC',5]],
  ref: 'MS-SMB2 · MS-SMB · RFC 1001 · SMB2/3 Protocol Specification'
},
/* ============ 2. MSRPC ============ */
{
  file: 'msrpc.html', abbr: 'MSRPC', titleCn: '微软远程过程调用', eyebrow: 'MSRPC: Microsoft RPC',
  crumb: 'MICROSOFT / LAYER 5–7 / MSRPC',
  tagline: 'Windows 生态的「函数调用总线」。DCOM、WMI、打印、域管理都建立在 MSRPC 之上，它让远端方法调用看起来像本地调用一样自然。',
  facts: [['协议族', 'Microsoft'], ['OSI 层次', '第 5–7 层 · 会话/表示/应用'], ['标准', 'MS-RPCE · C706'], ['默认端口', '135 / TCP（端点映射）'], ['序列化', 'NDR（网络数据表示）'], ['承载', 'TCP / SMB IPC$ / HTTP']],
  over: [[
    'MSRPC 是 Microsoft 对 DCE/RPC 的实现与扩展。它提供了一套<strong>与语言、平台无关的远程调用框架</strong>：客户端 stub 把参数序列化成 NDR 格式，通过网络发给服务器，服务器 stub 反序列化后调用真实函数并把结果回传。',
    '调用哪个函数由 <strong>接口 UUID + 操作号</strong>唯一确定。客户端先问端点映射器（TCP 135）「这个 UUID 在哪个动态端口」，然后在分配的端口上建立实际连接。Windows 大量服务监听在 49152–65535 的动态 RPC 端口范围。',
    'MSRPC 可承载在多种传输之上：直接 TCP（ncacn_ip_tcp）、命名管道（ncacn_np，即 SMB 的 IPC$）、HTTP（ncacn_http，用于穿越防火墙），这让它成为 Windows 管理协议的事实底座。'
  ], ['动态端口带来的防火墙挑战', '启用 RPC 的服务通常监听在高位动态端口。企业环境要么限制动态端口范围并放行，要么使用 RPC over HTTP（如 Outlook Anywhere），否则防火墙会阻断调用。']],
  fmt: {
    title: 'RPC PDU 头部格式', en: 'RPC Protocol Data Unit',
    intro: ['MSRPC 的数据单元称为 <strong>PDU（Protocol Data Unit）</strong>。每个 PDU 由固定头部、可选主体与认证尾部组成。头部指明 PDU 类型、调用 ID 与分片信息。', '下图展示 16 字节通用头部与关键字段，方块宽度为视觉跨度。'],
    diagramTitle: 'MSRPC PDU HEADER · MS-RPCE', diagramSub: '16 字节通用头 · 调用寻址与分片 · 视觉跨度',
    rows: [
      [['ver','RpcVer','1 B',3,0],['flags','RpcFlags','1 B',3,0],['frag','FragLen','2 B',3,0],['auth','AuthLen','2 B',3,1]],
      [['call','CallId','4 B',4,2],['ptype','PDU Type','1 B',3,3],['seq','SeqNum','1 B',2,3],['alloc','AllocHint','4 B',4,4]]
    ],
    legend: [[0,'版本与分片'],[1,'认证长度'],[2,'调用标识'],[3,'PDU 类型'],[4,'缓冲提示']]
  },
  fields: [
    ['ver','RpcVer','协议版本','1 字节','版本与分片',0,'RPC 协议主版本号，常见为 4 或 5。接收方据此确定头部布局与可用的 PDU 类型。','常见值 4 / 5','决定头部解析方式'],
    ['flags','RpcFlags','标志位','1 字节','版本与分片',0,'指示分片是否为第一个/最后一个、是否带认证尾部等。多分片大调用靠这些位重组。','标识分片边界','决定是否解析 AuthLen'],
    ['frag','FragLen','分片长度','2 字节','版本与分片',0,'当前 PDU 的总字节数（含头、主体与认证尾）。接收方依此从 TCP 字节流中切出一个完整 PDU。','含头部的总长度','用于在字节流中分帧'],
    ['auth','AuthLen','认证数据长度','2 字节','认证长度',1,'认证尾部（签名/MAC）的长度。为 0 表示未认证；非零时用会话密钥验证 PDU 完整性。','0 = 无认证','配合 NTLM/Kerberos'],
    ['call','CallId','调用标识','4 字节','调用标识',2,'客户端为每个调用分配的序号，服务器在响应中原样返回。用于匹配异步请求与响应。','请求/响应配对','检测重复调用'],
    ['ptype','PDU Type','PDU 类型','1 字节','PDU 类型',3,'指明 PDU 用途：REQUEST(0)、RESPONSE(2)、BIND(11)、BIND_ACK(12)、AUTH3(16) 等。','BIND / REQUEST / RESPONSE','决定主体结构'],
    ['seq','SeqNum','分片序号','1 字节','PDU 类型',3,'同一调用被拆成多个分片时的顺序编号。接收方按序号重组，防止乱序导致参数解析错误。','多分片顺序','配合 Flags 使用'],
    ['alloc','AllocHint','分配提示','4 字节','缓冲提示',4,'建议接收方为完整调用预留的缓冲区大小，用于性能优化。客户端通常填整个调用的预估长度。','仅供性能优化','不影响语义']
  ],
  secs: [
    { id: 'flow', num: '03', title: '绑定与调用流程', en: 'Bind & Call', intro: ['一次 MSRPC 调用分为「绑定」与「调用」两个阶段。绑定确定接口与传输，调用传递实际参数。'], table: { head: ['阶段', 'PDU', '说明'], rows: [
      ['端点解析','—','向 TCP 135 的端点映射器查询接口 UUID 对应的动态端口'],
      ['绑定','BIND','客户端提出接口 UUID、版本与传输语法（NDR）'],
      ['绑定确认','BIND_ACK','服务器接受并返回最大分片大小与认证信息'],
      ['认证','AUTH3','可选：用 NTLM/Kerberos 建立安全上下文'],
      ['调用','REQUEST','携带操作号与 NDR 编码的参数'],
      ['返回','RESPONSE','携带 NDR 编码的返回值与输出参数']
    ] }, callout: ['UUID 是调用的「坐标」', 'MSRPC 用 128 位 UUID 标识接口（如 DCOM 的 {00000300-0000-0000-C000-000000000046}），用操作号标识接口内的方法。防火墙规则若只按端口放行，将无法区分具体调用。'] },
    { id: 'ndr', num: '04', title: 'NDR 序列化', en: 'Network Data Representation', intro: [
      'NDR 是 MSRPC 的<strong>数据表示层</strong>，定义了整数、字符串、结构体、数组、指针等类型如何编码为字节。它处理字节序对齐、指针扁平化与变长数组，使不同架构的机器能正确交换数据。',
      'NDR 使用「标签 + 填充对齐」的方式：每个基本类型按自然边界对齐，字符串带长度前缀。理解 NDR 是分析 MSRPC 流量的前提。'
    ], callout: ['为什么 WMI 查询是 RPC', 'WMI（Windows Management Instrumentation）的底层就是 MSRPC + DCOM。执行一条 WQL 查询，实际上是通过 RPC 调用 IWbemServices::ExecQuery，参数用 NDR 编码。'] },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['MSRPC 的一个关键特性是传输无关性，同一套调用可以跑在多种承载之上。'], stack: [
      { label: 'L7 · 应用', names: 'DCOM · WMI · 打印服务 · 域管理 ← 当前层' },
      { label: 'MSRPC', names: 'PDU · NDR 序列化 · 接口 UUID · 认证' },
      { label: '承载选择', names: 'ncacn_ip_tcp（TCP 135 + 动态端口）' },
      { label: '承载选择', names: 'ncacn_np（SMB 命名管道 \\IPC$）' },
      { label: '承载选择', names: 'ncacn_http（TCP 80/443，穿防火墙）' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议都是 MSRPC 之上的应用或承载变体，点击全景图中的节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['DCOM','分布式组件对象模型','MSRPC 之上的对象模型，让 COM 组件可跨机器调用，使用 OBJREF 传递对象引用。','MS-DCOM'],
    ['WMI','Windows 管理规范','基于 DCOM/MSRPC 的系统管理接口，用 WQL 查询进程、服务、硬件等信息。','MS-WMI'],
    ['MSRPC over HTTP','HTTP 上的 MSRPC','把 RPC PDU 隧道在 HTTP 请求中，用于 Outlook Anywhere 等穿过防火墙的场景。','MS-RPCH'],
    ['MAPI','消息应用编程接口','Outlook 与 Exchange 之间的邮件/日历访问协议，可走 MSRPC 或 HTTPS。','MS-MAPI'],
    ['WinRM','Windows 远程管理','WS-Management 标准的 Microsoft 实现，基于 HTTP/HTTPS（5985/5986），是 WMI 与 DCOM 的现代替代。','MS-WSMV']
  ] },
  relatedNum: '07',
  related: [['SMB','SMB · IPC$ 承载',0],['DCOM','DCOM · 分布式对象',1],['WMI','WMI · 系统管理',2],['NTLM','NTLM · RPC 认证',3],['Kerberos','Kerberos · 域认证',4],['HTTP','HTTP · RPC over HTTP',5]],
  ref: 'MS-RPCE · MS-DCOM · MS-WMI · C706 (DCE/RPC)'
},
/* ============ 3. RDP ============ */
{
  file: 'rdp.html', abbr: 'RDP', titleCn: '远程桌面协议', eyebrow: 'RDP: Remote Desktop Protocol',
  crumb: 'MICROSOFT / LAYER 5–7 / RDP',
  tagline: '把整台 Windows 桌面「搬」到本地。RDP 传输图形界面、键鼠输入、音频与剪贴板，是远程办公与服务器运维的核心协议。',
  facts: [['协议族', 'Microsoft'], ['OSI 层次', '第 5–7 层 · 会话/应用'], ['标准', 'MS-RDPBCGR'], ['默认端口', '3389 / TCP'], ['加密', 'TLS 1.2/1.3 + NLA'], ['图形', 'H.264 / H.265 / AVC']],
  over: [[
    'RDP 是 Microsoft 开发的<strong>远程显示与输入协议</strong>。它把服务器端的屏幕变化编码后传给客户端，再把客户端的键盘、鼠标、触摸事件回传，形成完整的交互式远程桌面体验。',
    'RDP 采用<strong>多层协议栈</strong>：底层用 TPKT 与 X.224 分帧，中间用 MCS（多点通信服务）建立虚拟通道，上层是 RDP 安全层与图形/输入/设备重定向等若干「静态虚拟通道」。剪贴板、打印机、驱动器重定向都是独立通道。',
    '现代 RDP 默认启用 <strong>NLA（网络级认证）</strong>：在建立桌面会话前先用 CredSSP 完成用户认证，有效抵御中间人与暴力破解。'
  ], ['3389 端口不该直接暴露公网', 'RDP 长期是勒索软件与暴力破解的头号目标。应通过 VPN 或堡垒机访问，启用 NLA 与账户锁定策略，并考虑更换端口只是「 security by obscurity」，不能替代真正的访问控制。']],
  fmt: {
    title: 'RDP 数据单元封装', en: 'RDP PDU Encapsulation',
    intro: ['RDP 报文有严格的分层封装：TPKT 提供长度分帧，X.224 提供连接导向传输，MCS 提供虚拟通道，最后才是 RDP 安全头与具体 PDU。下图展示从外到内的封装层次与关键字段。'],
    diagramTitle: 'RDP PDU ENCAPSULATION · MS-RDPBCGR', diagramSub: 'TPKT → X.224 → MCS → 安全层 → RDP PDU · 视觉跨度',
    rows: [
      [['tpkt','TPKT Header','4 B',4,0],['x224','X.224','3–7 B',3,0],['mcs','MCS Header','~8 B',4,1],['sec','Security Header','变长',4,2]],
      [['ptype','PDU Type','1 B',3,3],['len','PDU Length','4 B',4,3],['chan','ChannelId','2 B',3,4],['data','Payload','变长',6,5]]
    ],
    legend: [[0,'传输分帧'],[1,'多点通信'],[2,'安全层'],[3,'PDU 头'],[4,'虚拟通道'],[5,'载荷']]
  },
  fields: [
    ['tpkt','TPKT Header','TPKT 头','4 字节','传输分帧',0,'RDP 最外层封装，含版本号(0x03)、保留字节与 2 字节总长度。它让接收方能在 TCP 字节流中切出完整的数据单元。','版本 0x03','提供长度分帧'],
    ['x224','X.224','X.224 头','3–7 字节','传输分帧',0,'来自 OSI 传输协议的连接请求/确认结构，在 RDP 中只用于协商与保活，实际数据阶段多为简化的 DT TPDU。','连接建立阶段使用','源自 OSI 协议栈'],
    ['mcs','MCS Header','MCS 头','约 8 字节','多点通信',1,'多点通信服务头，携带虚拟通道 ID 与用户 ID。RDP 用它把图形、输入、剪贴板等数据复用到不同通道。','标识虚拟通道','支持多路复用'],
    ['sec','Security Header','安全头','变长','安全层',2,'包含签名与加密标志。根据协商的加密级别，可能是基本（仅 RC4）、签名或 FIPS/HYBRID（TLS + AES）模式。','加密与签名标志','现代用 TLS + AES'],
    ['ptype','PDU Type','PDU 类型','1 字节','PDU 头',3,'指明 RDP PDU 类型：ConnectInitial、ConnectResponse、Set Keyboard Layout、FastPath Update、Input 等。','控制/图形/输入','决定后续结构'],
    ['len','PDU Length','PDU 长度','4 字节','PDU 头',3,'PDU 中数据部分的长度。FastPath 更新使用变长编码以节省带宽。','标识数据长度','FastPath 用变长编码'],
    ['chan','ChannelId','通道标识','2 字节','虚拟通道',4,'静态虚拟通道 ID（如 cliprdr 剪贴板、rdpdr 设备重定向）或动态通道 ID，指明数据归属。','剪贴板/打印/磁盘','支持设备重定向'],
    ['data','Payload','载荷','变长','载荷',5,'具体内容：位图更新、鼠标键盘事件、剪贴板格式、重定向数据等。图形数据常经 H.264/AVC 或远程FX 编码压缩。','图形/输入/设备数据','支持图形编解码器']
  ],
  secs: [
    { id: 'pipeline', num: '03', title: '连接建立流程', en: 'Connection Sequence', intro: ['RDP 连接建立涉及 X.224 连接、MCS 协商、安全协商与 NLA 认证，之后才进入图形会话。'], table: { head: ['阶段', '内容', '关键点'], rows: [
      ['1 · 传输连接','TCP 三次握手到 3389','可被负载均衡器终止'],
      ['2 · X.224 连接','Connection Request / Confirm','协商 Class 0 传输'],
      ['3 · MCS 协商','ConnectInitial / ConnectResponse','分配用户 ID 与通道 ID'],
      ['4 · 安全协商','请求 TLS、交换证书','服务器身份验证'],
      ['5 · NLA 认证','CredSSP + NTLM/Kerberos','在会话前验证用户，抵御暴力破解'],
      ['6 · 会话启动','能力交换、通道连接、激活','进入图形与输入交互']
    ] }, callout: ['NLA 为什么重要', '没有 NLA 时，任何人都可以在 TLS 握手上成功建立会话并看到登录界面，从而在线猜测密码。NLA 要求在建立会话前先完成认证，失败的连接不会消耗桌面会话资源。'] },
    { id: 'channels', num: '04', title: '虚拟通道与设备重定向', en: 'Virtual Channels', intro: [
      'RDP 的强大之处在于<strong>虚拟通道</strong>：在一条 TCP 连接里复用多种逻辑数据流。静态通道在连接时协商，动态通道（DVC）按需创建。',
      '常见的静态通道包括 <code>cliprdr</code>（剪贴板）、<code>rdpdr</code>（驱动器/打印机/智能卡重定向）、<code>rdpsnd</code>（音频输出）、<code>MS_T120</code>（曾经的安全漏洞入口）。'
    ], table: { head: ['通道', '用途', '方向'], rows: [
      ['cliprdr','剪贴板文本/文件共享','双向'],
      ['rdpdr','本地磁盘、打印机、串口重定向','双向'],
      ['rdpsnd / audin','音频播放 / 麦克风输入','下行 / 上行'],
      ['MS_RDP_DRIVE','驱动器重定向（新版）','双向'],
      ['Graphics Pipeline','图形命令与位图更新','下行']
    ] } },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['RDP 是典型的「协议栈中的协议」，理解各层职责有助于分析抓包。'], stack: [
      { label: 'L7 · 应用', names: '远程桌面、应用发布、会话集合' },
      { label: 'RDP', names: '图形更新 · 输入 · 虚拟通道 · 安全性' },
      { label: 'MCS', names: '多点通信服务 · 虚拟通道复用' },
      { label: 'X.224 / TPKT', names: '连接传输与长度分帧' },
      { label: 'TLS / TCP', names: 'TLS 1.2/1.3 加密 · TCP 3389' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议与 RDP 同属 Microsoft 远程访问生态，或部分场景可由 RDP 网关承载。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['DirectAccess','直接访问','基于 IPsec 的无缝内网接入，让域内主机自动连回公司网络，常与远程桌面配合使用。','MS-DA']
  ] },
  relatedNum: '07',
  related: [['TLS','TLS · 传输加密',0],['NTLM','NTLM · NLA 认证',1],['Kerberos','Kerberos · CredSSP',2],['TCP','TCP · 承载传输',3],['SMB','SMB · 驱动器重定向',4],['QUIC','QUIC · RDP over QUIC',5]],
  ref: 'MS-RDPBCGR · MS-RDPERP · MS-RDPEFS · MS-CREDSSP'
},
/* ============ 4. NTLM ============ */
{
  file: 'ntlm.html', abbr: 'NTLM', titleCn: 'NT LAN Manager 认证协议', eyebrow: 'NTLM: NT LAN Manager',
  crumb: 'MICROSOFT / LAYER 6–7 / NTLM',
  tagline: 'Windows 最经典的挑战—响应认证协议。NTLM 不用传输密码，而是用哈希与随机数证明「我知道密码」，至今仍在域环境和工作组中共存。',
  facts: [['协议族', 'Microsoft'], ['OSI 层次', '第 6–7 层 · 表示/应用'], ['标准', 'MS-NLMP'], ['典型端口', '随承载协议（SMB/MSRPC/HTTP）'], ['机制', '挑战—响应（Challenge-Response）'], ['当前版本', 'NTLMv2']],
  over: [[
    'NTLM 是 Windows 的<strong>挑战—响应认证协议</strong>。客户端不直接发送密码，而是用密码派生的哈希对服务器给出的随机数（Challenge）做运算，把结果（Response）发回。服务器用自己保存的哈希做同样运算并比对。',
    'NTLM 经历三代：<strong>LM</strong>（已被彻底破解）、<strong>NTLMv1</strong>（弱，易受彩虹表与中继攻击）、<strong>NTLMv2</strong>（当前主流，加入时间戳、客户端随机数与目标信息，抗重放）。',
    'NTLM 是<strong>无服务器状态</strong>的认证：每次连接都要重新认证。它不支持相互认证（客户端无法验证服务器身份），这是它区别于 Kerberos 的关键弱点，也是 NTLM 中继攻击的根源。'
  ], ['NTLM 与 Kerberos 的选择', '域环境中应优先使用 Kerberos：它支持相互认证、委派与更快的票据复用。NTLM 主要作为无法使用 Kerberos 时的回退方案（如本地账户、跨森林无信任、IP 访问）。']],
  fmt: {
    title: 'NTLM 消息通用结构', en: 'NTLM Message Structure',
    intro: ['NTLM 有三种消息：Type 1（Negotiate）、Type 2（Challenge）、Type 3（Authenticate）。三者共享一个固定头部：8 字节签名 + 4 字节消息类型，之后是各自的载荷。'],
    diagramTitle: 'NTLM MESSAGE · MS-NLMP', diagramSub: '三种消息 · 通用头 + 类型专属载荷 · 视觉跨度',
    rows: [
      [['sig','Signature','8 B',4,0],['type','MessageType','4 B',3,0],['flags','NegotiateFlags','4 B',3,1],['target','TargetName','变长',4,2]],
      [['chal','Challenge','8 B',4,3],['usr','UserName','变长',4,4],['resp','NTLMv2 Response','变长',6,5],['key','SessionKey','16 B',4,6]]
    ],
    legend: [[0,'通用头'],[1,'协商标志'],[2,'目标信息'],[3,'服务器挑战'],[4,'身份信息'],[5,'响应'],[6,'会话密钥']]
  },
  fields: [
    ['sig','Signature','签名','8 字节','通用头',0,'固定为 ASCII "NTLMSSP\\0"。接收方据此识别 NTLM 消息，并在 multipart 的 SPNEGO 令牌中定位它。','固定值 NTLMSSP','用于协议识别'],
    ['type','MessageType','消息类型','4 字节','通用头',0,'1=Negotiate（客户端发起），2=Challenge（服务器回应），3=Authenticate（客户端证明身份）。','1 / 2 / 3','决定后续载荷结构'],
    ['flags','NegotiateFlags','协商标志','4 字节','协商标志',1,'位掩码，协商 NTLMv2 会话安全、128 位加密、目标名称类型、是否存在 MIC 等能力。双方取交集。','决定安全级别','含 MIC 存在标志'],
    ['target','TargetName','目标名称','变长','目标信息',2,'服务器域名或域控制器名，Type 2 中携带。客户端用它计算 NTLMv2 响应的 HMAC 密钥部分。','域名/服务器名','参与响应计算'],
    ['chal','Challenge','服务器挑战','8 字节','服务器挑战',3,'服务器生成的 8 字节随机数，Type 2 中下发。每次认证都不同，是抗重放的核心。','8 字节随机数','每次认证唯一'],
    ['usr','UserName','用户名','变长','身份信息',4,'Type 3 中携带的明文用户名与域名（不含密码）。服务器据此查找对应账户的密码哈希。','明文用户名','不含密码'],
    ['resp','NTLMv2 Response','NTLMv2 响应','变长','响应',5,'用 NT 哈希对 Challenge + 时间戳 + 客户端随机数 + TargetInfo 做 HMAC-MD5 的结果。即使两次认证 Challenge 相同，结果也不同。','抗重放的核心','含时间戳与 ClientNonce'],
    ['key','SessionKey','会话密钥','16 字节','会话密钥',6,'由响应派生出的临时密钥，用于后续对 SMB/MSRPC 报文签名（HMAC）与加密（RC4/AES）。','用于报文签名','加密通道的基础']
  ],
  secs: [
    { id: 'flow', num: '03', title: '三次握手认证流程', en: 'Three-Way Handshake', intro: ['NTLM 认证是一个三轮消息交换，需要三次网络往返。这也是它比 Kerberos（票据复用）慢的原因之一。'], table: { head: ['步骤', '消息', '发送方', '内容'], rows: [
      ['1','Type 1 Negotiate','客户端','声明支持的标志与能力'],
      ['2','Type 2 Challenge','服务器','返回 8 字节随机数 + 目标名 + 协商标志'],
      ['3','Type 3 Authenticate','客户端','用户名 + 域 + 对 Challenge 的响应 + MIC'],
      ['4','结果','服务器','验证响应，成功则建立会话并返回会话密钥']
    ] }, callout: ['NTLMv2 响应如何计算', '响应 = HMAC-MD5(NT 哈希, Challenge + ClientNonce + Timestamp + TargetInfo)，再拼上 ClientNonce 与 TargetInfo。NT 哈希本身是密码 UTF-16LE 的 MD4，从不在线传输。'] },
    { id: 'attack', num: '04', title: '安全弱点与缓解', en: 'Weaknesses', intro: [
      'NTLM 的设计有若干固有弱点，理解它们是防御的前提：',
      '<strong>无相互认证</strong>：客户端不验证服务器，攻击者可伪装服务器诱导客户端认证并中继凭据到真实服务器（NTLM Relay）。',
      '<strong>弱哈希算法</strong>：NT 哈希基于 MD4，速度快且无盐，泄露后极易被暴力破解。'
    ], table: { head: ['攻击手法', '原理', '缓解措施'], rows: [
      ['NTLM Relay','中继客户端响应到另一台服务器','启用 SMB 签名、LDAP/S 通道绑定（EPA）'],
      ['Pass-the-Hash','直接使用窃取的 NT 哈希认证','限制管理员登录、启用 Credential Guard'],
      ['暴力破解','离线穷举 NT 哈希','复杂密码 + 账户锁定 + 禁用 LM'],
      ['恶意 UNC 路径','诱导用户访问 attacker SMB 触发认证','出站 SMB 阻断、UNC 路径保护']
    ] } },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['NTLM 本身只定义认证消息，必须嵌在其它协议中传输。'], stack: [
      { label: 'L7 · 应用', names: '文件共享、邮件、Web、远程桌面' },
      { label: '认证层', names: 'NTLM · NTLMv2 挑战—响应 ← 当前层' },
      { label: '承载协议', names: 'SMB · MSRPC · HTTP ( Negotiate/NTLM ) · RDP' },
      { label: 'L4 · 传输', names: 'TCP（大多） · QUIC（SMB over QUIC）' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议是 NTLM 的前身或相关认证机制，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['LM','LAN Manager 哈希','NTLM 的前身，密码被拆成两个 7 字节 DES 密钥，极易被破解，现代系统默认禁用。','MS-LM'],
    ['MS-CHAPv2','微软质询握手认证协议 v2','PPP/VPN 场景的认证协议，使用与 NTLM 类似的挑战—响应结构，常用于 PPTP。','RFC 2759']
  ] },
  relatedNum: '07',
  related: [['Kerberos','Kerberos · 更安全的替代',0],['SMB','SMB · NTLM 主要承载',1],['MSRPC','MSRPC · 认证承载',2],['RDP','RDP · NLA 中使用',3],['PPTP','PPTP · MS-CHAPv2',4],['TLS','TLS · 通道绑定',5]],
  ref: 'MS-NLMP · MS-NTHT · RFC 2759 · MS-SMB2'
},
/* ============ 5. NetBIOS ============ */
{
  file: 'netbios.html', abbr: 'NetBIOS', titleCn: '网络基本输入输出系统', eyebrow: 'NetBIOS: Network Basic Input/Output System',
  crumb: 'MICROSOFT / LAYER 5–7 / NETBIOS',
  tagline: '局域网名字服务的「老祖宗」。NetBIOS 用 16 字符名字标识主机与服务，通过广播或 WINS 把名字解析成 IP，是早期 Windows 网络的基石。',
  facts: [['协议族', 'Microsoft / IBM'], ['OSI 层次', '第 5–7 层 · 会话/应用'], ['标准', 'RFC 1001 / RFC 1002'], ['端口', 'UDP 137 · UDP 138 · TCP 139'], ['名字长度', '16 字节（15 字符 + 类型后缀）'], ['现状', '已被 DNS/LLMNR 取代']],
  over: [[
    'NetBIOS 最初是 IBM 为局域网设计的<strong>应用编程接口</strong>，后来被 Microsoft 广泛采用。它定义了 16 字节的「NetBIOS 名字」：前 15 字节是主机名，最后 1 字节是服务类型后缀（如 <code>\\x20</code> 表示文件服务器，<code>\\x00</code> 表示工作站）。',
    '在 TCP/IP 网络上，NetBIOS 通过 <strong>NBT（NetBIOS over TCP/IP）</strong>运行，拆成三个服务：名字服务（UDP 137，把名字解析为 IP）、数据报服务（UDP 138，无连接通信）、会话服务（TCP 139，可靠连接，承载 SMB 与早期 MSRPC）。',
    'NetBIOS 依赖<strong>广播</strong>进行名字注册与解析，无法跨网段，且广播流量随网络规模增长。WINS 作为集中式名字服务器缓解了这个问题，但两者如今都已被 DNS 与 LLMNR/mDNS 取代。'
  ], ['NetBIOS 名字解析的广播风暴', '每台主机上线都要广播注册自己的名字，解析时也要广播询问。大型二层网络中这些广播会显著消耗带宽，这也是网络分段与禁用 NetBIOS 的常见理由。']],
  fmt: {
    title: 'NBT 会话头格式', en: 'NetBIOS Session Header',
    intro: ['NBT 会话服务在 TCP 之上增加一个 4 字节头，用于指明报文类型与载荷长度。SMB1 就跑在这个会话服务之上。'],
    diagramTitle: 'NBT SESSION HEADER · RFC 1002', diagramSub: '4 字节会话头 · 类型与长度 · 视觉跨度',
    rows: [
      [['type','Type','1 B',4,0],['flags','Flags','1 B',4,0],['len','Length','2 B',6,1],['data','NetBIOS Data','变长',10,2]]
    ],
    legend: [[0,'会话控制'],[1,'长度分帧'],[2,'载荷（如 SMB）']]
  },
  fields: [
    ['type','Type','报文类型','1 字节','会话控制',0,'0=Session Request（建立会话），1=Session Accept（接受），2=Session Retarget（重定向），3=Session Keep-Alive（保活），4=Session Message（数据）。','0 请求 · 1 接受 · 4 数据','决定连接状态'],
    ['flags','Flags','标志位','1 字节','会话控制',0,'保留标志，通常为零。在数据报服务中用于指明是否分包，会话服务中一般不使用。','通常为 0','保留字段'],
    ['len','Length','载荷长度','2 字节','长度分帧',1,'后续 NetBIOS 数据的字节数（不含 4 字节头）。最大 65535，接收方据此从 TCP 流中切出完整报文。','最大 65535','用于 TCP 分帧'],
    ['data','NetBIOS Data','NetBIOS 数据','变长','载荷（如 SMB）',2,'会话建立后承载上层协议数据，最常见的是 SMB1 报文。SMB2 起不再使用 NBT，直接跑在 TCP 445 上。','常为 SMB1 报文','SMB2 后逐渐淘汰']
  ],
  secs: [
    { id: 'services', num: '03', title: 'NBT 的三种服务', en: 'Three Services', intro: ['NetBIOS over TCP/IP 把原名服务拆成三个独立的服务，分别使用不同的端口与传输方式。'], table: { head: ['服务', '端口', '传输', '用途'], rows: [
      ['名字服务 (NBNS)','UDP 137','无连接','名字注册、查询、释放；广播或 WINS'],
      ['数据报服务 (NBDS)','UDP 138','无连接','无确认的小数据报，用于浏览服务'],
      ['会话服务 (NBSS)','TCP 139','面向连接','可靠传输，承载 SMB1、早期 MSRPC']
    ] }, callout: ['端口 139 与 445 的分工', 'SMB1 可走 NetBIOS 会话服务（TCP 139），也可直接跑在 TCP 445（RFC 1002 的「直接承载」模式）。SMB2/3 只使用 445，彻底摆脱 NetBIOS。'] },
    { id: 'naming', num: '04', title: '16 字节名字结构', en: 'Name Encoding', intro: [
      'NetBIOS 名字固定 16 字节：15 字节的名字（不足补空格）+ 1 字节的服务后缀。同一台主机可以注册多个名字，每个名字对应不同服务。',
      '在 UDP 137 的报文中，名字被编码为「长度前缀 + 大写字符 + 0x00 结尾」的格式，并用一种特殊的半字节编码（每个字符拆成两个半字节加 A）。'
    ], table: { head: ['后缀（十六进制）', '服务类型', '典型用途'], rows: [
      ['0x00','工作站服务','主机名注册'],
      ['0x20','文件服务器服务','SMB 文件共享'],
      ['0x1D','主浏览器','网络邻居浏览列表'],
      ['0x1E','域控制器','域控制器通告'],
      ['0x03','Messenger','信使服务（已停用）']
    ] } },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['NetBIOS 在现代网络中已基本退场，但理解它有助于解读遗留流量。'], stack: [
      { label: 'L7 · 应用', names: '文件共享、打印、网络邻居浏览' },
      { label: 'SMB1', names: 'SMB 报文（旧版）' },
      { label: 'NetBIOS 会话', names: 'NBT 会话头 ← 当前层' },
      { label: 'L4 · 传输', names: 'TCP 139 / UDP 137 / UDP 138' },
      { label: '替代者', names: 'DNS（名字） · LLMNR/mDNS（本地） · TCP 445（SMB）' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['以下协议与 NetBIOS 名字服务紧密相关，点击全景图节点会跳转到本页。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['NetBEUI','NetBIOS 扩展用户界面','NetBIOS 的原始传输实现，非路由的广播协议，曾用于小型 LAN，现已淘汰。','NetBEUI'],
    ['NetBEUI Frames','NetBEUI 帧格式','NetBEUI 在链路层使用的帧结构，用于标识符与令牌环网络上的 NetBIOS 传输。','—'],
    ['WINS','Windows 互联网名字服务','NetBIOS 名字的集中式解析服务器，用单播替代广播，支持跨网段，已被 DNS 取代。','RFC 1001/1002']
  ] },
  relatedNum: '07',
  related: [['SMB','SMB · 会话服务承载',0],['DNS','DNS · 现代名字服务',1],['DHCP','DHCP · 地址与名字配置',2],['MSRPC','MSRPC · 早期承载',3],['TCP','TCP · 传输层',4],['UDP','UDP · 名字/数据报服务',5]],
  ref: 'RFC 1001 · RFC 1002 · MS-NBT'
},
/* ============ 6. TDS ============ */
{
  file: 'tds.html', abbr: 'TDS', titleCn: '表格数据流协议', eyebrow: 'TDS: Tabular Data Stream',
  crumb: 'MICROSOFT / LAYER 6–7 / TDS',
  tagline: 'SQL Server 与客户端之间的「SQL 语言」。TDS 定义了登录、查询、结果集与存储过程的全部报文格式，是数据库访问的底层协议。',
  facts: [['协议族', 'Microsoft / Sybase'], ['OSI 层次', '第 6–7 层 · 表示/应用'], ['标准', 'MS-TDS'], ['默认端口', '1433 / TCP（实例用动态端口）'], ['最新版本', 'TDS 8.0'], ['加密', 'TLS 1.2/1.3（TDS 8.0 强制）']],
  over: [[
    'TDS 是 Microsoft SQL Server（及 Sybase ASE）使用的<strong>客户端—服务器数据库协议</strong>。它承载 SQL 批处理、存储过程调用、参数化查询与结果集返回，是 JDBC/ODBC 驱动与数据库之间的实际通信格式。',
    'TDS 是<strong>面向包的协议</strong>：所有数据被切成最大 4KB（默认 4096 字节）的包，每个包有 8 字节头。大结果集会被拆成多个包，接收方按包序号重组。',
    'TDS 8.0（SQL Server 2022 起）强制 <strong>TLS 加密</strong>，默认端口仍为 1433，但会话一开始就是 TLS 握手，不再依赖旧版的明文协商与自签名证书。'
  ], ['命名实例与端口', '默认实例监听 TCP 1433；命名实例使用动态端口，由 SQL Browser 服务（UDP 1434）告知客户端。为便于防火墙管理，生产环境通常为每个命名实例指定固定端口。']],
  fmt: {
    title: 'TDS 包头格式', en: 'TDS Packet Header',
    intro: ['每个 TDS 包以 8 字节头开始，之后是该包的具体内容（登录消息、SQL 批处理、结果集行等）。头部提供类型、状态与长度信息。'],
    diagramTitle: 'TDS PACKET HEADER · MS-TDS', diagramSub: '8 字节包头 · 分帧与消息类型 · 视觉跨度',
    rows: [
      [['type','Type','1 B',3,0],['status','Status','1 B',3,0],['len','Length','2 B',4,1],['spid','SPID','2 B',3,2]],
      [['pid','PacketID','1 B',3,2],['win','Window','1 B',3,2],['data','Payload','变长',8,3]]
    ],
    legend: [[0,'类型与状态'],[1,'包长度'],[2,'会话标识'],[3,'载荷']]
  },
  fields: [
    ['type','Type','包类型','1 字节','类型与状态',0,'0x01=SQL 批处理，0x03=RPC 调用，0x04=批量加载，0x10=登录，0x11=认证，0x12=预登录，0x04/0xFF=结果/错误/注意。','0x01 查询 · 0x10 登录','决定载荷结构'],
    ['status','Status','状态位','1 字节','类型与状态',0,'EOM（End of Message）位表示这是消息的最后一个包；其它位标识忽略/重置连接等状态。','EOM 位标识结束','用于多包消息重组'],
    ['len','Length','包长度','2 字节','包长度',1,'包含 8 字节头在内的包总长度，网络字节序（大端）。默认最大 4096 字节。','含头的总长度','默认上限 4096 字节'],
    ['spid','SPID','服务器进程 ID','2 字节','会话标识',2,'服务器为连接分配的会话进程标识，主要用于调试与诊断消息，客户端发送时通常为 0。','主要用于诊断','客户端常填 0'],
    ['pid','PacketID','包序号','1 字节','会话标识',2,'消息内包的序号，从 1 开始递增。接收方据此检测丢失或乱序的包。','从 1 递增','检测丢包'],
    ['win','Window','窗口号','1 字节','会话标识',2,'保留字段，通常为 0。在早期协议中用于流控窗口，现代实现已不再使用。','通常为 0','保留字段'],
    ['data','Payload','载荷','变长','载荷',3,'具体内容：登录属性、TDS 令牌流、SQL 文本、参数、结果集行。结果集用令牌（如 0xD1 COLMETADATA、0xD3 ROW）描述结构。','令牌流 / SQL 文本','结果集用令牌编码']
  ],
  secs: [
    { id: 'flow', num: '03', title: '连接与查询流程', en: 'Connection & Query', intro: ['一次完整的 TDS 会话经过预登录、登录、查询三个阶段。'], table: { head: ['阶段', '包类型', '内容'], rows: [
      ['1 · 预登录','PRELOGIN (0x12)','协商版本、加密能力、实例名，判断是否需要切换端口'],
      ['2 · TLS 握手','—','若请求加密，在此升级为 TLS（TDS 8.0 强制）'],
      ['3 · 登录','LOGIN7 (0x10) 或 LOGIN (0x11)','用户名、密码（混淆）、数据库、客户端信息'],
      ['4 · 登录确认','LOGINACK (0xAD)','服务器返回版本、接口等令牌'],
      ['5 · 查询','SQL_BATCH (0x01) / RPC (0x03)','SQL 文本或存储过程调用 + 参数'],
      ['6 · 结果','令牌流','COLMETADATA + ROW + DONE 令牌']
    ] }, callout: ['结果集的令牌流', 'TDS 不用固定表头描述结果，而用一串令牌：0x81 TOKENARRAY、0xD1 COLMETADATA（列定义）、0xD3 ROW（行数据）、0xFD DONE（结束状态）。客户端按令牌顺序解析。'] },
    { id: 'security', num: '04', title: '加密与安全演进', en: 'Encryption', intro: [
      'TDS 的加密模型在 TDS 8.0 发生根本变化：',
      '旧版本支持<strong>登录阶段明文、仅加密登录后的数据</strong>（Encrypt=Yes 但证书未验证），中间人可窃取凭据。TDS 8.0 改为<strong>会话开始即 TLS</strong>，并要求验证服务器证书，杜绝降级攻击。'
    ], table: { head: ['版本', 'SQL Server', '加密特性'], rows: [
      ['TDS 7.0–7.3','2000–2008 R2','明文登录，可选 RC4/AES 加密数据'],
      ['TDS 7.4','2012–2019','支持 Force Encryption 与证书验证'],
      ['TDS 8.0','2022+','强制 TLS 1.2/1.3，会话起始即加密，证书验证']
    ] } },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['TDS 位于数据库驱动与传输层之间，对应用透明。'], stack: [
      { label: 'L7 · 应用', names: 'JDBC / ODBC / ADO.NET 驱动、SSMS' },
      { label: 'TDS', names: '登录、SQL 批处理、RPC、结果集令牌流 ← 当前层' },
      { label: '安全层', names: 'TLS 1.2/1.3（TDS 8.0 强制）' },
      { label: 'L4 · 传输', names: 'TCP 1433（默认实例）/ 动态端口（命名实例）' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['TDS 主要服务于 SQL Server 生态，同族协议较少，但在数据库访问栈中位置关键。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['DRDA','分布式关系数据库架构','IBM DB2 生态的数据库访问协议，与 TDS 定位类似但属于 IBM 体系。','DRDA']
  ] },
  relatedNum: '07',
  related: [['TLS','TLS · TDS 8.0 强制加密',0],['TCP','TCP · 承载传输',1],['MSRPC','MSRPC · 另一类远程调用',2],['LDAP','LDAP · 目录访问',3],['DRDA','DRDA · IBM 对应协议',4],['Kerberos','Kerberos · 数据库认证',5]],
  ref: 'MS-TDS · SQL Server Protocol Specification'
},
/* ============ 7. PPTP ============ */
{
  file: 'pptp.html', abbr: 'PPTP', titleCn: '点对点隧道协议', eyebrow: 'PPTP: Point-to-Point Tunneling Protocol',
  crumb: 'MICROSOFT / LAYER 2 / PPTP',
  tagline: '最早被广泛部署的 VPN 协议之一。PPTP 把 PPP 帧用 GRE 封装穿过 IP 网络，用 MS-CHAPv2 认证、MPPE 加密，配置简单但安全性已过时。',
  facts: [['协议族', 'Microsoft / IETF'], ['OSI 层次', '第 2 层 · 数据链路'], ['标准', 'RFC 2637'], ['控制端口', 'TCP 1723'], ['数据封装', 'GRE（IP 协议 47）'], ['加密', 'MPPE（RC4）']],
  over: [[
    'PPTP 是 Microsoft 主导开发的<strong>早期 VPN 协议</strong>，把 PPP 帧封装在 GRE 隧道中穿越 IP 网络。它分两条通道：TCP 1723 用于建立、管理与断开隧道的<strong>控制连接</strong>，GRE（IP 协议号 47）承载加密后的<strong>数据帧</strong>。',
    'PPTP 沿用了 PPP 的认证机制（PAP/CHAP/MS-CHAPv2）与 MPPE 加密。它的最大优点是<strong>配置极其简单</strong>，几乎所有操作系统内置客户端，因此在 1990–2000 年代广泛部署。',
    '然而 PPTP 的安全性已被认定不足：MS-CHAPv2 的 NT 哈希极易被离线破解，MPPE 使用 RC4，且协议没有完整性保护。现代环境应改用 WireGuard、IPsec 或 OpenVPN。'
  ], ['PPTP 与 L2TP 的区别', 'PPTP 用 GRE 封装且自带加密（MPPE）；L2TP 本身不加密，通常配合 IPsec 提供安全。两者都属于第 2 层隧道协议，但 L2TP/IPsec 的安全性显著更强。']],
  fmt: {
    title: 'PPTP 控制消息格式', en: 'PPTP Control Message',
    intro: ['PPTP 控制连接运行在 TCP 1723 上，消息由固定 8 字节头加控制数据组成。头部的 Cookie 字段用于同步与识别。'],
    diagramTitle: 'PPTP CONTROL MESSAGE · RFC 2637', diagramSub: '8 字节控制头 · 隧道与会话寻址 · 视觉跨度',
    rows: [
      [['len','Length','2 B',3,0],['type','Message Type','2 B',3,0],['cookie','Cookie','4 B',4,1],['data','Control Data','变长',8,2]]
    ],
    legend: [[0,'长度与类型'],[1,'同步 Cookie'],[2,'控制数据']]
  },
  fields: [
    ['len','Length','消息长度','2 字节','长度与类型',0,'整个控制消息的长度（含 8 字节头）。接收方据此从 TCP 流中切分消息。','含头总长度','TCP 分帧'],
    ['type','Message Type','消息类型','2 字节','长度与类型',0,'1=StartControlConnectionRequest/Reply，2=StopCC，3=OutgoingCallRequest/Reply，4=IncomingCall，5=IncomingCallConnected，7=WANErrorNotify，9=SetLinkInfo。','1 建连 · 3 呼出 · 7 错误','决定控制流程'],
    ['cookie','Cookie','同步标识','4 字节','同步 Cookie',1,'固定为 0x1A2B3C4D，用于接收方定位消息边界与验证对端。在数据包的 GRE 头中也有类似标识。','固定值 0x1A2B3C4D','用于同步与识别'],
    ['data','Control Data','控制数据','变长','控制数据',2,'依消息类型而定：协议版本、隧道 ID、会话 ID、呼叫序号、Bearer 类型、浮点序号位等。','版本/隧道ID/会话ID','携带协商参数']
  ],
  secs: [
    { id: 'tunnel', num: '03', title: '隧道与会话建立', en: 'Tunnel & Session Setup', intro: ['PPTP 分两层建立：先建立隧道控制连接，再在隧道内建立 PPP 会话。'], table: { head: ['阶段', '消息', '说明'], rows: [
      ['1','StartControlConnectionRequest/Reply','在 TCP 1723 上建立控制连接，交换版本与功能'],
      ['2','OutgoingCallRequest/Reply','请求建立 PPP 会话，分配 Call ID'],
      ['3','PPP LCP/NCP','在 GRE 通道内协商 PPP 链路（LCP）与 IP 参数（IPCP）'],
      ['4','MS-CHAPv2 认证','PPP 阶段完成用户认证'],
      ['5','MPPE 加密启动','协商 MPPE 密钥，后续数据加密传输'],
      ['6','StopCCRequest/Reply','断开会话与隧道']
    ] }, callout: ['GRE 中的数据封装', 'PPP 帧被封装在 GRE 头（IP 协议 47）中，GRE 头携带 Call ID 用于区分同一隧道内的多个会话。防火墙若只放行 TCP 1723 而阻断 GRE，隧道将建立但无法传数据。'] },
    { id: 'security', num: '04', title: '安全性分析', en: 'Security Analysis', intro: [
      'PPTP 已被证实存在多项严重安全缺陷：',
      '<strong>MS-CHAPv2 弱哈希</strong>：响应中的 NT 哈希可被分离并离线暴力破解，现代 GPU 集群可在数小时内破解常见密码。',
      '<strong>MPPE 使用 RC4</strong>：密钥从 NT 哈希派生，若哈希被破解，加密形同虚设；且 RC4 本身已被认为不安全。',
      '<strong>无消息完整性</strong>：GRE 数据未做认证，可被注入或篡改。'
    ], callout: ['结论：不要再用 PPTP', '即使打过补丁，PPTP 的安全模型仍落后于现代标准。需要兼容老客户端时可用作最后手段，但新部署应选择 WireGuard、IKEv2/IPsec 或 OpenVPN。'] },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['PPTP 是第 2 层隧道协议，把完整的 PPP 帧封装后穿越 IP 网络。'], stack: [
      { label: 'L3 · 网络', names: '内层 IP 包（用户的实际流量）' },
      { label: 'L2 · PPP', names: 'PPP 帧 · LCP/NCP · MS-CHAPv2 · MPPE' },
      { label: 'PPTP', names: 'GRE 封装（Call ID 复用）← 当前层' },
      { label: '控制通道', names: 'TCP 1723（隧道管理）' },
      { label: 'L3 · 承载', names: '外层 IP（GRE 协议号 47）' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['PPTP 与下列隧道协议同属第 2 层 VPN 家族，但安全模型差异很大。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['MS-CHAPv2','微软质询握手认证协议 v2','PPTP 常用的认证协议，挑战—响应机制，但 NT 哈希易被离线破解。','RFC 2759']
  ] },
  relatedNum: '07',
  related: [['L2TP','L2TP · 第 2 层隧道',0],['PPP','PPP · PPTP 封装的对象',1],['IPsec','IPsec · 更安全的替代',2],['WireGuard','WireGuard · 现代 VPN',3],['NTLM','NTLM · 哈希来源',4],['GRE','GRE · 数据封装',5]],
  ref: 'RFC 2637 · RFC 2759 · MS-PPPT'
},
/* ============ 8. MSMQ ============ */
{
  file: 'msmq.html', abbr: 'MSMQ', titleCn: '微软消息队列', eyebrow: 'MSMQ: Microsoft Message Queuing',
  crumb: 'MICROSOFT / LAYER 6–7 / MSMQ',
  tagline: 'Windows 内置的异步消息中间件。MSMQ 让应用通过队列解耦，消息可持久化、可离线发送、保证恰好一次投递。',
  facts: [['协议族', 'Microsoft'], ['OSI 层次', '第 6–7 层 · 表示/应用'], ['标准', 'MS-MQMQ · MS-MQDS'], ['默认端口', '1801 / TCP（RPC 动态端口）'], ['投递模型', '异步 · 存储转发'], ['现状', '传统系统，逐步被云队列取代']],
  over: [[
    'MSMQ 是 Microsoft 提供的<strong>异步消息中间件</strong>。发送方把消息放进队列即可返回，不必等待接收方处理；消息在传输途中可持久化到磁盘，即使网络或应用暂时不可用也不会丢失。',
    'MSMQ 支持<strong>公共队列与专用队列</strong>、事务性消息、消息优先级、确认与死信队列，以及通过 HTTP 或 MSRPC 的传输。它曾广泛用于 Windows 分布式应用的解耦与可靠通信。',
    '随着 Azure Service Bus、RabbitMQ、Kafka 等现代消息系统普及，MSMQ 在新项目中已较少使用，但仍在大量遗留企业系统中运行。'
  ], ['消息队列解决什么问题', '同步调用中，发送方必须等待接收方就绪，任何一方故障都会导致调用失败。消息队列引入「存储转发」：发送方只需确认消息入队，接收方按自己的节奏消费，从而削峰填谷、解耦系统。']],
  fmt: {
    title: 'MSMQ 消息结构', en: 'MSMQ Message Format',
    intro: ['MSMQ 消息由属性区与消息体组成。属性描述路由、优先级、确认方式等元信息，消息体是应用数据。下图展示关键逻辑字段。'],
    diagramTitle: 'MSMQ MESSAGE · MS-MQMQ', diagramSub: '消息属性 + 消息体 · 逻辑结构 · 视觉跨度',
    rows: [
      [['ver','Version','1 B',3,0],['class','Class','1 B',3,0],['pri','Priority','1 B',3,1],['deliv','Delivery','1 B',3,1]],
      [['src','Source QM','16 B',4,2],['dest','Dest Queue','变长',5,2],['body','Message Body','变长',6,3]]
    ],
    legend: [[0,'消息头'],[1,'投递控制'],[2,'路由信息'],[3,'载荷']]
  },
  fields: [
    ['ver','Version','版本号','1 字节','消息头',0,'消息格式版本，决定后续属性的编码方式。接收方据此正确解析消息。','消息格式版本','决定解析方式'],
    ['class','Class','消息类别','1 字节','消息头',0,'标识普通消息、确认消息（到达/接收确认）或报告消息。确认消息用于通知发送方投递状态。','普通/确认/报告','影响投递语义'],
    ['pri','Priority','优先级','1 字节','投递控制',1,'0–7 的优先级数值，高优先级消息在队列中优先被投递。事务性消息对优先级的支持有限。','0–7 数值','影响队列顺序'],
    ['deliv','Delivery','投递模式','1 字节','投递控制',1,'指明消息是否持久化（Express vs Recoverable）、是否需要确认、是否事务性。持久化消息写入磁盘，重启不丢。','持久化/快速','决定是否落盘'],
    ['src','Source QM','源队列管理器','16 字节','路由信息',2,'发送方队列管理器的 GUID，用于确认消息回送与目标定位。','发送方 GUID','用于确认回送'],
    ['dest','Dest Queue','目标队列','变长','路由信息',2,'目标队列的格式名（含机器名、队列路径或 GUID），路由引擎据此确定投递路径。','格式名（GUID/路径）','决定路由'],
    ['body','Message Body','消息体','变长','载荷',3,'应用数据，可用 MSMQ 内置序列化或自定义格式（XML、二进制等）。事务性消息还附带事务 ID。','应用数据','支持自定义序列化']
  ],
  secs: [
    { id: 'model', num: '03', title: '队列模型与投递语义', en: 'Queueing Model', intro: [
      'MSMQ 的核心抽象是<strong>队列</strong>：发送方把消息投递到队列，接收方从队列取出。队列可位于本机或远程，支持事务与持久化。',
      '投递语义上，MSMQ 提供「<strong>至多一次</strong>」（Express，不落盘）与「<strong>恰好一次</strong>」（Recoverable + 事务）两种模式，后者通过磁盘日志与确认机制保证可靠性。'
    ], table: { head: ['特性', '说明', '典型用途'], rows: [
      ['公共队列','发布在 Active Directory 中，可跨站点定位','企业范围内的服务发现'],
      ['专用队列','本地命名，不发布到 AD','本机或已知地址的通信'],
      ['事务性消息','发送/接收纳入分布式事务','金融、订单等强一致场景'],
      ['确认消息','到达确认、接收确认、死信队列','投递状态追踪'],
      ['HTTP 传输','通过 HTTP 隧道穿透防火墙','跨 Internet 的通信']
    ] } },
    { id: 'transport', num: '04', title: '传输与承载', en: 'Transport', intro: [
      'MSMQ 的消息传输可基于 MSRPC 或 HTTP：局域网内通常用 MSRPC（依赖动态端口与 AD 集成），跨防火墙时用 HTTP 隧道（端口 80/443）。',
      '在域环境中，公共队列的信息发布在 Active Directory，客户端通过查询 AD 找到目标队列所在的机器，这使队列位置对应用透明。'
    ], callout: ['与现代消息系统的对比', 'MSMQ 是 Windows 专属、无代理（brokerless）的消息系统，部署轻量但生态封闭。RabbitMQ/Kafka 等提供跨语言、可扩展的发布订阅与流处理能力，更适合现代分布式架构。'] },
    { id: 'stack', num: '05', title: '协议栈中的位置', en: 'Encapsulation', intro: ['MSMQ 是应用层协议，消息最终由 MSRPC 或 HTTP 承载。'], stack: [
      { label: 'L7 · 应用', names: '业务应用（.NET / COM 组件）' },
      { label: 'MSMQ', names: '消息队列 · 属性 · 投递语义 ← 当前层' },
      { label: '承载', names: 'MSRPC（局域网）/ HTTP（跨防火墙）' },
      { label: 'L4 · 传输', names: 'TCP 1801 + RPC 动态端口，或 TCP 80/443' },
      { label: '辅助', names: 'Active Directory（公共队列发现）' }
    ] }
  ],
  variants: { num: '06', title: '同族协议与变体', en: 'Family & Variants', intro: ['MSMQ 属于 Microsoft 的应用集成生态，与下列协议在分布式应用中扮演不同角色。'], head: ['协议', '中文名', '定位与说明', '标准'], rows: [
    ['MSRPC','微软远程过程调用','同步远程调用框架，MSMQ 的局域网传输基于它。','MS-RPCE'],
    ['DCOM','分布式组件对象模型','同步分布式对象调用，与 MSMQ 的异步模型形成互补。','MS-DCOM']
  ] },
  relatedNum: '07',
  related: [['MSRPC','MSRPC · 传输承载',0],['HTTP','HTTP · 隧道传输',1],['DCOM','DCOM · 同步对应物',2],['LDAP','LDAP · AD 队列发现',3],['TCP','TCP · 承载传输',4],['SMTP','SMTP · 另一种存储转发',5]],
  ref: 'MS-MQMQ · MS-MQDS · MS-MQMR'
}
];

let count = 0;
PAGES.forEach(P => {
  const json = JSON.stringify(build(P), null, 2);
  fs.writeFileSync(path.join(OUT, P.file.replace('.html', '.json')), json, 'utf8');
  console.log('生成', P.file.replace('.html', '.json'), '-', P.fields.length, '字段');
  count++;
});
console.log('第13批共生成', count, '个页面定义');
