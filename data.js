/* 网络协议全景图 — 数据层
 * 结构：族 → OSI 层 → [缩写, 中文名, 一句话说明, 标准/出处]
 */

const FAMILIES = [
  { id: 'tcpip', zh: 'TCP/IP', en: 'TCP/IP SUITE', note: '互联网主干协议族' },
  { id: 'iso',   zh: 'ISO / OSI', en: 'OSI MODEL', note: '开放系统互连参考模型' },
  { id: 'iot',   zh: '物联网', en: 'IOT & M2M', note: '受限设备与低功耗网络' },
  { id: 'ics',   zh: '工业控制', en: 'INDUSTRIAL CONTROL', note: 'SCADA / 现场总线 / 电力' },
  { id: 'voip',  zh: '语音视频', en: 'VOIP & RTC', note: '实时会话与媒体传输' },
  { id: 'vpn',   zh: 'VPN / 安全', en: 'VPN & SECURITY', note: '加密、认证与访问控制' },
  { id: 'ms',    zh: 'Microsoft', en: 'MICROSOFT', note: 'Windows 与 AD 生态' },
  { id: 'ibm',   zh: 'IBM', en: 'IBM / MAINFRAME', note: '大型机与消息中间件' }
];

const LAYERS = [
  { id: 7, zh: '应用层', en: 'APPLICATION' },
  { id: 6, zh: '表示层', en: 'PRESENTATION' },
  { id: 5, zh: '会话层', en: 'SESSION' },
  { id: 4, zh: '传输层', en: 'TRANSPORT' },
  { id: 3, zh: '网络层', en: 'NETWORK' },
  { id: 2, zh: '数据链路层', en: 'DATA LINK' },
  { id: 1, zh: '物理层', en: 'PHYSICAL' }
];

