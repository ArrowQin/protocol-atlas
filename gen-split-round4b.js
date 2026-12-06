/* 第四轮拆分 B：接入与安全批
 * WPA3、Telnet、UDP-Lite、LoRa、OIDC、EVPN、NAT-T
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
    file: 'wpa3.html', abbr: 'WPA3', titleCn: 'Wi-Fi 保护访问 3',
    eyebrow: 'Wi-Fi Protected Access 3 · Wi-Fi Alliance',
    crumb: 'TCP/IP / LAYER 7 / WPA3',
    tagline: '用 SAE 替代预共享密钥，为 Wi-Fi 提供抗离线字典攻击与前向保密的认证。',
    facts: [['协议族', 'TCP/IP · 无线安全'], ['OSI 层次', '第 7 层'], ['标准', 'Wi-Fi Alliance'], ['关键机制', 'SAE'], ['加密', 'GCMP-256'], ['前身', 'WPA2']],
    overview: {
      paras: [
        'WPA3 是 Wi-Fi 保护访问的第三代安全标准，个人版用 SAE（Simultaneous Authentication of Equals，对等实体同时认证）取代 WPA2 的预共享密钥握手。SAE 是一种基于口令的 PAKE 密钥交换，即使口令较弱也能抵抗离线字典攻击，并提供前向保密。',
        '企业版沿用 802.1X 与 EAP，但要求更高强度的加密套件（如 GCMP-256、SHA-384）与管理的帧保护。WPA3 还引入了 OWE（Opportunistic Wireless Encryption）为开放网络提供加密，以及增强的开放网络保护。'
      ],
      callout: { title: '为什么从 WPA2 页拆出', text: 'WPA2 用 PSK 的四次握手，存在 KRACK 与离线字典攻击风险；WPA3 用完全不同的 SAE 握手（commit/confirm 两阶段）、新的加密套件与 OWE 机制。认证算法与安全属性是代际差异，不是版本号的简单递增。' }
    },
    format: {
      title: 'SAE 提交帧', en: 'SAE Commit Message',
      intro: 'WPA3 个人版的 SAE 以 commit 与 confirm 两类消息完成对等认证，这里以 commit 帧为例。',
      diagramTitle: 'SAE COMMIT · AUTH-ALG / SEQ / STATUS / COMMIT-SCALAR / COMMIT-ELEMENT',
      diagramSub: '认证算法 · 序号 · 状态 · 标量 · 椭圆曲线元素',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '认证算法'], [1, '序号'], [2, '状态'], [3, '标量'], [4, '曲线元素'], [5, '校验']]),
      rows: [
        R([['authAlg', 'Auth Algorithm', '16 bit', 16, 0], ['seq', 'Sequence', '16 bit', 16, 1], ['status', 'Status', '16 bit', 8, 2], ['scalar', 'Commit Scalar', '16 bit', 8, 3]]),
        R([['element', 'Commit Element', '变长', 16, 4], ['confirm', 'Confirm (下一步)', '变长', 16, 5]])
      ]
    },
    fields: [
      F(['authAlg', 'Auth Algorithm', '认证算法', '16 bit', '头部', 0, '认证算法编号，SAE 使用编号 8（WPA2 的开放系统为 0、共享密钥为 1）。', '8 = SAE', '算法标识']),
      F(['seq', 'Sequence', '序号', '16 bit', '头部', 1, 'SAE 握手序号：commit 为 1，confirm 为 2，用于匹配多轮交互。', '1 / 2', '握手序号']),
      F(['status', 'Status', '状态', '16 bit', '头部', 2, '状态码，0 表示成功；拒绝或失败时给出对应原因。', '0 = 成功', '结果状态']),
      F(['scalar', 'Commit Scalar', '提交标量', '16 bit', '密钥交换', 3, 'SAE 的标量值 s，与椭圆曲线上的元素一起构造密码学承诺。', '标量 s', 'PAKE 承诺']),
      F(['element', 'Commit Element', '提交元素', '变长', '密钥交换', 4, '椭圆曲线上的点（x, y），与标量共同构成对口令的承诺，用于派生共享密钥。', 'EC 点', 'PAKE 承诺']),
      F(['confirm', 'Confirm', '确认', '变长', '校验', 5, '第二轮用 confirm 值证明双方派生出相同的密钥，随后完成 4 次握手安装密钥。', 'HMAC 确认值', '密钥确认'])
    ],
    sections: [
      { id: 'sae', num: '03', title: 'SAE 握手流程', en: 'SAE Handshake', intro: 'SAE 通过 commit 与 confirm 两轮消息完成对等口令认证。', table: T(['阶段', '消息', '作用'], [['1', 'Commit（双方各发一次）', '交换标量 s 与椭圆曲线点，承诺口令'], ['2', '计算共享密钥', '用口令与对方元素派生成品密钥 K'], ['3', 'Confirm（双方各发一次）', '用 K 做 HMAC，证明双方口令一致'], ['4', '4 次握手', '安装 PMK/PTK，进入数据加密']]) },
      { id: 'security', num: '04', title: '相对 WPA2 的提升', en: 'Security Gains', intro: 'SAE 针对 PSK 握手的根本弱点做了重新设计。', table: T(['维度', 'WPA2 PSK', 'WPA3 SAE'], [['离线字典攻击', '可抓包离线破解', '抗离线破解'], ['前向保密', '无，口令泄露可解历史流量', '有，会话密钥独立'], ['弱口令', '风险高', '显著降低风险'], ['加密套件', 'CCMP (AES-CCMP)', 'GCMP-256']]) },
      { id: 'family', num: '05', title: 'WPA3 的三种模式', en: 'Modes', intro: 'WPA3 针对不同网络场景给出三种认证方式。', table: T(['模式', '对象', '机制'], [['WPA3-Personal', '家庭/个人', 'SAE 替代 PSK'], ['WPA3-Enterprise', '企业', '802.1X + EAP，高强度套件'], ['WPA3-OWE', '开放网络', ' Opportunistic Wireless Encryption']]) },
      { id: 'stack', num: '06', title: '在 Wi-Fi 体系中的位置', en: 'In Wi-Fi Stack', intro: 'WPA3 负责认证与密钥管理，作用于关联之后的数据保护之前。', stack: [{ label: '应用', names: '上层 IP 流量' }, { label: '数据保护', names: 'GCMP-256 加密' }, { label: '密钥管理', names: 'SAE / 4 次握手', focus: true }, { label: '接入控制', names: '802.11 association · 802.1X' }, { label: '物理', names: '2.4 / 5 / 6 GHz 射频' }] }
    ],
    relatedNum: '07',
    related: REL([['WPA2', 'WPA2 · 前代标准', 0], ['802.1X', '802.1X · 企业版端口控制', 1], ['EAP', 'EAP · 认证框架', 2], ['RADIUS', 'RADIUS · 后台认证', 3]]),
    reference: 'Wi-Fi Alliance WPA3 Spec · IEEE 802.11 · RFC 7664 (Dragonfly)'
  },

  {
    file: 'telnet.html', abbr: 'Telnet', titleCn: '远程终端协议',
    eyebrow: 'Telnet · RFC 854',
    crumb: 'TCP/IP / LAYER 7 / Telnet',
    tagline: '早期的明文远程登录协议，用网络虚拟终端与选项协商把本地键盘接到远端主机。',
    facts: [['协议族', 'TCP/IP · 远程登录'], ['OSI 层次', '第 7 层'], ['标准', 'RFC 854'], ['传输', 'TCP 端口 23'], ['核心概念', 'NVT 网络虚拟终端'], ['安全', '明文，已被 SSH 取代']],
    overview: {
      paras: [
        'Telnet 是最早的远程登录协议之一，通过 TCP 建立连接，把用户的键盘输入传送给远端主机并把输出回显。它定义网络虚拟终端（NVT）统一不同终端的差异，并用选项协商（DO/DONT/WILL/WONT）让双方约定回显、行模式等特性。',
        'Telnet 的所有数据（包括用户名与口令）都以明文传输，极易被窃听与篡改，如今几乎完全被 SSH 取代，仅在老旧设备或内部调试中残留。'
      ],
      callout: { title: '为什么从 SSH 页拆出', text: 'Telnet 与 SSH 是两代独立协议：Telnet 用 NVT 与选项协商、明文传输、无认证加密；SSH 用二进制包格式、Diffie-Hellman 密钥交换、加密通道与主机认证。除了功能相似（远程登录），报文与安全模型毫无共同之处。' }
    },
    format: {
      title: 'Telnet 命令与数据', en: 'Telnet NVT & Commands',
      intro: 'Telnet 在同一条 TCP 连接上区分数据字节与命令字节，命令以 IAC（0xFF）开头。',
      diagramTitle: 'TELNET · IAC(0xFF) + COMMAND (DO / WILL / SB …) + OPTION',
      diagramSub: '转义符 · 命令 · 选项 · 数据',
      maxBits: 24, hideRuler: true,
      legend: L([[0, 'IAC'], [1, '命令'], [2, '选项'], [3, '数据'], [4, '子协商'], [5, '保留']]),
      rows: [
        R([['iac', 'IAC', '8 bit', 8, 0], ['cmd', 'Command', '8 bit', 8, 1], ['opt', 'Option', '8 bit', 8, 2]]),
        R([['data', 'Data Bytes', '变长', 16, 3], ['sb', 'SB 子协商', '变长', 16, 4]])
      ]
    },
    fields: [
      F(['iac', 'IAC', '转义符', '8 bit', '命令', 0, 'Interpret As Command，字节 0xFF；其后一字节被解释为命令而非数据。', '0xFF', '命令前缀']),
      F(['cmd', 'Command', '命令', '8 bit', '命令', 1, '协商或控制命令：DO/DONT 请求对方开启/关闭选项，WILL/WONT 宣告自己，SB 开始子协商。', 'DO / WILL / SB', '选项协商']),
      F(['opt', 'Option', '选项', '8 bit', '命令', 2, '被协商的选项编号，如 1 回显、3 抑制继续、24 终端类型、31 窗口大小。', '1 / 3 / 24', '选项编号']),
      F(['data', 'Data Bytes', '数据', '变长', '数据', 3, '普通数据字节；值为 0xFF 时须写成连续两个 0xFF 以转义。', 'ASCII 文本', '用户数据']),
      F(['sb', 'SB 子协商', '子协商', '变长', '扩展', 4, 'IAC SB ... IAC SE 包裹的子协商，用来传递终端类型、窗口尺寸等复杂参数。', '终端类型等', '扩展参数'])
    ],
    sections: [
      { id: 'nvt', num: '03', title: '网络虚拟终端 NVT', en: 'Network Virtual Terminal', intro: 'NVT 定义统一的字符表示，屏蔽不同终端的差异。', table: T(['方面', '约定', '说明'], [['字符', '7 位 ASCII', '数据以 NVT ASCII 传输'], ['行结束', 'CR LF', '回车换行表示换行'], ['键盘', 'NVT 键盘', '映射到远端可识别输入'], ['显示', 'NVT 打印机', '远端输出映射回本地显示']]) },
      { id: 'neg', num: '04', title: '选项协商', en: 'Option Negotiation', intro: '双方通过四组命令对称地协商连接特性。', table: T(['命令', '含义', '方向'], [['WILL', '我愿意启用选项', '主动宣告'], ['WONT', '我不启用选项', '主动拒绝'], ['DO', '请你启用选项', '请求对端'], ['DONT', '请你不要启用', '请求对端']]) },
      { id: 'security', num: '05', title: '安全问题', en: 'Security', intro: 'Telnet 在设计时没有考虑网络安全。', callout: { title: '为什么被 SSH 淘汰', text: 'Telnet 明文传输所有数据（包括登录口令），且不验证对端身份，容易被嗅探与中间人攻击。SSH 提供加密、主机认证与强用户认证，成为远程登录的安全替代，Telnet 现已仅用于受信任网络或遗留设备。' } },
      { id: 'legacy', num: '06', title: '遗留用途', en: 'Legacy Uses', intro: 'Telnet 仍在少数场景作为简易 Connectivity 测试工具。', table: T(['场景', '用途', '替代'], [['端口连通性', 'telnet host port 测试 TCP 是否可达', 'nc / curl'], ['老旧设备', '交换机/路由器旧固件', 'SSH（若支持）'], ['专线调试', '简单文本交互', 'SSH']]) }
    ],
    relatedNum: '07',
    related: REL([['SSH', 'SSH · 安全替代', 0], ['TCP', 'TCP · 传输协议', 1], ['TN3270', 'TN3270 · 终端仿真家族', 2], ['UDP', 'UDP · 对照传输', 3]]),
    reference: 'RFC 854 · RFC 855 · RFC 1143'
  },

  {
    file: 'udp-lite.html', abbr: 'UDP-Lite', titleCn: '轻量用户数据报',
    eyebrow: 'Lightweight User Datagram Protocol · RFC 3828',
    crumb: 'TCP/IP / LAYER 4 / UDP-Lite',
    tagline: '允许报文部分字节受校验和保护，让multimedia 流在轻微损坏时仍可交付而不是整包丢弃。',
    facts: [['协议族', 'TCP/IP · 传输层'], ['OSI 层次', '第 4 层'], ['标准', 'RFC 3828'], ['IP 协议号', '136'], ['核心差异', '部分校验和覆盖'], ['适用', '多媒体 / 无线']],
    overview: {
      paras: [
        'UDP-Lite 在 UDP 基础上做了一处关键修改：校验和覆盖长度可变。接收端只校验 Coverage Length 指定的字节，其余部分即使损坏也照样交付应用。这对能容忍少量比特错误的音视频流很有价值——与其丢弃整包，不如把轻微失真的媒体帧交给解码器。',
        '它的头部与 UDP 完全相同（源/目的端口、长度、校验和），仅语义不同：UDP-Lite 的校验和字段为 0 表示不校验（UDP 中为关闭校验），Coverage Length 为 0 表示校验整个包。IP 协议号为 136，与 UDP 的 17 区分。'
      ],
      callout: { title: '为什么从 TCP 页拆出', text: 'UDP-Lite 属于无连接数据报传输，位于 UDP 旁边，与面向连接、可靠、字节流的 TCP 毫无关系。它被挂在 TCP 页纯属位置错误；作为独立传输层协议，它有专门的 IP 协议号与部分校验语义。' }
    },
    format: {
      title: 'UDP-Lite 头部', en: 'UDP-Lite Header',
      intro: 'UDP-Lite 头部与 UDP 布局一致，但 Length 字段被重新解释为校验和覆盖长度。',
      diagramTitle: 'UDP-LITE HEADER · SRC PORT / DST PORT / COVERAGE LENGTH / CHECKSUM',
      diagramSub: '源端口 · 目的端口 · 覆盖长度 · 校验和',
      maxBits: 64,
      legend: L([[0, '源端口'], [1, '目的端口'], [2, '覆盖长度'], [3, '校验和'], [4, '载荷']]),
      rows: [
        R([['sport', 'Source Port', '16 bit', 16, 0], ['dport', 'Destination Port', '16 bit', 16, 1]]),
        R([['coverage', 'Coverage Length', '16 bit', 16, 2], ['checksum', 'Checksum', '16 bit', 16, 3]])
      ]
    },
    fields: [
      F(['sport', 'Source Port', '源端口', '16 bit', '头部', 0, '发送方端口号，用于标识源应用进程。', '16 bit', '源应用']),
      F(['dport', 'Destination Port', '目的端口', '16 bit', '头部', 1, '接收方端口号，用于标识目标应用进程。', '16 bit', '目标应用']),
      F(['coverage', 'Coverage Length', '覆盖长度', '16 bit', '头部', 2, '校验和覆盖的字节数，从头部开始计算；小于完整报文长度时，尾部可带错交付。', '字节数', '部分校验']),
      F(['checksum', 'Checksum', '校验和', '16 bit', '头部', 3, '覆盖范围内的因特网校验和；与 UDP 不同，值为 0 表示不校验，覆盖长度为 0 表示校验全部。', '0 = 不校验', '差错检测'])
    ],
    sections: [
      { id: 'coverage', num: '03', title: '部分校验的语义', en: 'Partial Checksum', intro: 'Coverage Length 决定了哪些字节参与校验、哪些可带错交付。', table: T(['取值', '含义', '效果'], [['0', '校验整个报文', '等同 UDP 全包校验'], ['8', '只校验头部', '载荷完全不校验'], ['8..len', '校验前 N 字节', '尾部允许损坏'], ['< 8 或非法', '报文丢弃', '协议错误']]) },
      { id: 'payload', num: '04', title: '为何适合多媒体', en: 'For Multimedia', intro: '音视频流可容忍少量比特错误，胜过整包重传或丢弃。', stack: [{ label: '应用层', names: 'RTP / 音视频解码器', focus: true }, { label: '传输层', names: 'UDP-Lite · 部分校验' }, { label: '网络层', names: 'IPv4 proto 136 / IPv6' }, { label: '链路', names: '无线 / 易错链路' }, { label: '收益', names: '减少丢包、降低延迟' }] },
      { id: 'compare', num: '05', title: '与 UDP 的对比', en: 'vs UDP', intro: '两者头部相同，差异在覆盖长度语义与 IP 协议号。', table: T(['维度', 'UDP', 'UDP-Lite'], [['IP 协议号', '17', '136'], ['校验覆盖', '全包或关闭', '可变长度'], ['校验和为 0', '表示未启用校验', '表示不校验'], ['适用', '通用数据报', '容错媒体流']]) },
      { id: 'deploy', num: '06', title: '部署现状', en: 'Deployment', intro: 'UDP-Lite 设计精巧但部署有限。', callout: { title: '为什么少见', text: 'UDP-Lite 需要应用与操作系统同时支持，且上层协议栈改动较大；大多数多媒体应用用 UDP 加应用层的 FEC/重传即可。它主要出现在研究项目与特定无线多媒体场景中。' } }
    ],
    relatedNum: '07',
    related: REL([['UDP', 'UDP · 基础协议', 0], ['TCP', 'TCP · 另一种传输风格', 1], ['RTP', 'RTP · 典型媒体承载', 2], ['IPv6', 'IPv6 · 承载网络', 3]]),
    reference: 'RFC 3828 · RFC 768 · RFC 1071'
  },

  {
    file: 'lora.html', abbr: 'LoRa', titleCn: '远距离调制',
    eyebrow: 'LoRa · Chirp Spread Spectrum PHY',
    crumb: 'IoT / LAYER 1 / LoRa',
    tagline: 'Semtech 的扩频调制物理层，用啁啾扩频在低功耗下实现数公里的远距离通信。',
    facts: [['协议族', 'IoT · 低功耗广域网'], ['OSI 层次', '第 1 层'], ['技术', 'CSS 啁啾扩频'], ['频段', 'Sub-GHz ISM'], ['特点', '远距离 / 低功耗'], ['上层', 'LoRaWAN']],
    overview: {
      paras: [
        'LoRa（Long Range）是 Semtech 公司提出的物理层调制技术，采用 CSS（Chirp Spread Spectrum，啁啾扩频）：用频率随时间线性变化的信号承载信息，即使信号低于噪声底也能被解扩恢复，从而获得很远的通信距离与强抗干扰能力。',
        '它的关键参数是扩频因子 SF（7–12）、带宽 BW 与编码率 CR：SF 越大传播越远但速率越低。LoRa 只定义物理层，上层通常由 LoRaWAN 提供 MAC、组网与安全管理。'
      ],
      callout: { title: '为什么从 LoRaWAN 页拆出', text: 'LoRa 是物理层的调制技术（CSS 啁啾扩频、SF/BW/CR 参数），LoRaWAN 是跑在其上的 MAC 层网络协议（帧格式、Class A/B/C、入网与安全）。一层是无线波形、一层是网络协议，属于不同层次的两套规范。' }
    },
    format: {
      title: 'LoRa 物理层帧结构', en: 'LoRa PHY Frame',
      intro: 'LoRa 数据包由前导码、同步字、物理头、载荷与校验组成，全部经啁啾扩频调制。',
      diagramTitle: 'LORA PACKET · PREAMBLE / SYNCWORD / PHDR / PHDR-CRC / PAYLOAD / PAYLOAD-CRC',
      diagramSub: '前导码 · 同步字 · 物理头 · 载荷 · 校验',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '前导码'], [1, '同步字'], [2, '物理头'], [3, '头校验'], [4, '载荷'], [5, '载荷校验']]),
      rows: [
        R([['preamble', 'Preamble', '变长', 8, 0], ['sync', 'Sync Word', '8 bit', 8, 1], ['phdr', 'PHDR', '8 bit', 8, 2], ['phdrcrc', 'PHDR-CRC', '8 bit', 8, 3]]),
        R([['payload', 'Payload', '变长', 16, 4], ['crc', 'Payload CRC', '16 bit', 16, 5]])
      ]
    },
    fields: [
      F(['preamble', 'Preamble', '前导码', '变长', '同步', 0, '一串上行啁啾，用于接收机定时与频率同步，长度可配置。', 'N 个符号', '收发同步']),
      F(['sync', 'Sync Word', '同步字', '8 bit', '同步', 1, '固定同步字（公开网络 0x34、私有网络 0x12），标识 LoRa 并区分网络。', '0x34 / 0x12', '网络标识']),
      F(['phdr', 'PHDR', '物理头', '8 bit', '头部', 2, '携带载荷长度、编码率与是否启用 CRC 等信息。', '长度/编码率', '参数描述']),
      F(['phdrcrc', 'PHDR-CRC', '头校验', '8 bit', '校验', 3, '对物理头的 CRC，防止头部参数被误解导致后续解析失败。', 'CRC', '头部校验']),
      F(['payload', 'Payload', '载荷', '变长', '数据', 4, '实际数据，通常是 LoRaWAN 帧；长度由 SF 与地区法规限定。', 'LoRaWAN 帧', '上层数据']),
      F(['crc', 'Payload CRC', '载荷校验', '16 bit', '校验', 5, '可选的对载荷的 16 位 CRC，由物理头中的标志位决定是否启用。', '16 bit CRC', '数据校验'])
    ],
    sections: [
      { id: 'css', num: '03', title: '啁啾扩频原理', en: 'Chirp Spread Spectrum', intro: 'CSS 用线性扫频信号承载符号，抗干扰且能远距离传输。', table: T(['概念', '说明', '影响'], [['Chirp', '频率随时间线性变化的信号', '扩频基础'], ['SF 扩频因子', '每符号的啁啾数（7–12）', '越大越远越慢'], ['BW 带宽', '信号占用频宽', '影响速率与灵敏度'], ['CR 编码率', '前向纠错冗余', '越大越可靠越慢']]) },
      { id: 'params', num: '04', title: '参数与速率权衡', en: 'Spreading Factors', intro: 'SF 决定速率与距离的权衡。', table: T(['SF', '速率（约, BW125）', '特点'], [['SF7', '~5.5 kbps', '最快、距离最近'], ['SF9', '~1.0 kbps', '均衡'], ['SF12', '~0.3 kbps', '最慢、距离最远']]) },
      { id: 'stack', num: '05', title: '在 LPWAN 中的位置', en: 'In LPWAN', intro: 'LoRa 只做物理层，网络功能交给 LoRaWAN。', stack: [{ label: '应用', names: '传感器 / 行业应用' }, { label: 'MAC', names: 'LoRaWAN · 帧与组网', focus: false }, { label: 'PHY', names: 'LoRa · CSS 调制（本页）', focus: true }, { label: '射频', names: 'Sub-GHz ISM 频段' }, { label: '天线', names: '868 / 915 MHz' }] },
      { id: 'compare', num: '06', title: '与其他 LPWAN 技术', en: 'vs Other LPWAN', intro: 'LoRa 与 NB-IoT、Sigfox 是并行的低功耗广域方案。', table: T(['技术', '频段', '特点'], [['LoRa', '非授权 Sub-GHz', '自建网络、灵活部署'], ['NB-IoT', '授权蜂窝频段', '运营商网络、QoS 保障'], ['Sigfox', '非授权 Sub-GHz', '超窄带、极低功耗']]) }
    ],
    relatedNum: '07',
    related: REL([['LoRaWAN', 'LoRaWAN · 上层 MAC 协议', 0], ['6LoWPAN', '6LoWPAN · 另一种低功耗适配', 1], ['UDP', 'UDP · 上层传输', 2], ['Wi-Fi', 'Wi-Fi · 另一种无线技术', 3]]),
    reference: 'Semtech LoRa PHY Spec · SX1276 Datasheet'
  },

  {
    file: 'oidc.html', abbr: 'OIDC', titleCn: 'OpenID Connect',
    eyebrow: 'OpenID Connect · Identity Layer on OAuth 2.0',
    crumb: 'TCP/IP / LAYER 7 / OIDC',
    tagline: '构建在 OAuth 2.0 之上的身份层，用 ID Token 标准化用户登录与身份信息传递。',
    facts: [['协议族', 'TCP/IP · 身份认证'], ['OSI 层次', '第 7 层'], ['基础', 'OAuth 2.0'], ['令牌', 'ID Token (JWT)'], ['标准', 'OIDC Core 1.0'], ['用途', '单点登录']],
    overview: {
      paras: [
        'OIDC（OpenID Connect）是建立在 OAuth 2.0 之上的身份认证协议。OAuth 2.0 只解决授权（拿 access token 访问资源），不定义"用户是谁"；OIDC 增加 id_token（JWT 格式），让客户端能验证用户身份并获取基本用户信息。',
        'OIDC 复用 OAuth 2.0 的授权码、隐式与混合流程，并规定 UserInfo 端点、发现文档（/.well-known/openid-configuration）与 JWKS 公钥发布。它已成为互联网单点登录（SSO）与第三方登录的主流标准。'
      ],
      callout: { title: '为什么从 OAuth 2.0 页拆出', text: 'OAuth 2.0 是授权框架（access token、scope、授权流程），不规定身份语义；OIDC 在其上增加 id_token 声明集、UserInfo、发现与注销等一整套身份协议。前者回答"能访问什么"，后者回答"用户是谁"，是目标不同的两层标准。' }
    },
    format: {
      title: 'ID Token 结构', en: 'ID Token (JWT)',
      intro: 'OIDC 的 ID Token 是签名的 JWT，由 Header、Payload 与 Signature 三段组成。',
      diagramTitle: 'ID TOKEN JWT · HEADER / PAYLOAD (ISS / SUB / AUD / EXP) / SIGNATURE',
      diagramSub: '头部 · 声明载荷 · 签名',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '头部'], [1, '身份声明'], [2, '时间声明'], [3, '签名'], [4, '客户端'], [5, '扩展']]),
      rows: [
        R([['header', 'Header', '8 bit', 8, 0], ['iss', 'iss', '8 bit', 8, 1], ['sub', 'sub', '8 bit', 8, 1], ['aud', 'aud', '8 bit', 8, 4]]),
        R([['exp', 'exp / iat', '16 bit', 16, 2], ['signature', 'Signature', '16 bit', 16, 3]])
      ]
    },
    fields: [
      F(['header', 'Header', 'JWT 头部', '8 bit', '头部', 0, '声明算法（alg）与密钥 ID（kid），如 RS256；验证时用 kid 从 JWKS 取公钥。', 'RS256', '算法声明']),
      F(['iss', 'iss', '签发者', '8 bit', '声明', 1, 'Issuer，签发 ID Token 的认证服务器标识，必须是 HTTPS URL。', 'URL', '签发方']),
      F(['sub', 'sub', '主体', '8 bit', '声明', 1, 'Subject，用户的唯一标识，在同一签发者内稳定且不可变。', '用户 ID', '用户标识']),
      F(['aud', 'aud', '受众', '8 bit', '声明', 4, 'Audience，ID Token 的目标客户端 client_id，客户端须校验与之匹配。', 'client_id', '目标客户端']),
      F(['exp', 'exp / iat', '过期/签发时间', '16 bit', '声明', 2, 'exp 为过期时间、iat 为签发时间（Unix 时间戳），客户端据此判断令牌有效性。', 'Unix 时间', '时效校验']),
      F(['signature', 'Signature', '签名', '16 bit', '签名', 3, '对 header.payload 用签发者私钥的签名，客户端用 JWKS 公钥验证完整性。', 'RS256 签名', '防篡改'])
    ],
    sections: [
      { id: 'flow', num: '03', title: '授权码流程', en: 'Authorization Code Flow', intro: 'OIDC 最常用的流程是授权码 + PKCE，兼顾安全与兼容。', table: T(['步骤', '交互', '结果'], [['1', '客户端重定向到授权端点', '用户 authenticate'], ['2', '回调带 authorization code', '客户端用 code 换令牌'], ['3', 'token 端点返回令牌', 'access_token + id_token'], ['4', '客户端校验 id_token', '验签、iss/aud/exp'], ['5', '调用 UserInfo（可选）', '获取更多用户信息']]) },
      { id: 'claims', num: '04', title: '标准声明集', en: 'Standard Claims', intro: 'ID Token 除 JWT 标准声明外还携带用户信息。', table: T(['声明', '含义', '类别'], [['iss / sub / aud / exp', '签发者/主体/受众/过期', '必需'], ['name / email / picture', '姓名/邮箱/头像', '可选身份信息'], ['auth_time / acr / amr', '认证时间/等级/方法', '认证上下文'], ['nonce', '防重放随机值', '安全']]) },
      { id: 'discovery', num: '05', title: '发现与密钥分发', en: 'Discovery & JWKS', intro: 'OIDC 通过标准端点让客户端自动配置。', stack: [{ label: '发现', names: '/.well-known/openid-configuration' }, { label: '端点', names: 'authorization / token / userinfo / end_session' }, { label: '密钥', names: 'JWKS · 验签公钥集', focus: true }, { label: '令牌', names: 'ID Token (JWT) + Access Token' }, { label: '基础', names: 'OAuth 2.0 授权框架' }] },
      { id: 'compare', num: '06', title: '与 OAuth 2.0 的分工', en: 'vs OAuth 2.0', intro: '两者互补而非竞争。', table: T(['维度', 'OAuth 2.0', 'OIDC'], [['目的', '授权访问资源', '认证用户身份'], ['令牌', 'access_token', '额外 id_token'], ['格式', '不规定 token 格式', 'id_token 为 JWT'], ['端点', 'authorize / token', '额外 UserInfo / 发现 / 注销']]) }
    ],
    relatedNum: '07',
    related: REL([['OAuth 2.0', 'OAuth 2.0 · 授权基础', 0], ['HTTP', 'HTTP · 传输载体', 1], ['TLS', 'TLS · 通道安全', 2], ['X.509', 'X.509 · 证书基础', 3]]),
    reference: 'OIDC Core 1.0 · RFC 7519 (JWT) · RFC 6749 (OAuth 2.0)'
  },

  {
    file: 'evpn.html', abbr: 'EVPN', titleCn: '以太网虚拟专用网络',
    eyebrow: 'Ethernet VPN · RFC 8365',
    crumb: 'TCP/IP / LAYER 2 / EVPN',
    tagline: '用 BGP 作为控制平面分发 MAC/IP 可达性，为二层/三层 VPN 提供可扩展的叠加网络。',
    facts: [['协议族', 'TCP/IP · 叠加网络'], ['OSI 层次', '第 2/3 层'], ['标准', 'RFC 8365'], ['控制平面', 'MP-BGP'], ['数据平面', 'VXLAN / MPLS'], ['地址族', 'EVPN NLRI']],
    overview: {
      paras: [
        'EVPN 是为数据中心与运营商设计的新一代二层 VPN 方案。它用 MP-BGP 作为控制平面，通过新的 EVPN NLRI（路由类型）在 PE/VTEP 之间分发 MAC 与 IP 可达性，取代传统 VPLS 的数据平面泛洪学习。',
        'EVPN 定义了多种路由类型：Type 2 发布 MAC/IP 通告，Type 3 用于 Inclusive Multicast Ethernet Tag，Type 5 发布 IP 前缀路由。配合 VXLAN 封装（EVPN-VXLAN），它成为现代数据中心网络虚拟化的主流控制平面。'
      ],
      callout: { title: '为什么从 VXLAN 页拆出', text: 'VXLAN 只是数据平面的封装格式（UDP 外层头 + VNI）；EVPN 是独立的控制平面协议，定义了 BGP 地址族、NLRI 路由类型与 MAC/IP 学习规则。二者可独立组合（EVPN 也可配 MPLS 数据面），属于不同层面的两套规范。' }
    },
    format: {
      title: 'EVPN Type 2 路由', en: 'EVPN Route Type 2',
      intro: 'EVPN 用多种 BGP NLRI 传递信息，这里以最常用的 MAC/IP Advertisement（Type 2）为例。',
      diagramTitle: 'EVPN TYPE 2 NLRI · RD / ESI / ETH-TAG / MAC-LEN / MAC / IP-LEN / IP / LABEL',
      diagramSub: '路由区分符 · ESI · MAC · IP · 标签',
      maxBits: 32, hideRuler: true,
      legend: L([[0, '路由区分符'], [1, 'ESI'], [2, '以太标签'], [3, 'MAC'], [4, 'IP'], [5, '标签/路由']]),
      rows: [
        R([['rd', 'Route Distinguisher', '64 bit', 16, 0], ['esi', 'ESI', '10 byte', 16, 1], ['ethTag', 'Ethernet Tag ID', '24 bit', 8, 2]]),
        R([['macLen', 'MAC Addr Length', '8 bit', 8, 3], ['mac', 'MAC Address', '48 bit', 16, 3], ['ip', 'IP Address', '变长', 16, 4]])
      ]
    },
    fields: [
      F(['rd', 'Route Distinguisher', '路由区分符', '64 bit', '头部', 0, '区分不同 VPN 中相同的 MAC/IP，使 BGP 能唯一标识路由。', '64 bit', '路由隔离']),
      F(['esi', 'ESI', '以太段标识', '10 byte', '头部', 1, 'Ethernet Segment Identifier，标识 CE 多归属到一组 PE 的链路聚合段。', '10 字节', '多归属']),
      F(['ethTag', 'Ethernet Tag ID', '以太标签', '24 bit', '头部', 2, '区分同一 EVPN 实例内的不同广播域（如不同 VLAN）。', '24 bit', '广播域']),
      F(['macLen', 'MAC Length', 'MAC 长度', '8 bit', '地址', 3, '后续 MAC 地址字段的长度，通常为 48。', '48', '长度指示']),
      F(['mac', 'MAC Address', 'MAC 地址', '48 bit', '地址', 4, '通告的主机 MAC 地址，用于二层转发与 ARP/ND 抑制。', '48 bit', '主机 MAC']),
      F(['ip', 'IP Address', 'IP 地址', '变长', '地址', 5, '可选，关联的主机 IPv4/IPv6 地址，实现 MAC/IP 绑定与三层路由。', 'IPv4/IPv6', '主机 IP'])
    ],
    sections: [
      { id: 'routes', num: '03', title: '主要路由类型', en: 'Route Types', intro: 'EVPN NLRI 用不同 type 承载不同控制信息。', table: T(['类型', '名称', '作用'], [['Type 1', 'Ethernet Auto-Discovery', '多归属与快速收敛'], ['Type 2', 'MAC/IP Advertisement', '发布主机 MAC/IP'], ['Type 3', 'Inclusive Multicast', '组播/广播隧道建立'], ['Type 4', 'Ethernet Segment', 'DF 选举'], ['Type 5', 'IP Prefix', '发布 IP 前缀路由']]) },
      { id: 'learn', num: '04', title: '控制平面学习', en: 'Control-Plane Learning', intro: 'EVPN 用 BGP 分发可达性，取代数据平面泛洪学习。', stack: [{ label: 'CE 接入', names: '主机上线，VTEP 学习本地 MAC' }, { label: 'BGP 通告', names: 'Type 2 路由发布 MAC/IP', focus: true }, { label: '远端同步', names: '其他 VTEP 装入转发表'}, { label: '数据转发', names: 'VXLAN 封装单播直达'}, { label: '优化', names: 'ARP/ND 抑制，减少广播' }] },
      { id: 'multi', num: '05', title: '多归属与冗余', en: 'Multihoming', intro: 'EVPN 原生支持 CE 双归属与负载分担。', table: T(['机制', '作用', '收益'], [['ESI', '标识同一以太段', '多 PE 归属同一 CE'], ['DF 选举', '指定转发者', '避免环路与重复'], ['Aliasing', '远端负载均衡', '充分利用多链路'], ['Mass Withdrawal', '快速撤销路由', '加快收敛']]) },
      { id: 'compare', num: '06', title: '与 VXLAN 的分工', en: 'vs VXLAN', intro: 'EVPN 与 VXLAN 是控制面与数据面的组合关系。', table: T(['维度', 'EVPN', 'VXLAN'], [['层面', '控制平面', '数据平面'], ['功能', '分发 MAC/IP 可达性', '封装二层帧 over UDP'], ['协议', 'MP-BGP', 'UDP 端口 4789'], ['独立', '可配 MPLS 数据面', '可用组播/静态控制']]) }
    ],
    relatedNum: '07',
    related: REL([['VXLAN', 'VXLAN · 常用数据平面', 0], ['BGP', 'BGP · 控制平面协议', 1], ['VLAN', 'VLAN · 二层广播域', 2], ['MPLS', 'MPLS · 另一种数据平面', 3]]),
    reference: 'RFC 8365 · RFC 7432 · RFC 7348'
  },

  {
    file: 'nat-t.html', abbr: 'NAT-T', titleCn: 'NAT 穿越',
    eyebrow: 'NAT Traversal for IPsec · RFC 3947 / 3948',
    crumb: 'TCP/IP / LAYER 3 / NAT-T',
    tagline: '把 ESP 报文封装进 UDP，使 IPsec 流量能穿过 NAT 设备而不破坏完整性与端口映射。',
    facts: [['协议族', 'TCP/IP · VPN'], ['OSI 层次', '第 3 层'], ['标准', 'RFC 3947 / 3948'], ['封装', 'UDP 端口 4500'], ['检测', 'IKE Vendor ID'], ['对象', 'ESP over NAT']],
    overview: {
      paras: [
        'IPsec 的 ESP（IP 协议号 50）没有端口概念，经过 NAT 时无法建立端口映射，且 NAT 改写 IP 地址会破坏 ESP 的完整性校验。NAT-T 通过Detection 发现路径上的 NAT，然后把 ESP 封装进 UDP（端口 4500），让 NAT 能正常做端口映射与转发。',
        'NAT-T 分为两段：IKE 阶段用 UDP 4500 并在载荷前加 4 字节零值 Non-ESP Marker 以区分 IKE 与 ESP；数据阶段把 ESP 包放进 UDP 4500。为应对 NAT 改写地址，IKE 使用 NAT-D 载荷检测 NAT 并切换到 UDP 封装模式，同时用 UDP 校验和保持完整性。'
      ],
      callout: { title: '为什么从 ESP 页拆出', text: 'ESP 定义的是加密认证载荷本身的格式（SPI、序列号、密文、认证数据）；NAT-T 定义的是发现 NAT 的 IKE 扩展、UDP 4500 封装、Non-ESP Marker 与端口映射维护。它是一套叠加在 ESP 之上的穿越机制，有独立的 RFC 与报文封装。' }
    },
    format: {
      title: 'NAT-T UDP 封装', en: 'UDP-Encapsulated ESP',
      intro: 'NAT-T 把 ESP 报文放进 UDP 4500；IKE 流量在同一端口用 Non-ESP Marker 区分。',
      diagramTitle: 'NAT-T · UDP(4500) + [NON-ESP MARKER] + ESP (SPI / SEQ / CIPHERTEXT / AUTH)',
      diagramSub: 'UDP 头 · 标记 · SPI · 序列号 · 密文 · 认证',
      maxBits: 32, hideRuler: true,
      legend: L([[0, 'UDP 头'], [1, '标记'], [2, 'SPI'], [3, '序列号'], [4, '密文'], [5, '认证']]),
      rows: [
        R([['udp', 'UDP Header', '8 bit', 8, 0], ['marker', 'Non-ESP Marker', '32 bit', 8, 1], ['spi', 'SPI', '32 bit', 8, 2], ['seq', 'Sequence', '32 bit', 8, 3]]),
        R([['cipher', 'Ciphertext', '变长', 16, 4], ['auth', 'ICV', '变长', 16, 5]])
      ]
    },
    fields: [
      F(['udp', 'UDP Header', 'UDP 头', '8 bit', '封装', 0, '源/目的端口均为 4500，让 NAT 建立并维护端口映射，承载封装后的 ESP。', '端口 4500', 'NAT 映射']),
      F(['marker', 'Non-ESP Marker', '非 ESP 标记', '32 bit', '封装', 1, 'IKE 消息在 UDP 4500 上发送时前置 4 字节全零，用来与 ESP 流量区分；ESP 报文无此标记。', '4 字节 0', '流量区分']),
      F(['spi', 'SPI', '安全参数索引', '32 bit', 'ESP', 2, 'Security Parameter Index，与对端地址一起唯一确定一个 SA（安全关联）。', '32 bit', 'SA 标识']),
      F(['seq', 'Sequence', '序列号', '32 bit', 'ESP', 3, '递增序列号，用于抗重放攻击。', '递增', '抗重放']),
      F(['cipher', 'Ciphertext', '密文', '变长', 'ESP', 4, '加密后的载荷与 IV，承载被保护的数据。', '加密载荷', '机密性']),
      F(['auth', 'ICV', '完整性校验值', '变长', 'ESP', 5, '完整性校验值，覆盖 UDP 头之后的内容，弥补 NAT 改写地址带来的校验问题。', 'HMAC', '完整性'])
    ],
    sections: [
      { id: 'detect', num: '03', title: 'NAT 检测与协商', en: 'NAT Detection', intro: 'IKE 在建立 SA 时判断路径上是否存在 NAT。', table: T(['步骤', '机制', '作用'], [['1', 'Vendor ID 载荷', '双方声明支持 NAT-T'], ['2', 'NAT-D 载荷', '交换地址/端口哈希，判断哪侧在 NAT 后'], ['3', '切换端口', '从 UDP 500 迁移到 UDP 4500'], ['4', 'UDP 封装 ESP', '数据阶段用 UDP 承载 ESP']]) },
      { id: 'keepalive', num: '04', title: 'NAT 映射维护', en: 'Keepalive', intro: 'NAT 映射有超时，NAT-T 用保活维持端口可用。', table: T(['机制', '说明', '目的'], [['NAT Keepalive', '周期性发送小 UDP 包', '刷新 NAT 映射'], ['默认间隔', '约 20 秒', '短于典型 NAT 超时'], ['DPD', '死亡对等体检测', '发现对端不可达']]) },
      { id: 'format', num: '05', title: '封装层次', en: 'Encapsulation', intro: 'NAT-T 在外层 UDP 中承载 ESP 或 IKE。', stack: [{ label: '应用', names: 'IP 流量' }, { label: 'ESP', names: '加密认证的 ESP 载荷' }, { label: 'NAT-T', names: 'UDP 4500 + Non-ESP Marker', focus: true }, { label: 'IP', names: '外层 IPv4 / IPv6' }, { label: 'NAT', names: '端口映射与转发' }] },
      { id: 'compare', num: '06', title: '与原生 ESP 对比', en: 'vs ESP', intro: 'NAT-T 是为穿越 NAT 而增加的封装层。', table: T(['维度', '原生 ESP', 'NAT-T'], [['IP 协议号', '50', 'UDP 17'], ['端口', '无', '4500'], ['NAT 穿越', '不友好', '支持'], ['开销', '较小', '额外 UDP 头']]) }
    ],
    relatedNum: '07',
    related: REL([['ESP', 'ESP · 被封装的协议', 0], ['IKEv2', 'IKEv2 · 协商协议', 1], ['NAT', 'NAT · 穿越对象', 2], ['UDP', 'UDP · 承载协议', 3]]),
    reference: 'RFC 3947 · RFC 3948 · RFC 4303'
  }
];

PAGES.forEach(p => {
  (p.sections || []).forEach(s => { if (typeof s.intro === 'string') s.intro = [s.intro]; });
  if (typeof p.format.intro === 'string') p.format.intro = [p.format.intro];
  fs.writeFileSync(path.join(OUT, p.file.replace('.html', '.json')), JSON.stringify(p, null, 2) + '\n', 'utf8');
  console.log('生成', p.file, '字段', p.fields.length, '方块', p.format.rows.flat().length);
});