const DATA = {
  tcpip: {
    7: [
      ['HTTP', '超文本传输协议', 'Web 客户端与服务器之间的请求/响应协议，无状态。', 'RFC 9110'],
      ['HTTP/2', '超文本传输协议 2', '多路复用与头部压缩，二进制分帧。', 'RFC 9113'],
      ['HTTP/3', '超文本传输协议 3', '基于 QUIC，0-RTT 建连并避免队头阻塞。', 'RFC 9114'],
      ['HTTPS', '安全超文本传输', 'HTTP over TLS，提供加密与身份认证。', 'RFC 9110'],
      ['FTP', '文件传输协议', '控制连接与数据连接双通道传输文件。', 'RFC 959'],
      ['SFTP', 'SSH 文件传输协议', '基于 SSH 的安全文件传输与管理。', 'RFC 4253'],
      ['TFTP', '简单文件传输协议', '基于 UDP 的极简传输，常用于设备引导。', 'RFC 1350'],
      ['SMTP', '简单邮件传输协议', '发送电子邮件的推式协议。', 'RFC 5321'],
      ['POP3', '邮局协议 v3', '将邮件从服务器拉取到本地。', 'RFC 1939'],
      ['IMAP', '互联网消息访问协议', '在服务器端管理邮箱并同步状态。', 'RFC 3501'],
      ['DNS', '域名系统', '把域名解析为 IP，互联网核心目录服务。', 'RFC 1035'],
      ['DNSSEC', 'DNS 安全扩展', '为 DNS 应答提供来源验证与完整性。', 'RFC 4033'],
      ['mDNS', '多播 DNS', '局域网内无服务器的主机名解析。', 'RFC 6762'],
      ['DHCP', '动态主机配置协议', '自动分配 IP、网关与 DNS 等配置。', 'RFC 2131'],
      ['BOOTP', '引导程序协议', '无盘设备启动时获取地址与镜像。', 'RFC 951'],
      ['Telnet', '远程终端协议', '明文远程登录，已被 SSH 大量取代。', 'RFC 854'],
      ['SSH', '安全外壳协议', '加密远程登录、命令执行与隧道。', 'RFC 4251'],
      ['SNMP', '简单网络管理协议', '网络设备监控与管理，使用 MIB 与 Trap。', 'RFC 1157'],
      ['Syslog', '系统日志协议', '设备与主机发送日志消息的标准。', 'RFC 5424'],
      ['NTP', '网络时间协议', '分层时钟源同步网络设备时间。', 'RFC 5905'],
      ['LDAP', '轻量目录访问协议', '访问和维护目录信息，常用于账号体系。', 'RFC 4511'],
      ['RPC', '远程过程调用', '像调用本地函数一样调用远端服务。', 'RFC 7047'],
      ['gRPC', '高性能 RPC 框架', 'HTTP/2 + Protocol Buffers，云原生常用。', 'gRPC'],
      ['NFS', '网络文件系统', 'Unix/Linux 环境下的共享文件系统。', 'RFC 7530'],
      ['WebSocket', '全双工通信协议', '单条 TCP 连接上的双向实时通信。', 'RFC 6455'],
      ['XMPP', '可扩展消息与存在协议', '基于 XML 的即时通信与在线状态。', 'RFC 6120'],
      ['RTSP', '实时流协议', '控制流媒体的播放、暂停与定位。', 'RFC 2326'],
      ['SOAP', '简单对象访问协议', '基于 XML 的 Web Service 消息交换。', 'W3C'],
      ['GraphQL', 'API 查询语言', '客户端按需声明所需数据的查询运行时。', '—'],
      ['WHOIS', '域名查询协议', '查询域名与 IP 的注册信息。', 'RFC 3912'],
      ['NNTP', '网络新闻传输协议', 'Usenet 新闻组文章的分发与读取。', 'RFC 3977'],
      ['IRC', '互联网中继聊天', '早期实时多人聊天协议。', 'RFC 1459'],
      ['BitTorrent', '对等文件分发', '基于 P2P 的分块下载与做种机制。', 'BEP'],
      ['Gopher', '菜单式信息检索', 'Web 之前的层次化信息检索协议。', 'RFC 1436'],
      ['Finger', '用户信息查询', '查询远程主机用户信息，基本弃用。', 'RFC 742']
    ],
    4: [
      ['TCP', '传输控制协议', '面向连接、可靠、有序的字节流传输。', 'RFC 9293'],
      ['UDP', '用户数据报协议', '无连接、低开销的数据报传输。', 'RFC 768'],
      ['SCTP', '流控制传输协议', '兼顾可靠性与多流、多宿主特性。', 'RFC 4960'],
      ['DCCP', '数据报拥塞控制协议', '为不可靠数据报提供拥塞控制。', 'RFC 4340'],
      ['QUIC', '快速 UDP 互联网连接', '基于 UDP 的加密传输，HTTP/3 底座。', 'RFC 9000'],
      ['TLS', '传输层安全协议', '在传输层之上提供加密与身份认证。', 'RFC 8446'],
      ['UDP-Lite', '轻量用户数据报', '允许部分报文受损仍交付，适合多媒体。', 'RFC 3828'],
      ['RSVP', '资源预留协议', '沿路径为 QoS 预留网络资源。', 'RFC 2205']
    ],
    3: [
      ['IP', '互联网协议', '核心分组交换协议，尽力而为寻址与路由。', 'RFC 791'],
      ['IPv4', '网际协议 v4', '32 位地址空间的 IP 版本。', 'RFC 791'],
      ['IPv6', '网际协议 v6', '128 位地址空间，改进报头与扩展。', 'RFC 8200'],
      ['ICMP', '互联网控制报文协议', '传递诊断与错误报文，ping/traceroute。', 'RFC 792'],
      ['ICMPv6', '互联网控制报文 v6', 'IPv6 的控制报文，承载邻居发现。', 'RFC 4443'],
      ['IGMP', '互联网组管理协议', 'IPv4 组播成员管理。', 'RFC 3376'],
      ['MLD', '组播监听发现', 'IPv6 组播成员管理。', 'RFC 3810'],
      ['BGP', '边界网关协议', '自治系统之间的路径矢量路由协议。', 'RFC 4271'],
      ['OSPF', '开放最短路径优先', '基于链路状态的域内路由协议。', 'RFC 2328'],
      ['RIP', '路由信息协议', '基于距离矢量的早期内部网关协议。', 'RFC 2453'],
      ['EIGRP', '增强型内部网关路由', 'Cisco 的高级距离矢量路由协议。', 'Cisco'],
      ['VRRP', '虚拟路由冗余协议', '为默认网关提供高可用。', 'RFC 5798'],
      ['HSRP', '热备份路由协议', 'Cisco 的网关冗余协议。', 'Cisco'],
      ['NAT', '网络地址转换', '私网与公网地址互转，缓解 IPv4 耗尽。', 'RFC 3022'],
      ['PAT', '端口地址转换', 'NAT 的多路复用形式，即 NAT 过载。', 'RFC 3022'],
      ['GRE', '通用路由封装', '把一种协议的报文封装进另一种协议。', 'RFC 2784'],
      ['6to4', 'IPv6 过渡机制', '通过 IPv4 网络传输 IPv6 流量。', 'RFC 3056'],
      ['Teredo', 'Teredo 隧道', '通过 UDP 穿越 NAT 的 IPv6 过渡隧道。', 'RFC 4380'],
      ['RARP', '反向地址解析协议', '由 MAC 地址获取 IP，已被 DHCP 取代。', 'RFC 903'],
      ['CIDR', '无类别域间路由', '可变长前缀的地址分配与路由聚合。', 'RFC 4632']
    ],
    2: [
      ['Ethernet', '以太网', '最广泛的局域网链路层技术。', 'IEEE 802.3'],
      ['ARP', '地址解析协议', '将 IPv4 地址解析为 MAC 地址。', 'RFC 826'],
      ['VLAN', '虚拟局域网', '通过 802.1Q 标签在同一物理网络分段。', 'IEEE 802.1Q'],
      ['STP', '生成树协议', '阻塞冗余链路消除二层环路。', 'IEEE 802.1D'],
      ['RSTP', '快速生成树协议', '收敛速度更快的多实例生成树。', 'IEEE 802.1w'],
      ['MSTP', '多生成树协议', '按 VLAN 组计算多棵生成树。', 'IEEE 802.1s'],
      ['LACP', '链路聚合控制协议', '动态捆绑多条物理链路。', 'IEEE 802.3ad'],
      ['LLDP', '链路层发现协议', '邻居设备发现与拓扑展示。', 'IEEE 802.1AB'],
      ['CDP', '思科发现协议', 'Cisco 设备的邻居发现协议。', 'Cisco'],
      ['PPP', '点对点协议', '在串行链路上承载 IP 等网络层协议。', 'RFC 1661'],
      ['PPPoE', '以太网上的 PPP', '宽带接入中常见的会话封装。', 'RFC 2516'],
      ['HDLC', '高级数据链路控制', '同步串行链路的位透明帧协议。', 'ISO 13209'],
      ['Frame Relay', '帧中继', '广域网分组交换技术，已基本淘汰。', '—'],
      ['ATM', '异步传输模式', '基于 53 字节信元的宽带网络技术。', 'ITU-T'],
      ['FDDI', '光纤分布式数据接口', '双环令牌光纤局域网，早期骨干技术。', 'ANSI X3T9.5'],
      ['Token Ring', '令牌环', '环形局域网技术，IEEE 802.5。', 'IEEE 802.5'],
      ['SLIP', '串行线路 IP', '早期串行 IP 封装，已被 PPP 取代。', 'RFC 1055'],
      ['VXLAN', '虚拟可扩展局域网', '二层帧封装在 UDP 中，支撑大二层网络。', 'RFC 7348'],
      ['MPLS', '多协议标签交换', '基于标签的高速转发，常称 2.5 层。', 'RFC 3031'],
      ['L2TP', '二层隧道协议', '在 IP 网络上承载二层 PPP 会话。', 'RFC 2661']
    ],
    1: [
      ['RS-232', '串行通信接口', '经典异步串行通信电气标准。', 'TIA-232'],
      ['RS-485', '差分串行总线', '抗干扰差分总线，工业现场常用。', 'TIA-485'],
      ['USB', '通用串行总线', '外设连接与供电的标准总线。', 'USB-IF'],
      ['RJ45', '8P8C 连接器', '以太网双绞线的物理接口。', 'IEEE 802.3'],
      ['1000BASE-T', '千兆以太网物理层', '四对双绞线上的千兆传输。', 'IEEE 802.3ab'],
      ['10GBASE-T', '万兆以太网物理层', '双绞线万兆传输标准。', 'IEEE 802.3an'],
      ['SONET/SDH', '同步光网络', '运营商光传输体系，提供级联速率。', 'ITU-T'],
      ['OTN', '光传送网', '大容量光层传送与组网。', 'ITU-T G.709'],
      ['Wi-Fi', '无线保真', '基于 802.11 的无线局域网，跨 L1/L2。', 'IEEE 802.11'],
      ['Bluetooth', '蓝牙', '短距离无线通信技术。', 'IEEE 802.15.1'],
      ['NFC', '近场通信', '极短距离高频无线通信。', 'ISO 14443'],
      ['DSL', '数字用户线路', '在电话铜线上提供宽带接入。', 'ITU-T'],
      ['4–20mA', '电流环', '过程控制经典模拟信号标准。', 'IEC']
    ]
  },

  iso: {
    7: [
      ['X.400', '消息处理系统', 'OSI 的电子邮件标准体系。', 'ITU-T X.400'],
      ['X.500', '目录服务', 'OSI 目录服务标准，LDAP 的前身。', 'ITU-T X.500'],
      ['FTAM', '文件传输访问与管理', 'OSI 的文件传输与访问协议。', 'ISO 8571'],
      ['X.509', '公钥证书格式', '数字证书标准，广泛用于 TLS 与 PKI。', 'ITU-T X.509']
    ],
    6: [
      ['ASN.1', '抽象语法标记', '描述数据结构与编码的标准语言。', 'ISO 8824'],
      ['BER', '基本编码规则', 'ASN.1 的可变长编码规则。', 'ISO 8825'],
      ['DER', '可辨别编码规则', 'BER 的规范化子集，证书常用。', 'ISO 8825'],
      ['PER', '压缩编码规则', '更紧凑的 ASN.1 编码方式。', 'ISO 8825']
    ],
    5: [
      ['ISO 8327', 'OSI 会话协议', '管理会话连接与同步点。', 'ISO 8327'],
      ['ACSE', '关联控制服务元素', '建立和释放 OSI 应用关联。', 'ISO 8649']
    ],
    4: [
      ['TP0–TP4', 'OSI 传输服务类别', '五类面向连接/无连接的传输协议。', 'ISO 8073'],
      ['CONS', '面向连接网络服务', 'OSI 的面向连接网络服务。', 'ISO 8348'],
      ['CLNS', '无连接网络服务', 'OSI 的无连接网络服务。', 'ISO 8348']
    ],
    3: [
      ['CLNP', '无连接网络协议', 'OSI 网络层数据报协议。', 'ISO 8473'],
      ['IS-IS', '中间系统到中间系统', '链路状态路由协议，运营商网络常用。', 'ISO 10589'],
      ['ES-IS', '终端系统到中间系统', 'OSI 的主机与路由器发现协议。', 'ISO 9542']
    ],
    2: [
      ['X.25', '分组交换网', '早期广域网分组交换协议栈。', 'ITU-T X.25'],
      ['LAPB', '平衡型链路访问规程', 'X.25 使用的数据链路层协议。', 'ITU-T X.25'],
      ['LLC', '逻辑链路控制', 'IEEE 802.2 的链路层子层。', 'IEEE 802.2'],
      ['IPX', '互联网分组交换', 'Novell NetWare 的网络层协议。', 'IPX/SPX']
    ],
    1: [
      ['X.21', '电路交换数据接口', 'OSI 的数据终端接口标准。', 'ITU-T X.21'],
      ['V.35', '宽带调制解调器接口', '早期同步串行数据接口标准。', 'ITU-T V.35']
    ]
  },

  iot: {
    7: [
      ['MQTT', '消息队列遥测传输', '轻量发布/订阅消息协议，IoT 事实标准。', 'OASIS'],
      ['CoAP', '受限应用协议', '基于 UDP 的轻量 RESTful 协议。', 'RFC 7252'],
      ['LwM2M', '轻量机器到机器管理', '设备管理、固件升级与遥测协议。', 'OMA'],
      ['oneM2M', '跨行业 IoT 平台框架', '统一的 M2M 服务层规范。', 'oneM2M'],
      ['DDS', '数据分发服务', '实时发布/订阅中间件，工业与车联网常用。', 'OMG'],
      ['AMQP', '高级消息队列协议', '面向消息中间件的开放标准。', 'OASIS'],
      ['Matter', '智能家居互联标准', '基于 IP 的跨品牌智能家居协议。', 'CSA']
    ],
    6: [
      ['CBOR', '简洁二进制对象表示', '紧凑的二进制数据序列化格式。', 'RFC 8949'],
      ['JSON', '对象简谱', '轻量文本数据交换格式。', 'RFC 8259'],
      ['MessagePack', '高效二进制序列化', '紧凑高效的二进制对象表示。', 'MsgPack'],
      ['Exi', '高效 XML 交换', '为受限设备压缩 XML 数据。', 'W3C']
    ],
    5: [
      ['MQTT-SN', '传感器网络版 MQTT', '面向 UDP 与休眠设备的传感器版本。', 'MQTT-SN'],
      ['CoAP Observe', 'CoAP 观察机制', '基于 CoAP 的资源订阅扩展。', 'RFC 7641']
    ],
    4: [
      ['6LoWPAN', '低功耗无线个域网 IPv6', '在 IEEE 802.15.4 上承载 IPv6。', 'RFC 4944'],
      ['RPL', '低功耗有损网络路由', '面向 LLN 的距离矢量路由协议。', 'RFC 6550']
    ],
    3: [
      ['LoRaWAN', '远距离广域网', '长距离低功耗广域网的 MAC 层协议。', 'LoRa Alliance'],
      ['Sigfox', '超窄带物联网', '超窄带低功耗广域网技术。', 'Sigfox'],
      ['NB-IoT', '窄带物联网', '基于蜂窝网络的低功耗广域接入。', '3GPP'],
      ['LTE-M', '蜂窝物联网', '蜂窝网络上的低功耗宽带物联网接入。', '3GPP']
    ],
    2: [
      ['Zigbee', '紫蜂协议', '基于 802.15.4 的低功耗 Mesh 网络。', 'IEEE 802.15.4'],
      ['Z-Wave', 'Z-Wave 协议', '智能家居无线 Mesh 协议，sub-GHz。', 'Z-Wave'],
      ['Thread', 'Thread 协议', '基于 IPv6 的低功耗 Mesh 网络协议。', 'Thread'],
      ['BLE GATT', '低功耗蓝牙属性协议', 'BLE 设备间的数据交换规范。', 'Bluetooth SIG'],
      ['IEEE 802.15.4', '低速无线个域网', '低速率无线个人局域网标准。', 'IEEE 802.15.4'],
      ['6TiSCH', 'IPv6  over TSCH', '工业物联网的确定性无线调度。', 'RFC 9036']
    ],
    1: [
      ['LoRa', '远距离调制', 'Semtech 的扩频调制物理层技术。', 'LoRa'],
      ['BLE PHY', '低功耗蓝牙物理层', 'BLE 的 1M/2M/Coded 物理层。', 'Bluetooth 5'],
      ['LoRaWAN Class', 'LoRaWAN 设备类别', 'A/B/C 三类设备的功耗与延时策略。', 'LoRa Alliance']
    ]
  },

  ics: {
    7: [
      ['OPC UA', 'OPC 统一架构', '跨平台、安全、面向服务的工业通信标准。', 'IEC 62541'],
      ['OPC DA', 'OPC 数据访问', '经典 Windows 过程控制数据访问。', 'OPC Foundation'],
      ['OPC HDA', 'OPC 历史数据访问', '访问历史趋势与归档数据。', 'OPC Foundation'],
      ['Modbus TCP', 'Modbus TCP', '把 Modbus 帧封装在 TCP 中传输。', 'Modbus Org'],
      ['EtherNet/IP', '工业以太网协议', '基于 CIP 的工业以太网应用协议。', 'ODVA'],
      ['PROFINET', '过程现场网络', '西门子主导的工业以太网标准。', 'IEC 61158'],
      ['IEC 61850', '变电站通信标准', '电力自动化通信体系，含 MMS/GOOSE/SV。', 'IEC 61850'],
      ['DNP3', '分布式网络协议', '电力、水利等 SCADA 通信协议。', 'DNP3'],
      ['IEC 104', 'IEC 60870-5-104', '电力监控远动协议，基于 TCP。', 'IEC 60870'],
      ['IEC 101', 'IEC 60870-5-101', '串行链路上的远动通信协议。', 'IEC 60870'],
      ['S7comm', '西门子 S7 协议', '西门子 PLC 的通信协议。', 'Siemens'],
      ['FINS', 'FINS 协议', '欧姆龙 PLC 的网络通信协议。', 'Omron'],
      ['Melsec-Q', 'Melsec 协议', '三菱电机 PLC 通信协议。', 'Mitsubishi'],
      ['CIP', '通用工业协议', 'EtherNet/IP、DeviceNet、ControlNet 的核心。', 'ODVA']
    ],
    4: [
      ['MMS', '制造报文规范', '工业设备间交换实时对象数据。', 'ISO 9506'],
      ['GOOSE', '通用面向对象变电站事件', '变电站内快速事件分发。', 'IEC 61850'],
      ['SV', '采样值', '电压电流采样值的组播传输。', 'IEC 61850']
    ],
    3: [
      ['PROFINET IRT', '等时实时 PROFINET', '为运动控制提供确定性和同步。', 'IEC 61158'],
      ['EtherNet/IP CIP', 'CIP 同步运动', '基于 CIP Motion 的实时控制。', 'ODVA']
    ],
    2: [
      ['EtherCAT', '以太网控制自动化', '实时工业以太网，主从环形拓扑。', 'ETG'],
      ['PROFIBUS', '过程现场总线', '西门子主导的现场总线标准。', 'IEC 61158'],
      ['DeviceNet', '设备网', '基于 CAN 的工业现场总线。', 'ODVA'],
      ['CANopen', 'CAN 开放协议', '基于 CAN 的设备层协议。', 'CiA'],
      ['Foundation Fieldbus', '基金会现场总线', '过程自动化的数字现场总线。', 'FF'],
      ['HART', '可寻址远程传感器', '在 4–20mA 上叠加数字通信。', 'HART'],
      ['CC-Link', '控制通信链路', '三菱主导的现场总线标准。', 'CC-Link'],
      ['POWERLINK', '以太网 POWERLINK', '基于以太网的实时工业通信。', 'EPSG'],
      ['SERCOS III', '数字伺服接口', '运动控制的实时数字接口。', 'IEC 61491'],
      ['MECHATROLINK', '运动控制总线', '伺服与运动控制现场总线。', 'MMA'],
      ['ControlNet', '控制网', '确定性工业控制网络。', 'ODVA'],
      ['BACnet', '楼宇自动控制网络', '智能楼宇系统集成协议。', 'ISO 16484-5'],
      ['KNX', '楼宇自动化总线', '智能家居与楼宇控制标准。', 'ISO/IEC 14543'],
      ['Modbus RTU', 'Modbus RTU', '串行链路上的二进制 Modbus 帧。', 'Modbus Org'],
      ['Modbus ASCII', 'Modbus ASCII', '以 ASCII 字符编码的 Modbus 帧。', 'Modbus Org']
    ],
    1: [
      ['CAN', '控制器局域网络', '车载与工业现场的实时串行总线。', 'ISO 11898'],
      ['PROFIBUS PA', '过程自动化物理层', '本质安全的总线供电物理层。', 'IEC 61158-2'],
      ['HART FSK', 'HART 频移键控', '叠加在模拟信号上的数字调制。', 'HART']
    ]
  },

  voip: {
    7: [
      ['SIP', '会话发起协议', '创建、修改与终止实时多媒体会话。', 'RFC 3261'],
      ['SDP', '会话描述协议', '描述媒体类型、编解码与传输地址。', 'RFC 4566'],
      ['H.323', '多媒体通信框架', 'ITU-T 的视频会议与 VoIP 体系。', 'ITU-T H.323'],
      ['MGCP', '媒体网关控制协议', '控制媒体网关的瘦客户端协议。', 'RFC 2705'],
      ['H.248', 'Megaco 媒体网关控制', '更通用的媒体网关控制协议。', 'RFC 3525'],
      ['IAX2', 'Asterisk 交换协议', 'Asterisk 的轻量 VoIP 协议。', 'IAX2'],
      ['SCCP', 'Skinny 客户端控制', 'Cisco IP 电话使用的控制协议。', 'Cisco'],
      ['T.38', 'IP 传真协议', '在 IP 网络上实时传输传真。', 'ITU-T T.38'],
      ['ENUM', '电话号码映射', '把 E.164 号码映射为 DNS 中的 URI。', 'RFC 3761']
    ],
    6: [
      ['RTP', '实时传输协议', '承载实时音视频数据，通常基于 UDP。', 'RFC 3550'],
      ['RTCP', '实时传输控制协议', 'RTP 的 QoS 反馈与媒体同步。', 'RFC 3550'],
      ['SRTP', '安全实时传输协议', '为 RTP 提供加密与认证。', 'RFC 3711'],
      ['Opus', 'Opus 音频编解码', '低延迟、全带宽的开源音频编码。', 'RFC 6716'],
      ['G.711', '脉冲编码调制语音', '64 kbps 的 PCM 语音编码。', 'ITU-T G.711'],
      ['G.729', '低码率语音编码', '8 kbps 共轭结构代数激励线性预测。', 'ITU-T G.729'],
      ['G.722', '宽带语音编码', '7 kHz 宽带语音编码。', 'ITU-T G.722'],
      ['AMR', '自适应多速率编解码', '移动通信中的语音编码标准。', '3GPP'],
      ['SILK', 'SILK 语音编码', 'Skype 开源的低延迟语音编码。', 'IETF'],
      ['iLBC', '互联网低比特率编解码', '丢包环境下稳健的语音编码。', 'RFC 3951']
    ],
    5: [
      ['H.245', 'H.245 控制协议', 'H.323 的媒体能力交换与控制。', 'ITU-T H.245'],
      ['H.225', 'H.225 呼叫信令', 'H.323 的呼叫建立与 RAS 信令。', 'ITU-T H.225'],
      ['Q.931', 'Q.931 呼叫控制', 'ISDN 呼叫控制，用于 H.225。', 'ITU-T Q.931'],
      ['MSRP', '即时消息会话中继', '在 SIP 会话中传输即时消息。', 'RFC 4975']
    ],
    4: [
      ['WebRTC', '网页实时通信', '浏览器端实时音视频通信框架。', 'W3C'],
      ['STUN', '会话遍历实用工具', '发现公网映射地址，辅助 NAT 穿越。', 'RFC 8489'],
      ['TURN', '中继穿越 NAT', '通过中继服务器转发媒体。', 'RFC 8656'],
      ['ICE', '交互式连接建立', '在候选路径中选择最佳通信链路。', 'RFC 8445'],
      ['RTCP XR', 'RTP 扩展报告', '更细粒度的媒体质量统计。', 'RFC 3611']
    ],
    3: [
      ['DNS SRV', 'DNS 服务定位', '通过 DNS 发现 SIP 等服务端点。', 'RFC 2782']
    ]
  },

  vpn: {
    7: [
      ['Kerberos', '网络认证协议', '基于票据的对称密钥身份认证。', 'RFC 4120'],
      ['RADIUS', '远程用户拨号认证', '集中式 AAA 协议，常用于接入认证。', 'RFC 2865'],
      ['TACACS+', '终端访问控制器', 'Cisco 的 AAA 协议，分离认证与授权。', 'RFC 1492'],
      ['802.1X', '端口网络访问控制', '基于端口的准入控制框架。', 'IEEE 802.1X'],
      ['EAP', '可扩展认证协议', '承载多种认证方法的认证框架。', 'RFC 3748'],
      ['OAuth 2.0', '开放授权框架', '授权第三方应用访问资源的标准。', 'RFC 6749'],
      ['OIDC', 'OpenID Connect', '构建在 OAuth 2.0 之上的身份层。', 'OIDC'],
      ['PGP', 'Pretty Good Privacy', '端到端邮件与文件加密。', 'RFC 4880'],
      ['S/MIME', '安全多用途邮件扩展', '基于 X.509 的安全邮件标准。', 'RFC 8551'],
      ['WPA3', 'Wi-Fi 保护访问 3', '最新 Wi-Fi 安全认证标准。', 'Wi-Fi Alliance'],
      ['WPA2', 'Wi-Fi 保护访问 2', 'AES-CCMP 的 Wi-Fi 安全标准。', 'IEEE 802.11i']
    ],
    6: [
      ['TLS 1.3', '传输层安全 1.3', '现代加密协议，1-RTT 与前向保密。', 'RFC 8446'],
      ['SSL', '安全套接字层', 'TLS 的前身，已弃用。', 'SSL 3.0'],
      ['DTLS', '数据报传输层安全', 'TLS 在 UDP 上的对应版本。', 'RFC 6347'],
      ['mTLS', '双向 TLS', '客户端与服务端互相验证证书。', 'RFC 8446']
    ],
    4: [
      ['OpenVPN', '开放 VPN', '开源 SSL VPN，基于 TLS 与 UDP。', 'OpenVPN'],
      ['WireGuard', 'WireGuard VPN', '现代高性能 VPN，基于 Noise 框架。', 'RFC 9579'],
      ['SSTP', '安全套接字隧道协议', '微软基于 HTTPS 的 VPN 隧道。', 'MS-SSTP'],
      ['OpenConnect', '开放连接 VPN', '兼容 Cisco AnyConnect 的 VPN 协议。', 'OpenConnect'],
      ['SOCKS', '套接字安全协议', '通用代理协议，SOCKS5 支持 UDP 与认证。', 'RFC 1928'],
      ['HTTP CONNECT', 'HTTP 隧道方法', '通过 HTTP 代理建立 TCP 隧道。', 'RFC 9110'],
      ['SSH 隧道', 'SSH 端口转发', '通过 SSH 安全转发 TCP 连接。', 'RFC 4254']
    ],
    3: [
      ['IPsec', 'IP 安全协议套件', '在网络层提供加密与认证。', 'RFC 4301'],
      ['ESP', '封装安全载荷', 'IPsec 的加密与认证载荷。', 'RFC 4303'],
      ['AH', '认证头', 'IPsec 的认证载荷，不提供加密。', 'RFC 4302'],
      ['IKEv2', '互联网密钥交换 v2', 'IPsec 的密钥协商协议。', 'RFC 7296'],
      ['ISAKMP', '安全关联密钥管理', '协商安全关联与密钥管理。', 'RFC 2408'],
      ['NAT-T', 'NAT 穿越', 'IPsec 在 NAT 环境下的封装机制。', 'RFC 3947'],
      ['IPsec NAT-T', 'IPsec + NAT-T', 'IPsec 与 NAT-T 的典型组合。', 'RFC 3947']
    ],
    2: [
      ['MACsec', '媒体访问控制安全', 'IEEE 802.1AE 二层链路加密。', 'IEEE 802.1AE'],
      ['L2TP', '二层隧道协议', '在 IP 网络上承载二层会话。', 'RFC 2661'],
      ['MPPE', '微软点对点加密', '用于 PPTP 的链路加密。', 'RFC 3078']
    ]
  },

  ms: {
    7: [
      ['SMB', '服务器消息块', 'Windows 文件与打印机共享协议。', 'MS-SMB'],
      ['SMB2/3', 'SMB 2/3', '现代 SMB，性能与安全显著增强。', 'MS-SMB2'],
      ['CIFS', '通用互联网文件系统', 'SMB 的互联网标准化名称。', 'RFC 6194'],
      ['MSRPC', '微软远程过程调用', 'DCE/RPC 的微软扩展实现。', 'MS-RPCE'],
      ['DCOM', '分布式组件对象模型', '跨进程的 COM 对象调用。', 'MS-DCOM'],
      ['MAPI', '消息应用编程接口', 'Outlook 与 Exchange 的邮件接口。', 'MS-MAPI'],
      ['TDS', '表格数据流', 'SQL Server 的客户端通信协议。', 'MS-TDS'],
      ['MSMQ', '微软消息队列', 'Windows 的异步消息中间件。', 'MS-MQMQ'],
      ['WMI', 'Windows 管理规范', '系统管理与查询接口。', 'MS-WMI'],
      ['WinRM', 'Windows 远程管理', '基于 SOAP/HTTP 的远程管理。', 'MS-WSMV'],
      ['RDP', '远程桌面协议', '图形化远程桌面访问。', 'MS-RDPBCGR'],
      ['NTLM', 'NT LAN Manager', '微软挑战/响应认证协议。', 'MS-NLMP'],
      ['LM', 'LanManager 认证', '早期散列认证，已弃用。', 'MS-LM'],
      ['MS-CHAPv2', '微软质询握手认证 v2', '微软的 PPP 认证协议。', 'RFC 2759'],
      ['DirectAccess', '无缝远程接入', 'Windows 的始终在线 VPN 技术。', 'Microsoft']
    ],
    5: [
      ['NetBIOS', '网络基本输入输出', '提供名称、会话与数据报服务。', 'RFC 1001'],
      ['NetBEUI', 'NetBIOS 扩展用户接口', '不可路由的早期局域网协议。', 'Microsoft'],
      ['WINS', 'Windows 互联网名称服务', 'NetBIOS 名称到 IP 的解析服务。', 'RFC 1001']
    ],
    4: [
      ['SMB over QUIC', '基于 QUIC 的 SMB', '通过 QUIC 承载 SMB，适合移动与公网。', 'MS-SMB2'],
      ['MSRPC over HTTP', 'HTTP 上的 MSRPC', '通过 HTTP 隧道传输 RPC。', 'MS-RPCH']
    ],
    2: [
      ['PPTP', '点对点隧道协议', '微软主导的早期 VPN 隧道协议。', 'RFC 2637'],
      ['NetBEUI Frames', 'NetBEUI 帧', 'NetBEUI 在链路层的帧格式。', 'Microsoft']
    ]
  },

  ibm: {
    7: [
      ['SNA', '系统网络架构', 'IBM 大型机的网络体系架构。', 'IBM SNA'],
      ['APPC', '高级程序间通信', 'SNA 的对等程序通信架构。', 'IBM'],
      ['LU 6.2', '逻辑单元 6.2', 'APPC 使用的逻辑单元类型。', 'IBM'],
      ['TN3270', 'Telnet 3270 仿真', '通过 TCP/IP 访问 3270 终端。', 'RFC 1576'],
      ['TN5250', 'Telnet 5250 仿真', '访问 AS/400 的 5250 终端。', 'RFC 2877'],
      ['IBM MQ', 'IBM 消息队列', '企业级消息中间件，原 MQSeries。', 'IBM MQ'],
      ['DRDA', '分布式关系数据库架构', 'DB2 的分布式数据库访问协议。', 'IBM DRDA'],
      ['CICS', '客户信息控制系统', '大型机在线事务处理系统。', 'IBM'],
      ['IMS', '信息管理系统', '层次数据库与事务处理系统。', 'IBM']
    ],
    4: [
      ['VTAM', '虚拟电信访问方法', 'SNA 的通信子系统。', 'IBM'],
      ['APPN', '高级对等网络', 'SNA 的对等路由与网络架构。', 'IBM'],
      ['HPR', '高性能路由', 'APPN 的高速路由增强。', 'IBM'],
      ['AnyNet', 'AnyNet 网关', '在 TCP/IP 上承载 SNA 等协议。', 'IBM'],
      ['DLSw', '数据链路交换', '通过 IP 网络桥接 SNA/NetBIOS 流量。', 'RFC 1795']
    ],
    3: [
      ['SNA Routing', 'SNA 路由', 'SNA 网络中的路径选择与转发。', 'IBM'],
      ['Enterprise Extender', '企业扩展器', '在 IP 网络上传输 SNA APPN 流量。', 'RFC 2353']
    ],
    2: [
      ['SDLC', '同步数据链路控制', 'SNA 使用的同步链路层协议。', 'IBM SDLC'],
      ['Token Ring', '令牌环', 'IBM 提出的环形局域网技术。', 'IEEE 802.5']
    ]
  }
};

/* 关系线：[上层/依赖方, 下层/被依赖方]。用于绘制协议之间的承载与往来关系。 */
const RELATIONS = [
  ['HTTP','TCP'], ['HTTPS','TLS'], ['TLS','TCP'], ['HTTP/2','TCP'], ['HTTP/3','QUIC'],
  ['QUIC','UDP'], ['FTP','TCP'], ['SFTP','SSH'], ['SSH','TCP'], ['Telnet','TCP'],
  ['SMTP','TCP'], ['POP3','TCP'], ['IMAP','TCP'], ['DNS','UDP'], ['DNS','TCP'],
  ['DNSSEC','DNS'], ['mDNS','UDP'], ['DHCP','UDP'], ['SNMP','UDP'], ['Syslog','UDP'],
  ['NTP','UDP'], ['LDAP','TCP'], ['RPC','UDP'], ['gRPC','HTTP/2'], ['WebSocket','TCP'],
  ['XMPP','TCP'], ['RTSP','TCP'], ['SOAP','HTTP'], ['GraphQL','HTTP'], ['BitTorrent','TCP'],
  ['TCP','IP'], ['UDP','IP'], ['SCTP','IP'], ['DCCP','IP'], ['QUIC','IP'],
  ['IP','IPv4'], ['IP','IPv6'], ['ICMP','IP'], ['ICMPv6','IPv6'], ['IGMP','IP'],
  ['BGP','TCP'], ['OSPF','IP'], ['RIP','UDP'], ['EIGRP','IP'], ['VRRP','IP'],
  ['NAT','IP'], ['GRE','IP'], ['6to4','IPv4'], ['Teredo','UDP'],
  ['IPv4','Ethernet'], ['IPv6','Ethernet'], ['ARP','Ethernet'], ['VLAN','Ethernet'],
  ['STP','Ethernet'], ['RSTP','Ethernet'], ['LACP','Ethernet'], ['LLDP','Ethernet'],
  ['PPPoE','PPP'], ['PPP','HDLC'], ['VXLAN','UDP'], ['MPLS','Ethernet'],
  ['L2TP','UDP'], ['Ethernet','1000BASE-T'], ['Wi-Fi','IEEE 802.15.4'],

  ['X.400','X.500'], ['X.509','TLS'], ['ASN.1','BER'], ['ASN.1','DER'], ['ASN.1','PER'],
  ['ISO 8327','TP0–TP4'], ['ACSE','ISO 8327'], ['TP0–TP4','CLNS'], ['CLNP','IS-IS'],
  ['IS-IS','L2TP'], ['X.25','LAPB'], ['LAPB','V.35'], ['IPX','Ethernet'],

  ['MQTT','TCP'], ['MQTT','TLS'], ['CoAP','UDP'], ['CoAP','DTLS'], ['MQTT-SN','UDP'],
  ['LwM2M','CoAP'], ['oneM2M','MQTT'], ['DDS','UDP'], ['AMQP','TCP'],
  ['6LoWPAN','IEEE 802.15.4'], ['RPL','6LoWPAN'], ['LoRaWAN','LoRa'],
  ['Zigbee','IEEE 802.15.4'], ['Thread','IEEE 802.15.4'], ['BLE GATT','BLE PHY'],
  ['NB-IoT','LTE-M'],

  ['Modbus TCP','TCP'], ['EtherNet/IP','CIP'], ['PROFINET','Ethernet'],
  ['IEC 104','TCP'], ['DNP3','TCP'], ['S7comm','TCP'], ['OPC UA','TCP'],
  ['OPC UA','X.509'], ['MMS','TCP'], ['GOOSE','Ethernet'], ['SV','Ethernet'],
  ['PROFINET IRT','Ethernet'], ['EtherCAT','Ethernet'], ['PROFIBUS','RS-485'],
  ['DeviceNet','CAN'], ['CANopen','CAN'], ['Modbus RTU','RS-485'],
  ['HART','4–20mA'], ['BACnet','Ethernet'], ['KNX','RS-485'],

  ['SIP','UDP'], ['SIP','TCP'], ['SIP','TLS'], ['SDP','SIP'], ['RTP','UDP'],
  ['RTCP','RTP'], ['SRTP','RTP'], ['H.323','H.225'], ['H.225','Q.931'],
  ['H.323','H.245'], ['MGCP','UDP'], ['H.248','MGCP'], ['WebRTC','ICE'],
  ['ICE','STUN'], ['ICE','TURN'], ['WebRTC','SRTP'], ['MSRP','SIP'],
  ['DNS SRV','DNS'], ['ENUM','DNS'], ['Opus','RTP'], ['G.711','RTP'],

  ['Kerberos','UDP'], ['RADIUS','UDP'], ['TACACS+','TCP'], ['EAP','802.1X'],
  ['WPA2','EAP'], ['WPA3','EAP'], ['TLS 1.3','TCP'], ['mTLS','TLS 1.3'],
  ['DTLS','UDP'], ['OpenVPN','UDP'], ['WireGuard','UDP'], ['SSTP','TCP'],
  ['SOCKS','TCP'], ['IPsec','ESP'], ['IPsec','AH'], ['IKEv2','UDP'],
  ['ISAKMP','IKEv2'], ['ESP','IP'], ['AH','IP'], ['NAT-T','UDP'],
  ['MACsec','Ethernet'], ['L2TP','IPsec'], ['PPTP','PPP'], ['MPPE','PPP'],

  ['SMB','TCP'], ['SMB2/3','TCP'], ['SMB over QUIC','QUIC'], ['CIFS','SMB'],
  ['MSRPC','TCP'], ['DCOM','MSRPC'], ['MSRPC over HTTP','HTTP'],
  ['MAPI','TCP'], ['TDS','TCP'], ['RDP','TCP'], ['WinRM','HTTP'],
  ['WMI','MSRPC'], ['NTLM','SMB'], ['WINS','NetBIOS'], ['NetBIOS','UDP'],
  ['NetBEUI','NetBIOS'], ['DirectAccess','IPsec'],

  ['SNA','VTAM'], ['APPC','LU 6.2'], ['LU 6.2','SNA'], ['TN3270','Telnet'],
  ['TN5250','Telnet'], ['IBM MQ','TCP'], ['DRDA','TCP'], ['APPN','HPR'],
  ['Enterprise Extender','UDP'], ['DLSw','TCP'], ['SDLC','SNA'],
  ['AnyNet','SNA'], ['CICS','SNA']
];
