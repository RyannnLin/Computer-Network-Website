// A page number is the 1-based PDF page, not the number printed in the slide footer.
// Each entry has a title, purpose, mechanism and worked example or distinction.
const lectures = {
  1:['网络导论','Introduction',55], 2:['应用层','Application Layer',76],
  3:['传输层','Transport Layer',99],4:['网络层 · 数据平面','Network Layer · Data Plane',66],
  5:['网络层 · 控制平面','Network Layer · Control Plane',84],
  7:['链路层与局域网','Link Layer & LANs',101],8:['无线网络与移动性','Wireless Networks & Mobility',86],
  9:['网络安全','Network Security',52],10:['期末复习','Final Exam Review',119]
}
const layers = {
  5:['应用层','Application Layer','HTTP · DNS · SMTP · P2P',
     '应用进程如何约定消息的格式、含义和交换顺序？','How do processes agree on the format, meaning and order of messages?',
     '应用通过套接字使用传输层。DNS 通常用 UDP 查询，HTTP/1.1 用 TCP，HTTPS 还用 TLS 保护应用数据。','Applications access transport through sockets. DNS typically queries over UDP, HTTP/1.1 runs over TCP, and HTTPS uses TLS to protect application data.'],
  4:['传输层','Transport Layer','TCP · UDP · GBN · SR',
     '如何把数据交给正确的进程，并应对丢包、乱序和拥塞？','How does data reach the right process despite loss, reordering and congestion?',
     'IP 把数据报送到主机，端口把数据分给进程。无线链路的误码和切换也会引发丢包，使 TCP 降低发送速率。','IP delivers to hosts and ports identify processes. Wireless errors and handovers can also cause loss, prompting TCP to slow down.'],
  3:['网络层','Network Layer','IP · DHCP · OSPF · BGP',
     '数据报怎样穿过不同的网络，到达目的主机？','How does a datagram cross multiple networks to reach a host?',
     'IP 用协议号把载荷交给 TCP 或 UDP。向下先选下一跳，再用 ARP 获取其 IPv4 对应的 MAC 地址，每一跳重新封帧。','IP identifies TCP or UDP by protocol number. Below IP, a router selects a next hop, resolves its IPv4 address using ARP and builds a new frame at each hop.'],
  2:['链路层','Link Layer','Ethernet · ARP · Wi-Fi',
     '相邻节点怎样共享信道、传送帧并发现传输差错？','How do neighbors share a channel, deliver frames and detect errors?',
     '网卡把 IP 数据报封装成帧，通过物理层发出。Wi-Fi 可在本跳重传，但端到端的可靠性仍由 TCP 等机制负责。','A network adapter frames an IP datagram and sends it over the physical medium. Local Wi-Fi retries complement end-to-end reliability such as TCP.'],
  1:['物理层','Physical Layer','FDM · TDM · CDMA · SNR',
     '比特如何穿过线缆或无线信道？哪些因素限制速率和距离？','How do bits travel over cables or radio? What limits rate and range?',
     '物理层在介质上传送比特。信噪比降低可能增加误码，链路层用 CRC 检测帧错误，重传又会增加上层时延。','The physical layer carries bits. Low SNR can raise error rates. Frame CRCs catch many errors, while retries add delay for higher layers.']
}
const order=[5,4,3,2,1]
const topics=[]
function topic(id, layer, source, review, related, body){
  const [lecture,pages]=source.split(':')
  const [name,goal,method,example]=body.trim().split('\n').map(row=>row.split('|'))
  topics.push({id,layer,lecture:+lecture,pages,review,related:related.split(' '),name,goal,method,example})
}

topic('sockets',5,'2:3-10','10','mux udp p2p',`
套接字与应用架构|Sockets & application architectures
套接字是应用进程与传输层之间的接口。应用协议还要约定报文类型、语法、语义和收发时机。|Sockets connect processes to transport. Application protocols also specify message types, syntax, semantics and timing.
客户机主动联系常驻服务器。P2P 的对等方可同时请求和提供服务。程序选择传输协议，用 IP 地址和端口定位对端服务。|Clients initiate exchanges with always-on servers. P2P peers both request and serve. Programs select a transport protocol and address a service by IP and port.
同一台主机能同时提供 Web 和邮件服务。IP 只找到主机，TCP 端口 80 和 25 才区分 HTTP 与 SMTP。|One host can serve web and mail. Its IP locates the host, while TCP ports 80 and 25 distinguish HTTP and SMTP.`)
topic('http',5,'2:12-24','11-17','cache cookies dns tcp',`
HTTP · Web 请求与响应|HTTP · Web requests & responses
浏览器按 URL 请求对象。HTTP/1.1 通过 TCP 交换请求和响应，一张页面可能包含 HTML、图片等多个对象。|A browser requests objects by URL. HTTP/1.1 exchanges requests and responses over TCP. A page can include HTML and many images.
请求行含方法、路径、版本，之后是首部、空行和可选正文。GET 取资源，HEAD 只取首部，POST 提交数据，PUT 写入目标资源。响应含状态行，如 200、301、404。|A request line gives method, path and version. Headers, a blank line and optional body follow. GET retrieves, HEAD omits the body, POST submits, PUT writes a target. Responses begin with a status such as 200, 301 or 404.
忽略 DNS、TLS 与发送时间，非持久 HTTP 每个对象需约 2 RTT。1 份 HTML 加 3 幅图串行需 8 RTT。持久连接复用 TCP，非流水线为 5 RTT，三图流水线约 3 RTT。|Ignoring DNS, TLS and transmission, nonpersistent HTTP costs about 2 RTTs per object. One HTML file and three images take 8 RTTs serially. Reusing TCP takes 5 RTTs without pipelining or about 3 with pipelined image requests.`)
topic('cookies',5,'2:25-28','','http auth',`
Cookie 与会话状态|Cookies & session state
HTTP 本身无状态。要在多次请求之间记住购物车，服务器可以让浏览器保存一个标识。|HTTP is stateless. A server can ask the browser to store an identifier so a cart persists between requests.
响应首部 Set-Cookie 设置标识，浏览器保存并在符合域名、路径等条件的请求中带上 Cookie。服务器用标识查后端记录。|Set-Cookie sets an identifier. The browser stores it and sends a Cookie header on requests matching domain, path and other rules. The server looks up its record.
持久连接复用的是传输通道，Cookie 关联的是应用状态。断开 TCP 后仍能识别会话。跨站追踪也带来隐私问题。|Persistence reuses a transport channel. Cookies associate application state across TCP reconnects. Cross-site tracking raises privacy concerns.`)
topic('cache',5,'2:29-35','','http cdn delay',`
Web 缓存与条件 GET|Web caches & conditional GET
代理缓存把最近用过的副本放在用户附近，减少接入链路的负载和等待时间。|A proxy cache keeps copies near users to reduce access-link load and response time.
新鲜副本可直接返回。过期后，缓存可用 If-Modified-Since 发起条件 GET。副本未变化则返回 304，无需重传对象正文。|A fresh copy is served locally. A stale copy can be checked with If-Modified-Since. A 304 response lets the cache reuse the body.
若命中率 40%，命中耗时 10 ms，未命中 2 s，平均耗时为 0.4 × 0.01 + 0.6 × 2 = 1.204 s。未命中流量下降还会减少排队。|With 40% hits at 10 ms and misses at 2 s, mean delay is 0.4 × 0.01 + 0.6 × 2 = 1.204 s. Fewer misses can also shrink queues.`)
topic('mail',5,'2:37-40','18-20','dns tcp signature',`
SMTP、IMAP 与电子邮件|SMTP, IMAP & email
邮件系统由用户代理、邮件服务器和传输协议组成。发信使用推送，收信端按需读取邮箱。|Mail systems combine user agents, mail servers and a transfer protocol. Sending pushes mail. Recipients access a mailbox on demand.
发件服务器把信放入队列，通过 DNS 的 MX 记录找到收件服务器，使用 TCP 上的 SMTP 交付。收件服务器保存到邮箱，暂时无法交付时发送方稍后重试。|The sender queues a message, looks up the destination MX record and delivers over SMTP on TCP. The receiver stores it in a mailbox. Temporary failures trigger later retries.
IMAP 支持在服务器上管理文件夹和同步多端状态。使用网页邮箱时，浏览器与服务商讲 HTTP，服务器间仍可用 SMTP。|IMAP manages server-side folders and syncs clients. Webmail speaks HTTP to a browser while servers still exchange mail over SMTP.`)
topic('dns',5,'2:42-54','21-24','udp cache dhcp',`
DNS · 域名系统|DNS · Domain Name System
DNS 是分层分布式数据库，负责名称解析、主机别名、邮件路由和负载分配。|DNS is a distributed hierarchy for resolving names, aliasing hosts, routing mail and sharing load.
主机向本地解析器提出递归请求。缓存未命中时，解析器通常依次询问根、顶级域和权威服务器。迭代查询返回下一站线索，递归查询要求对方给出最终结果或错误。|A host asks its resolver recursively. On a miss, the resolver usually queries root, TLD and authoritative servers in turn. Iteration returns referrals. Recursion asks for a final answer or error.
A 记录映射 IPv4，NS 指向权威服务器，CNAME 指向规范名，MX 给出邮件服务器。TTL 控制缓存寿命。常规查询多用 UDP 53，截断时可改用 TCP。|A maps to IPv4, NS names a server, CNAME gives a canonical name and MX selects a mail exchanger. TTL limits cache life. Most queries use UDP 53, with TCP available after truncation.`)
topic('p2p',5,'2:56-64','','sockets throughput cdn',`
P2P 分发与 BitTorrent|P2P distribution & BitTorrent
分发 F 比特给 N 个用户时，中心服务器上传可能成为瓶颈。对等方可以把已收到的块再上传给别人。|When distributing F bits to N users, server upload can bottleneck. Peers can upload blocks they already have.
设服务器上传速率为 uₛ，最慢下载速率为 dₘᵢₙ。客户机模式时间下界为 max(NF/uₛ, F/dₘᵢₙ)。P2P 下界为 max(F/uₛ, F/dₘᵢₙ, NF/(uₛ+Σuᵢ))。|With server upload uₛ and slowest download dₘᵢₙ, the client-server time is at least max(NF/uₛ, F/dₘᵢₙ). P2P needs at least max(F/uₛ, F/dₘᵢₙ, NF/(uₛ+Σuᵢ)).
BitTorrent 通过 tracker 发现邻居，优先索取邻居中最稀缺的块。优先回馈上传快的伙伴，同时周期性试探新伙伴，给后来者加入交换的机会。|BitTorrent uses a tracker to find neighbors and requests rarest chunks first. Tit-for-tat favors fast contributors, while optimistic unchoking periodically tries new peers.`)
topic('cdn',5,'2:66-76','','http dns edge',`
DASH 流媒体与 CDN|DASH streaming & CDNs
视频需要连续播放，但可用带宽不断变化。客户端缓冲吸收短时间抖动，CDN 把副本部署到多个位置。|Video needs continuous playout on paths with changing bandwidth. Buffering absorbs jitter and CDNs place replicas across locations.
DASH 把视频切成片段，各片段有不同码率。清单给出 URL，客户端按估计吞吐量和缓冲余量决定下一段的质量、请求时间和来源。|DASH splits video into chunks at several rates. A manifest lists URLs. Clients use throughput and buffered time to choose quality, timing and source for the next chunk.
CDN 可以深入接入网部署大量小集群，也可以在交换点部署较大的集群。DNS 可引导用户到合适节点。距离近的节点也可能因负载高而变慢。|A CDN may enter access networks with small clusters or use large clusters near exchanges. DNS can steer users. A nearby overloaded server can still be slow.`)
topic('edge',5,'8:73-86','','cdn mobile throughput',`
MEC · 多接入边缘计算|MEC · Multi-access edge computing
边缘计算把计算、存储与感知资源放在接近用户或数据源的位置，缩短实时决策的往返路径。|Edge computing places processing, storage and sensing near users or data sources to shorten the loop for real-time decisions.
卸载前比较本地计算耗时与上传、排队、远端处理和回传之和。还要考虑电池、无线资源、服务器放置、负载和数据隐私。|Compare local compute time with upload, queueing, remote processing and return time. Consider battery, spectrum, placement, load and data privacy.
车路协同可在路边节点识别危险，仅把摘要送云端。车辆移动后，网络切换维持通信，计算迁移还需转移任务状态。|A roadside server can detect hazards and send only summaries to the cloud. Handovers sustain connectivity, while compute migration must also move task state.`)

topic('mux',4,'3:4-24','25-31','sockets udp tcp',`
多路复用与分用|Multiplexing & demultiplexing
传输层提供进程间的逻辑通信。发送端合并多个套接字的数据流，接收端根据首部选出对应套接字。|Transport provides logical process-to-process communication. A sender multiplexes sockets and a receiver uses headers to select the right socket.
典型无连接 UDP 按本地地址和目的端口分用。已建立的 TCP 连接由源 IP、源端口、目的 IP、目的端口四元组区分。|Typical unconnected UDP delivery uses the local address and destination port. An established TCP socket is identified by source IP, source port, destination IP and destination port.
两个浏览器同时访问同一个服务器的 443 端口，源地址或源端口不同，因此服务器可以用两个连接分别回复。|Two browsers can use the same server port 443. Different source addresses or ports let the server reply on separate connections.`)
topic('udp',4,'3:26-34','27-29','tcp dns crc',`
UDP 与互联网校验和|UDP & the Internet checksum
UDP 无需握手，保留报文边界。8 字节首部包含源端口、目的端口、长度和校验和。它不保证按序到达或自动重传。|UDP preserves message boundaries without a handshake. Its 8-byte header holds source and destination ports, length and checksum. It provides neither ordering nor automatic retries.
把伪首部、UDP 首部和数据按 16 位做反码加法，最高位进位回卷，最后按位取反。接收方连同校验和相加，正确时应全为 1。|Sum 16-bit words of the pseudo-header, UDP header and data using end-around carry, then complement. Including the checksum at the receiver should give all ones.
简化为两个字，0xFFFF 加 0x0001 回卷得 0x0001，取反得 0xFFFE。校验和只检出部分差错，无法验证发送者身份。|For two words, 0xFFFF plus 0x0001 wraps to 0x0001. Complementing gives 0xFFFE. A checksum detects some errors but cannot authenticate a sender.`)
topic('stop',4,'3:36-49','32-34','gbn sr delay',`
可靠传输与停等协议|Reliable delivery & stop-and-wait
停等协议每次只发送一个未确认分组。序号、校验、确认和定时器一起处理比特错误、丢失与重复。|Stop-and-wait permits one outstanding packet. Sequence numbers, checks, acknowledgments and timers handle bit errors, losses and duplicates.
收到正确分组就交付并确认。若 ACK 丢失，发送端超时重发，接收端识别重复序号，只重发 ACK。交替使用 0 和 1 即可区分相邻分组。|A correct packet is delivered and acknowledged. If its ACK is lost, a timeout triggers retransmission. The receiver recognizes the duplicate and repeats the ACK without delivering again. Alternating 0 and 1 suffices.
忽略 ACK 发送时间，利用率 U = (L/R)/(RTT + L/R)。发送 1 ms、往返 99 ms 时仅为 1%。流水线允许多个分组同时在途。|Ignoring ACK transmission, utilization U = (L/R)/(RTT + L/R). With 1 ms transmission and 99 ms RTT it is just 1%. Pipelining permits many packets in flight.`)
topic('gbn',4,'3:50-53','35-38','sr stop tcp',`
GBN · 回退 N 步|GBN · Go-Back-N
发送窗口允许最多 N 个未确认分组。接收端只接受按序分组，使用累计确认，通常无需缓存乱序数据。|The sender window permits N unacknowledged packets. The receiver accepts only in-order packets, using cumulative ACKs without buffering later packets.
发送端为最早未确认分组计时。收到 ACK k 表示截至 k 均已收到，窗口基序号推进到 k+1。超时时重传全部已发送但未确认的分组。|A timer tracks the oldest outstanding packet. ACK k covers packets through k and moves the base to k+1. On timeout the sender resends all outstanding packets.
发送 0 至 4，分组 2 丢失。接收方丢弃 3、4 并重复 ACK 1。超时后重传 2、3、4。这里的 ACK 编号与 TCP 的下一期待字节不同。|Send 0 through 4 and lose 2. The receiver discards 3 and 4 and repeats ACK 1. Timeout resends 2, 3 and 4. TCP instead acknowledges the next expected byte.`)
topic('sr',4,'3:54-57','39-42','gbn stop',`
SR · 选择重传|SR · Selective Repeat
SR 为每个分组单独确认，并缓存接收窗口内的乱序分组，减少链路上的冗余重传。|SR acknowledges packets independently and buffers out-of-order packets in its receive window to reduce redundant transmissions.
每个在途分组有逻辑定时器。只有超时的分组需要重传。窗口底端缺口补齐后，接收端一次交付连续分组，发送端也只滑过连续已确认部分。|Each pending packet has a logical timer. Only timed-out packets are resent. When the base gap closes, contiguous data is delivered. The sender slides over contiguous acknowledgments.
分组 2 丢失而 3、4 到达，接收端缓存并确认 3、4。只需重发 2。代价是缓存和定时器，等宽收发窗口不能超过序号空间的一半。|If 2 is lost but 3 and 4 arrive, buffer and acknowledge them. Only 2 needs resending. This costs memory and timers. Equal windows must fit twice in the sequence space.`)
topic('tcp',4,'3:59-62','43-44','handshake rto flow',`
TCP · 字节流与确认号|TCP · Byte streams & ACKs
TCP 为两个端点提供可靠、按序、全双工的字节流。应用的写入边界不会保留，MSS 限制每段的数据长度。|TCP provides a reliable, ordered, full-duplex byte stream. It does not preserve write boundaries. MSS limits the data carried per segment.
Seq 是该段首个数据字节的编号。ACK 是反方向下一期待的字节编号，累计确认之前的所有连续字节。两个方向的序号空间彼此独立。|Seq numbers the first data byte in a segment. ACK is the next byte expected in the other direction and covers all earlier contiguous bytes. Directions have separate sequence spaces.
先收到 Seq=100、长度 20 的数据，再收到 Seq=140、长度 10 的数据，ACK 仍为 120。若已缓存后段，补齐 120–139 后 ACK 跳到 150。|Receiving 20 bytes at Seq=100 then 10 at Seq=140 leaves ACK at 120. If the later bytes were buffered, filling 120–139 advances ACK to 150.`)
topic('rto',4,'3:63-70','45-48','tcp aimd stop',`
RTT 估计与快速重传|RTT estimation & fast retransmit
超时太短会产生无谓重传，太长会推迟恢复。TCP 同时估计往返时间的均值和波动。|Short timeouts cause needless retries, while long ones delay recovery. TCP estimates both round-trip time and variation.
按讲义，估计值 E ← 0.875E + 0.125S，偏差 D ← 0.75D + 0.25 × abs(S − E)，超时间隔约为 E + 4D。S 取未重传段的样本，以免 ACK 来源不明。|The lecture uses E ← 0.875E + 0.125S and deviation D ← 0.75D + 0.25 × abs(S − E). Timeout is about E + 4D. Sample S from unretransmitted segments to avoid ACK ambiguity.
若 E=100 ms、D=8 ms，估计超时为 132 ms。收到 3 个重复 ACK 通常说明后续数据仍能到达，可提前重传缺失段。|E=100 ms and D=8 ms give 132 ms. Three duplicate ACKs suggest later data is getting through, allowing early retransmission of the missing segment.`)
topic('flow',4,'3:72-77','49-50','aimd tcp',`
TCP 流量控制|TCP flow control
接收端用通告窗口 rwnd 表示缓冲区还能接纳多少字节，避免应用读取太慢导致溢出。|The receiver advertises free buffer space as rwnd so a slow application does not overrun its buffer.
rwnd = RcvBuffer − (LastByteRcvd − LastByteRead)。发送方通常把未确认字节数限制在 min(rwnd, cwnd) 内。|rwnd = RcvBuffer − (LastByteRcvd − LastByteRead). Senders normally bound outstanding bytes by min(rwnd, cwnd).
rwnd 为 8 KB、拥塞窗口 cwnd 为 12 KB 时，最多允许 8 KB 在途。若已有 5 KB 未确认，最多再发 3 KB。前者保护接收方，后者保护网络。|With rwnd 8 KB and cwnd 12 KB, at most 8 KB can be in flight. With 5 KB outstanding, 3 KB more can be sent. The former protects the receiver, the latter the network.`)
topic('handshake',4,'3:78-84','51','tcp http auth',`
TCP 三次握手与关闭|TCP handshake & teardown
建立连接时，双方要同步初始序号，并确认彼此都能发送和接收。第三次报文能确认服务器的新序号，降低旧请求造成误连接的风险。|Connection setup synchronizes initial sequence numbers and checks two-way reachability. The third message confirms the server’s fresh sequence number, avoiding stale opens.
客户端发 SYN(x)，服务端回 SYN(y) + ACK(x+1)，客户端回 Seq=x+1、ACK=y+1。SYN 和 FIN 各消耗一个序号，纯 ACK 不消耗。|The client sends SYN(x), the server returns SYN(y) + ACK(x+1), then the client sends Seq=x+1, ACK=y+1. SYN and FIN each consume one sequence number. A pure ACK consumes none.
双方分别以 FIN 关闭发送方向并确认对方的 FIN，因此可以半关闭。TCP 建连不验证服务器身份，HTTPS 还需要 TLS 认证。|Each side sends FIN for its own stream and acknowledges the peer’s FIN, permitting half-close. TCP setup does not verify server identity. HTTPS also needs TLS authentication.`)
topic('aimd',4,'3:86-99','52-57','flow rto mobile',`
拥塞控制 · 慢启动与 AIMD|Congestion control · Slow start & AIMD
当源端合计速率超过瓶颈能力，队列变长甚至丢包。发送端用 cwnd 限制在途量，可用 cwnd/RTT 估算窗口受限的吞吐量。|When aggregate load exceeds a bottleneck, queues grow and packets may drop. Senders limit in-flight data with cwnd. Window-limited throughput is roughly cwnd/RTT.
课堂模型从 1 MSS 慢启动，每 RTT 约翻倍。达到 ssthresh 后进入拥塞避免，每 RTT 约加 1 MSS。丢包时阈值约减至原窗口的一半，超时后从 1 MSS 重启。|In the class model, start at 1 MSS and roughly double each RTT. At ssthresh, add about 1 MSS per RTT. Loss sets the threshold near half the old window. A timeout restarts at 1 MSS.
窗口为 16 MSS 时遇到 3 个重复 ACK，Reno 快速恢复后约为 8 MSS，Tahoe 回到 1。并行连接可能多占带宽。ECN 允许路由器在丢包前显式标记拥塞。|After three duplicate ACKs at 16 MSS, Reno settles near 8 after recovery while Tahoe returns to 1. Parallel connections can take a larger share. ECN lets routers signal congestion before dropping packets.`)

topic('core',3,'1:17-34','4-5','planes channels throughput',`
网络核心与交换方式|Network core & switching
互联网由相互连接的网络组成。接入 ISP 经区域、骨干、对等连接或交换点 IXP 与其他网络互通，内容提供商也可直接接入。|Access ISPs reach other networks through regional and backbone providers, peering or exchange points (IXPs). Content networks can also connect directly.
电路交换预留时隙或频带，速率稳定但空闲时浪费资源。分组交换按需共享容量，存储转发要求先收完整包，繁忙时排队或丢包。|Circuit switching reserves time or spectrum, guaranteeing capacity at the cost of idle resources. Packets share capacity on demand. Store-and-forward receives a full packet first, risking queues and loss.
若每个用户活跃时要 100 kb/s，1 Mb/s 链路可固定分配给 10 人。分组交换可服务更多间歇活跃的用户，但同时超过 10 人就会积压。|At 100 kb/s per active user, a 1 Mb/s circuit link fits 10 users. Packet switching can support more intermittent users, but more than 10 active at once build a queue.`)
topic('planes',3,'4:3-13','58-59','lpm sdn ls',`
转发与路由 · 两个平面|Forwarding & routing · Two planes
网络层提供主机之间的逻辑通信。IP 尽力而为，不承诺交付、带宽、时延或顺序。|The network layer provides logical host-to-host communication. Best-effort IP promises no delivery, bandwidth, delay or ordering guarantees.
数据平面在输入端口查转发表，经交换结构把包送到输出端口。控制平面计算跨网络路径，更新各设备的表项。|The data plane looks up an entry at an input port and moves a packet through the fabric to an output. The control plane computes network paths and updates those entries.
断链后，路由协议重新选路并更新表项。之后每个到达的数据报只需查新表，无需再运行一次最短路径算法。|After a link fails, routing protocols update paths and tables. Each new packet uses the table without rerunning a shortest-path algorithm.`)
topic('lpm',3,'4:14-18','60-61','cidr planes bgp',`
最长前缀匹配 LPM|Longest prefix matching
当一个目的地址同时属于多条转发表项时，选择匹配位数最多的一项。|When a destination fits several entries, select the matching entry with the most prefix bits.
从最高位开始比较目的地址和各前缀的有效位。选最长匹配后读取出口。没有更具体匹配时可用默认路由 /0。|Compare the most significant address bits with each prefix. Read the interface of the longest match. A default /0 covers otherwise unmatched destinations.
10.1.2.7 同时匹配 10.0.0.0/8 和 10.1.2.0/24，选 /24。路由协议先决定各前缀的可用路径，LPM 再为每个分组选前缀。|10.1.2.7 matches 10.0.0.0/8 and 10.1.2.0/24. Choose /24. Routing picks paths per prefix before LPM selects a prefix per packet.`)
topic('queues',3,'4:19-26','62-64','delay aimd planes',`
路由器队列与分组调度|Router queues & scheduling
交换结构跟不上输入时入口排队。多个入口争用同一出口时出口排队，缓存满时可能丢包。|A slow switching fabric builds input queues. Contention for one output builds an output queue. Full buffers may drop packets.
入口队首阻塞 HOL 会让去往空闲出口的包也等待。出口 FIFO 按到达顺序，优先级调度先服务高级别，RR 轮流访问非空队列，WFQ 按权重分带宽。|Head-of-line blocking can delay even packets bound for free outputs. FIFO serves arrival order, priority favors higher classes, round robin visits active queues and WFQ shares bandwidth by weight.
两条持续积压的队列权重为 3 和 1，理想 WFQ 在 12 Mb/s 出口各给约 9 和 3 Mb/s。严格优先级可能让低优先级长期得不到服务。|Two backlogged queues with weights 3 and 1 receive about 9 and 3 Mb/s on a 12 Mb/s WFQ link. Strict priority can starve the lower class.`)
topic('cidr',3,'4:28-36','65-68','lpm dhcp arp',`
IPv4、子网与 CIDR|IPv4, subnets & CIDR
IPv4 用 32 位地址标识接口。数据报首部包括总长度、分片信息、TTL、上层协议、首部校验和以及源和目的地址。|IPv4 identifies interfaces with 32 bits. Headers carry total length, fragmentation fields, TTL, upper-layer protocol, header checksum and endpoint addresses.
斜杠后的 n 指网络前缀长度。地址与掩码按位与得到网络地址。一个 /n 地址块有 2^(32−n) 个地址。路由器逐跳递减 TTL，防止环路中的包永久存在。|The /n suffix counts prefix bits. Bitwise AND with the mask gives the network. A block holds 2^(32−n) addresses. Routers decrement TTL to bound packet lifetime in loops.
192.168.1.70/26 的掩码为 255.255.255.192，地址块从 .64 到 .127。常规广播子网可用主机地址为 .65 至 .126，跨子网访问要经过路由器。|192.168.1.70/26 has mask 255.255.255.192 and spans .64 to .127. A typical broadcast subnet uses .65 to .126 for hosts. Other subnets require a router.`)
topic('dhcp',3,'4:37-47','69-72','dns cidr arp',`
DHCP 与地址分配|DHCP & address allocation
DHCP 是帮助配置网络层的应用协议。它为新主机租用 IP 地址，还可给出掩码、默认网关和 DNS 服务器。|DHCP is an application protocol for configuring the network layer. It leases IP addresses and supplies a mask, default gateway and DNS servers.
典型 DORA 流程为 Discover 发现、Offer 提供、Request 请求、ACK 确认。初始请求可从 0.0.0.0 广播，使用 UDP 客户端端口 68 和服务端端口 67。|DORA stands for Discover, Offer, Request and ACK. Discovery can be broadcast from 0.0.0.0 using UDP client port 68 and server port 67.
DHCP 解决主机配置。上级 ISP 可分配一整块连续前缀，多个子网可聚合通告。多宿网络也可单独通告更具体的前缀。|DHCP configures hosts. An ISP can assign a contiguous block and advertise an aggregate for many subnets. A multihomed site may advertise a more specific prefix.`)
topic('nat',3,'4:49-53','73-76','mux cidr',`
NAT · 网络地址转换|NAT · Network address translation
家庭网关常用端口转换，让多台私网主机共享一个公网 IPv4 地址。|Home gateways often translate ports so multiple private hosts can share one public IPv4 address.
出站时改写源地址和端口，保存协议及内外映射并更新相关校验和。返回包按表逆向改写目的地址和端口。|For outbound traffic, rewrite the source address and port, record the protocol and mapping, and update checksums. For replies reverse the mapping on destination fields.
10.0.0.1:3345 可映射为 203.0.113.2:5001。没有映射时外部主动建连较困难。NAT 改变端到端寻址，也不能替代防火墙策略。|10.0.0.1:3345 may map to 203.0.113.2:5001. Unsolicited inbound connections are harder without mappings. NAT changes end-to-end addressing and cannot replace a firewall policy.`)
topic('sdn',3,'4:54-66','','controller planes switches',`
SDN 与 OpenFlow 流表|SDN & OpenFlow tables
通用转发将传统的目的 IP 查表扩展为匹配多个字段并执行动作，便于统一表达转发、过滤和改写。|Generalized forwarding extends destination lookup into matches on multiple fields followed by actions for forwarding, filtering and rewriting.
流表项包含匹配条件、优先级、计数器和指令。可匹配入口、MAC、IP、TCP 或 UDP 端口，再转发、丢弃、修改字段或交给控制器。|Flow entries include match fields, priority, counters and instructions. Match ingress port, MAC, IP or transport ports to forward, drop, rewrite or send to a controller.
传统路由器主要按目的前缀转发。SDN 可以把同一目的地的不同流引向不同链路，做流量工程。|Conventional routers mainly use destination prefixes. SDN can direct different flows to the same destination over different links for traffic engineering.`)
topic('ls',3,'5:7-17','78-80','dv ospf planes',`
链路状态与 Dijkstra 算法|Link state & Dijkstra’s algorithm
把路由器看作节点，链路看作非负权边。每台路由器掌握拓扑，计算以自己为根的最短路径树。|Model routers as nodes with nonnegative link costs. Each router knows the topology and computes a shortest-path tree from itself.
令源点距离为 0，其他为无穷。反复选暂定距离最小的未确定点 w，确定它，再松弛邻点 D(v) ← min(D(v), D(w)+c(w,v))，更新前驱。朴素实现为 O(V²)。|Set source distance to zero and others to infinity. Finalize the nearest unsettled w, then relax neighbors with D(v) ← min(D(v), D(w)+c(w,v)) and update predecessors. A simple implementation costs O(V²).
A–B 为 2、A–C 为 6、B–C 为 1。先确定 B，经 B 把 C 更新到 3。A 去 C 的下一跳是 B。若代价随实时负载同步变化，路径可能振荡。|With AB=2, AC=6 and BC=1, settle B first and improve C to 3 via B. The next hop from A to C is B. Synchronized load-sensitive costs can cause oscillation.`)
topic('dv',3,'5:19-39','81-82','ls ospf',`
距离向量与 Bellman–Ford|Distance vector & Bellman–Ford
路由器只需知道直连代价和邻居通告的距离向量，通过分布式迭代逐步得到到各目的地的距离。|Routers use local link costs and neighbor distance vectors to learn destination costs by distributed iteration.
Dₓ(y) = minᵥ {c(x,v) + Dᵥ(y)}。v 遍历直连邻居。直连代价或邻居通告变化时重算，若最佳距离改变就通知邻居。|Dₓ(y) = minᵥ {c(x,v) + Dᵥ(y)} over direct neighbors v. Recompute on a link cost or neighbor update and notify neighbors when the best distances change.
经 A 代价 2+5，经 B 代价 4+1，选 B。相比 LS，DV 无需全图，但坏消息可能慢慢传播，形成路由环与无穷计数。|Via A the cost is 2+5 and via B it is 4+1, so choose B. Unlike LS, DV needs no full map but bad news can travel slowly, creating loops and count-to-infinity.`)
topic('ospf',3,'5:41-48','83-84','dv ls bgp',`
自治系统、RIP 与 OSPF|Autonomous systems, RIP & OSPF
自治系统 AS 把同一管理域中的路由器组织起来。域内协议决定如何抵达内部子网与出口，域间协议通告外部可达性。|An autonomous system groups routers under one administration. Intra-AS routing reaches internal prefixes and exits. Inter-AS routing advertises external reachability.
RIP 使用距离向量，每跳代价为 1，最多可达 15 跳，通常每 30 秒交换更新。OSPF 泛洪链路状态，在区域内运行 Dijkstra，可按配置代价选路。|RIP uses distance vectors, counts up to 15 reachable hops and normally updates every 30 seconds. OSPF floods link state and runs Dijkstra per area using configured costs.
两跳慢链路和三跳快链路之间，RIP 偏向两跳。OSPF 可让三跳路径总代价更低。分层 OSPF 通过骨干区域连接其他区域。|RIP favors two slow hops over three fast hops. OSPF can give the three-hop path a lower cost. Hierarchical OSPF links areas through a backbone.`)
topic('bgp',3,'5:50-63','85-87','ospf lpm tcp',`
BGP · 域间路由与策略|BGP · Interdomain routing & policy
BGP 是基于策略的路径向量协议。eBGP 在自治系统之间交换前缀，iBGP 在域内传播这些可达信息。|BGP is a policy-based path vector protocol. eBGP exchanges prefixes across autonomous systems. iBGP distributes that reachability within one AS.
在 TCP 会话上用 OPEN 建立关系，UPDATE 通告或撤销路由，KEEPALIVE 保活，NOTIFICATION 报错。AS-PATH 记录途经 AS 并帮助排环，NEXT-HOP 指向下一跳。|Over TCP, OPEN starts peering, UPDATE advertises or withdraws routes, KEEPALIVE maintains liveness and NOTIFICATION signals errors. AS-PATH helps detect loops. NEXT-HOP identifies a next hop.
按讲义简化顺序，先看本地偏好，再看 AS 路径长度，其余相当时按域内代价选最近出口，即热土豆路由。运营商也可通过限制通告避免承担中转。|In the lecture model, compare local preference, then AS path length, then internal cost to the closest exit (hot potato). Operators may restrict exports to avoid transit.`)
topic('controller',3,'5:65-84','','sdn ls',`
SDN 控制器与流量工程|SDN controllers & traffic engineering
逻辑集中的控制器维护全局网络状态，物理上可由多台服务器共同实现。|A logically centralized controller maintains network-wide state and can be physically distributed.
北向接口服务路由和策略应用，南向接口通过 OpenFlow 等协议与设备交互。控制器还要负责拓扑发现、状态同步、统计和故障恢复。|Northbound APIs serve routing and policy apps. Southbound protocols such as OpenFlow reach devices. Controllers also manage topology, synchronization, statistics and recovery.
链路故障产生端口状态事件，控制器更新拓扑，应用重新计算路径，再下发流表修改。ONOS 和 OpenDaylight 是讲义中的实例。|A failed link triggers a port event. The controller updates topology, a routing app recalculates paths and flow modifications reach switches. ONOS and OpenDaylight are examples.`)
topic('mobile',3,'8:60-71','','cell wifi aimd',`
移动性管理与 Mobile IP|Mobility management & Mobile IP
移动用户需要在位置变化时保持可达性。蜂窝注册更新位置，寻呼则在有呼入时定位终端。|Mobile devices must remain reachable across locations. Cellular registration updates location, while paging finds a device for an incoming call.
传统 2G 通过 HLR 和 VLR 管理位置。Mobile IP 把永久地址与转交地址绑定，归属代理 HA 用隧道把包交给访问网络的外地代理 FA。|Classic 2G tracks location with HLR and VLR. Mobile IP binds a permanent address to a care-of address. A home agent tunnels packets to a foreign agent in the visited network.
间接路由隐藏移动性，却可能形成三角路径。直接路由需要通信方了解当前位置。切换丢包也可能被 TCP 当作拥塞。|Indirect routing hides movement but can create triangular routes. Direct routing needs current location information. Handover loss can look like congestion to TCP.`)

topic('frame',2,'7:3-8','88','ethernet crc media',`
成帧与单跳交付|Framing & one-hop delivery
链路层负责把数据报送过相邻节点之间的一条链路。不同链路可提供介质访问、检错、纠错、流控和局部可靠传输。|The link layer delivers a datagram across one hop. Links may provide medium access, error detection, correction, flow control and local reliability.
发送网卡添加帧头和尾部，交给收发器编码。接收网卡检查差错、取出数据报交给网络层。网卡硬件、固件和驱动程序共同工作。|A sending adapter adds frame headers and trailers for the transceiver. The receiving adapter checks for errors and passes the datagram up. Hardware, firmware and drivers cooperate.
手机先用 Wi-Fi 发送，路由器再用以太网转发。同一 IP 数据报经过两次不同的链路封装。|A phone sends over Wi-Fi. A router forwards over Ethernet. The same IP datagram gets two different link encapsulations.`)
topic('mac',2,'7:10-17','','aloha channels csma',`
多路访问与信道划分|Multiple access & channel partitioning
广播链路上多个节点竞争同一介质。理想协议让唯一活跃者使用全部速率 R，M 个活跃者各得约 R/M。|Nodes contend for a broadcast medium. An ideal protocol gives a single active node all of R and M active nodes about R/M each.
TDMA 为每个站分配循环时隙，FDMA 分配固定频带，CDMA 用不同码区分发送者。另两类协议是随机接入和轮流接入。|TDMA assigns recurring slots, FDMA fixed bands and CDMA distinct codes. Other families include random access and taking turns.
固定划分在高负载下可预期，但空闲站份额可能浪费。突发流量常适合随机接入，代价是碰撞和退避。|Fixed allocations are predictable at high load but idle shares can be wasted. Random access suits bursts at the cost of collisions and backoff.`)
topic('aloha',2,'7:18-25','89-95','csma mac',`
纯 ALOHA 与时隙 ALOHA|Pure & slotted ALOHA
ALOHA 允许节点随机发送，碰撞后随机重试。时隙版本要求等长帧在同步的时隙边界开始。|ALOHA permits independent transmissions and randomized retries after collisions. Slotted ALOHA starts equal frames on synchronized slot boundaries.
N 个饱和节点独立以概率 p 发送，时隙中恰好一个成功的概率为 Np(1−p)^(N−1)。在 p=1/N 达到最大值，N 很大时趋近 1/e ≈ 36.8%。|For N backlogged nodes transmitting independently with probability p, exactly one succeeds with probability Np(1−p)^(N−1). The maximum at p=1/N approaches 1/e ≈ 36.8%.
纯 ALOHA 的帧可随时开始，前后各一个帧时长内的发送都可能碰撞。讲义模型为 Np(1−p)^(2N−2)，极限峰值约 18.4%。|Pure ALOHA can start anytime, doubling the vulnerable interval to two frame times. The lecture model gives Np(1−p)^(2N−2), peaking near 18.4% in the limit.`)
topic('csma',2,'7:26-40','96-97','aloha wifi ethernet',`
CSMA、碰撞检测与轮流接入|CSMA, collision detection & taking turns
载波监听要求先听后发。传播时延会让两个远端节点同时判断信道空闲，因此仍可能碰撞。|Carrier sense means listening before sending. Propagation delay lets distant nodes both hear an idle channel and collide.
非坚持方式遇忙随机等待，1-坚持持续听到空闲就发，p-坚持在空闲时隙以概率 p 发送。共享以太网 CSMA/CD 检测碰撞后停止、发送干扰信号并二进制指数退避。|Nonpersistent nodes wait randomly when busy. 1-persistent nodes transmit when idle. p-persistent nodes send with probability p per idle slot. Shared Ethernet CSMA/CD stops on collision, jams and uses binary exponential backoff.
课堂近似效率为 1/(1+5t传播/t发送)。Wi-Fi 主要避免碰撞。轮询由中心授权，令牌传递分散控制，两者都有等待和控制开销。|Class approximation for efficiency is 1/(1+5tprop/ttrans). Wi-Fi focuses on avoidance. Polling uses a central grant and token passing distributes control. Both incur waiting and control overhead.`)
topic('crc',2,'7:42-53','98-104','udp frame hash',`
奇偶校验与 CRC|Parity & cyclic redundancy check
检错码加入冗余位。单个奇偶校验位可发现奇数位翻转，二维奇偶校验还可定位单比特错误。|Error detection adds redundancy. Single parity detects odd numbers of flips. Two-dimensional parity can also locate a single error.
CRC 选 r+1 位生成串 G。数据 D 后补 r 个零，用异或作模 2 长除得到 r 位余数 R。把 R 接到 D 后，接收方再除以 G，余数非零则判错。|CRC selects an r+1 bit generator G. Append r zeros to D, then use XOR long division to find an r-bit remainder R. Send D followed by R. A nonzero remainder at reception indicates error.
讲义例子中 D=101110、G=1001，101110000 除以 G 余 011，发送 101110011。余数为零仍可能漏检，CRC 也不提供身份认证。|With D=101110 and G=1001, dividing 101110000 gives 011. Send 101110011. A zero remainder cannot exclude every error, and CRC provides no authentication.`)
topic('arp',2,'7:55-67','106-111','cidr switches dhcp',`
MAC 地址与 ARP|MAC addressing & ARP
MAC 地址通常为 48 位，用于本地链路交付。ARP 为 IPv4 下一跳查找对应的 MAC，缓存表项会老化。|A MAC address is typically 48 bits and supports local delivery. ARP resolves a next-hop IPv4 address to a MAC. Cache entries age out.
缓存未命中时广播询问目标 IP 所有者，目标通常单播应答。发送者缓存映射，随后把 IP 数据报封装给该 MAC。|On a miss, broadcast a query for the IP owner. The owner usually unicasts a reply. The sender caches it and frames the datagram for that MAC.
访问异地服务器，首帧目的 MAC 是本地默认网关，目的 IP 仍是服务器。没有 NAT 时路由器换帧头、减 TTL，端点地址不变。|For a remote server the first destination MAC is the gateway, while the destination IP is the server. Without NAT, routers reframe and reduce TTL but preserve endpoint addresses.`)
topic('ethernet',2,'7:69-75','','switches csma media',`
以太网与 IEEE 802.3|Ethernet & IEEE 802.3
以太网是常见有线局域网技术。不同速率和物理介质共享基本帧结构，提供无连接的尽力交付。|Ethernet is a wired LAN family. Different media and speeds share basic framing and connectionless best-effort delivery.
前导码帮助同步。帧含目的与源 MAC、类型或长度、载荷和 FCS。EtherType 可指示 IPv4 或 ARP，接收端用 CRC 检验后决定是否接收。|A preamble enables synchronization. The frame has destination and source MACs, type or length, payload and FCS. EtherType may indicate IPv4 or ARP. CRC checks the frame.
早期总线共享碰撞域，需要 CSMA/CD。现代交换式全双工链路可同时收发，通常不再发生这种介质碰撞。|Early buses shared a collision domain and used CSMA/CD. Modern switched full-duplex links can send and receive simultaneously without those collisions.`)
topic('switches',2,'7:76-85','112-116','arp planes datacenter',`
交换机自学习与转发|Switch learning & forwarding
以太网交换机通过观察帧建立 MAC 到端口的映射，无需主机显式注册。|Ethernet switches learn MAC-to-port mappings from frames without explicit host registration.
先用源 MAC 和入端口更新表项及时间，再查目的 MAC。若出口就是入口则过滤，已知其他出口则定向转发，未知则向同一广播域内除入口外的端口泛洪。|Learn the source MAC, ingress and time, then look up the destination. Filter on the same port, forward on a known different port or flood other ports in the broadcast domain if unknown.
空表时 A 向 B 发帧，先学 A 再泛洪。B 回复时学 B 并单播给 A。路由器则按 IP 前缀和路由计算结果选择出口。|From an empty table, A to B teaches A then floods. A reply teaches B and unicasts to A. Routers instead use IP prefixes and computed routes.`)
topic('datacenter',2,'7:87-92','','switches sdn aimd',`
数据中心网络|Data center networks
数据中心需要同时承载用户访问和大量服务器间流量，追求高吞吐、低时延和冗余。|Data centers carry client requests and server-to-server traffic with high throughput, low delay and redundancy.
机架顶部交换机汇聚主机，多级交换结构提供多条路径。负载均衡器对外提供服务入口，对内分配请求。|Top-of-rack switches aggregate hosts and multistage fabrics supply multiple paths. A load balancer fronts services and distributes requests internally.
增加多路径可缓解链路瓶颈。RoCE 关注低开销数据传送，拥塞反馈与 SDN 流量工程则分别调节发送速率和路径。|Path diversity eases bottlenecks. RoCE targets low-overhead transfers, while congestion feedback adjusts rates and SDN traffic engineering steers paths.`)
topic('journey',2,'7:94-101','','dhcp arp dns handshake http',`
一次网页请求的完整路径|A day in the life of a web request
一台刚联网的笔记本首次打开网页，要先解决配置、下一跳和名称解析，才有条件发送 Web 请求。|A newly connected laptop needs configuration, next-hop resolution and name resolution before its first web request.
假设没有缓存，DNS 在网外。DHCP 获取地址、网关及 DNS 配置，ARP 查询网关 MAC，DNS 查询网站 IP。每个消息都要逐跳封帧。|Assume empty caches and off-subnet DNS. DHCP provides address, gateway and resolver. ARP resolves the gateway MAC. DNS finds the site IP. Every message is framed hop by hop.
讲义的 HTTP/1.1 场景中，TCP 握手后发送 GET，服务器返回对象。若访问 HTTPS，应用数据之前还要完成安全协商。|In the lecture’s HTTP/1.1 case, TCP handshaking precedes GET and the response. HTTPS adds secure negotiation before application data.`)
topic('wifi',2,'8:23-42','','wlan csma snr',`
Wi-Fi · 802.11 与 CSMA/CA|Wi-Fi · 802.11 & CSMA/CA
基础设施模式下，站点通过接入点 AP 组成基本服务集 BSS。设备被动接收信标或主动发送探测请求，选择 AP 并关联。|In infrastructure mode, stations form a basic service set (BSS) around an access point. They listen for beacons or send probes, select an AP and associate.
DCF 在介质空闲 DIFS 后竞争，随机退避计数只在空闲时递减，遇忙冻结。计数归零发送，接收者在更短的 SIFS 后回 ACK。超时未确认则扩大竞争窗口后重试。|DCF contends after an idle DIFS. A random backoff counter decrements in idle slots and freezes on busy ones. At zero the station sends. The receiver ACKs after a shorter SIFS. Failure widens the contention window.
隐藏终端听不到彼此却可能同时干扰 AP。可选的 RTS/CTS 先预约信道，让听到控制帧的节点推迟发送。小帧使用它可能得不偿失。|Hidden terminals cannot hear each other but can collide at the AP. Optional RTS/CTS reservations defer stations hearing control frames. Overhead can outweigh savings for short frames.`)
topic('wlan',2,'8:43-50','','wifi snr mobile',`
无线帧、漫游与蓝牙|Wireless frames, roaming & Bluetooth
无线链路既要标出无线收发者，也要保留分布系统中的端点信息。802.11 帧可带多个地址。|A wireless hop must identify radio peers and endpoints in the distribution system. An 802.11 frame can carry several addresses.
从主机经 AP 到路由器时，接收者为 AP，发送者为主机，第三地址可标出路由器。子网内换 AP 可保留 IP。信标通知休眠站点是否有缓存数据。|From host to router via AP, the AP receives, the host transmits and the third address can identify the router. Within-subnet roaming can retain IP. Beacons announce buffered frames to sleeping stations.
讲义中的经典蓝牙微微网采用中心轮询、625 μs 时隙和 79 个跳频信道，适合短距离外设。Wi-Fi DCF 则依靠分布式竞争。|Classic Bluetooth in the lecture uses central polling, 625 μs slots and 79 hopping channels for nearby peripherals. Wi-Fi DCF uses distributed contention.`)

topic('media',1,'1:4-15','2-3','frame delay stack',`
物理介质与接入网|Physical media & access networks
网络边缘的主机通过接入网连接第一跳路由器，核心由互联交换设备组成。协议规定消息格式、次序和收到消息后的动作。|Edge hosts reach a first-hop router through an access network. Interconnected forwarding devices form the core. Protocols specify format, order and actions on messages.
物理层把比特表示成可传输的信号。铜线使用电信号，光纤使用光脉冲，无线链路使用电磁波。链路速率 R 衡量每秒能推出的比特数。|The physical layer represents bits as signals. Copper carries electrical signals, fiber light pulses and radio electromagnetic waves. Rate R counts bits transmitted per second.
同一帧可由不同介质承载。提高比特率会缩短把帧送上链路的时间，但信号在介质中传播的速度主要取决于介质。|Different media can carry the same frame. A higher bit rate shortens serialization time, while the medium largely determines propagation speed.`)
topic('channels',1,'1:21-25','','cdma mac core',`
FDM 与 TDM 复用|FDM & TDM multiplexing
多条通信可共享一条物理链路。频分复用 FDM 将带宽划成频段，时分复用 TDM 将时间切成重复的帧与时隙。|Several conversations can share a link. Frequency division multiplexing splits the spectrum into bands. Time division multiplexing organizes recurring time slots into frames.
FDM 用户在不同频带同时传输。TDM 用户轮流以链路线速发送，平均速率取决于分得的时隙比例。两者都可用于预留电路。|FDM users transmit concurrently on different bands. TDM users take turns at line rate. Average rate depends on slot share. Both can reserve circuits.
1.536 Mb/s 的链路均分为 24 个时隙，每用户平均 64 kb/s。传 640 kbit 需 10 s，若建连另需 0.5 s，总计 10.5 s。|A 1.536 Mb/s link split into 24 equal slots yields 64 kb/s each. Sending 640 kbit takes 10 s, or 10.5 s with 0.5 s of setup.`)
topic('delay',1,'1:36-43','6-8','throughput queues stop',`
四种时延与丢包|Four delays & packet loss
单节点时延由处理、排队、发送和传播组成。发送看长度和速率，传播看距离和信号速度。|Nodal delay comprises processing, queueing, transmission and propagation. Transmission depends on size and rate, propagation on distance and speed.
d = dproc + dqueue + L/R + distance/s。平均到达率为 a 包每秒时，流量强度为 La/R。随机到达下接近 1 时排队剧增，持续大于 1 会使有限缓存溢出。|d = dproc + dqueue + L/R + distance/s. With a packets per second, intensity is La/R. With random arrivals queueing rises near 1. Sustained overload fills finite buffers.
1500 字节在 10 Mb/s 上要 1.2 ms。1000 km 按 2×10⁸ m/s 传播要 5 ms。不计处理、排队，最后一位到达需 6.2 ms。|Sending 1500 bytes at 10 Mb/s takes 1.2 ms. Propagating 1000 km at 2×10⁸ m/s takes 5 ms. Ignoring processing and queues the last bit arrives at 6.2 ms.`)
topic('throughput',1,'1:44-47','4-5','delay core p2p',`
吞吐量与瓶颈链路|Throughput & bottlenecks
吞吐量是实际交付比特的速率，可按瞬时或整个传送过程平均计算。路径最窄的一段限制持续速率。|Throughput measures actual bit delivery over a short interval or a whole transfer. The tightest link limits sustained rate.
单流的理想上限为 min(R₁,…,Rₙ)。若 N 个连接公平分享核心链路 R，另有服务器和用户接入速率 Rₛ、R꜀，每流上限为 min(Rₛ,R꜀,R/N)。|The ideal single-flow bound is min(R₁,…,Rₙ). With N flows sharing a core link R equally, each is limited to min(Rₛ,R꜀,R/N) including server and client access links.
三条等速链路传 4 个等长分组，忽略其他时延。首包需 3L/R，后续每隔 L/R 到达。流水线共需 6L/R，而非 12L/R。|On three equal links carrying four equal packets, ignore other delays. The first needs 3L/R, then one arrives each L/R. Pipelining takes 6L/R in all rather than 12L/R.`)
topic('stack',1,'1:49-55','3','journey frame tcp',`
五层封装与 OSI 模型|Five-layer encapsulation & OSI
分层让每层以服务接口隐藏内部实现。对等层按同一协议理解消息，真正的数据则沿协议栈上下移动。|Layering hides implementation behind service interfaces. Peer layers interpret a shared protocol while actual data travels up and down stacks.
报文加传输层首部成为段，再加 IP 首部成为数据报，加链路首尾成为帧，最后编码为信号。路由器处理到网络层，普通二层交换机处理到链路层。|A message gains a transport header to form a segment, an IP header for a datagram and link fields for a frame. It is encoded as signals. Routers process up to IP and ordinary switches up to the link layer.
OSI 七层还单列会话层与表示层。互联网五层模型通常由应用实现会话管理、数据表示等功能。|OSI separately names session and presentation layers. In the five-layer Internet model, applications often implement session management and data representation.`)
topic('snr',1,'8:3-16','','wifi cdma aimd',`
无线传播、信噪比与误码率|Radio propagation, SNR & BER
无线不等于移动。固定设备也可使用无线接入。按有无基础设施、单跳或多跳可区分蜂窝、无线局域网和自组织网络等形态。|Wireless and mobile are distinct. A fixed host can use radio. Infrastructure and hop count distinguish cellular, wireless LAN and ad hoc configurations.
路径损耗降低接收功率，其他发射源带来干扰，反射产生多径。SNR 为信号功率与噪声功率之比，分贝值为 10 log₁₀(S/N)。同一调制下 SNR 增大通常使 BER 下降。|Path loss weakens reception, competing transmitters interfere and reflections create multipath. SNR is signal power over noise power, or 10 log₁₀(S/N) dB. For fixed modulation higher SNR usually lowers bit error rate.
信号功率为噪声的 100 倍时是 20 dB。远离 AP 后可降低调制阶数，牺牲峰值速率来减少错误与重传，实际吞吐量反而可能提高。|A power ratio of 100 means 20 dB. Farther from the AP, lower-order modulation can reduce errors and retries enough to improve delivered throughput despite a lower raw rate.`)
topic('cdma',1,'8:17-21','','channels snr mac',`
CDMA · 码分多址|CDMA · Code division multiple access
不同发送者可在相同时段和频带上使用不同扩频码。接收端以目标用户的码做相关运算，分离混合信号。|Senders share time and spectrum using distinct spreading codes. A receiver correlates the combined signal with a user’s code to recover that user.
把比特映射成 ±1，乘以长度 M 的码片序列再叠加。理想同步且码正交时，接收向量与本用户码的内积除以 M 就是原符号。|Map bits to ±1, multiply by length-M chip sequences and add. With synchronization and orthogonal codes, the dot product of the received vector and own code divided by M recovers the symbol.
A 码 (1,1)，B 码 (1,−1)，分别发 +1、−1，和为 (0,2)。对 A 相关得 2/2=1，对 B 得 −2/2=−1。|Codes A=(1,1) and B=(1,−1) carry +1 and −1. The sum is (0,2). Correlation gives 2/2=1 for A and −2/2=−1 for B.`)
topic('cell',1,'8:52-58','','mobile edge snr',`
蜂窝接入与 4G / 5G|Cellular access & 4G / 5G
蜂窝网络把覆盖区分成小区。终端通过无线接入网连接基站，核心网负责认证、位置管理和对外连接。|Cellular networks divide coverage into cells. Devices reach base stations over a radio access network. The core supports authentication, location management and connectivity.
蜂窝架构从早期以语音为主的系统发展到 LTE 的分组核心网和 5G 的灵活服务架构。基站调度无线资源，相隔足够远的小区可以复用频谱。|Cellular architecture evolved from voice-focused systems to the LTE packet core and flexible 5G services. Base stations schedule radio resources. Distant cells can reuse spectrum.
无线链路处理终端和基站之间的一跳。跨小区移动还需要切换和路径管理。边缘计算可把延迟敏感的服务放在接入网附近。|Radio handles one hop to the base station. Moving between cells requires handover and path management. Edge computing can place latency-sensitive services nearby.`)

// Security topics are cross-layer. The layer is the example used to enter the topic.
topic('security',5,'9:3-6','','auth aes signature',`
网络安全的四个目标|Four network security goals
机密性限制谁能读取数据，完整性保证改动可被发现，身份认证确认通信方，可用性关心合法用户能否及时获得服务。|Confidentiality limits who can read. Integrity detects modification. Authentication verifies peers. Availability keeps services usable for legitimate users.
按 Alice、Bob 与第三方的模型，先标出受保护的对象，再判断窃听、篡改、冒充、中断分别影响什么目标。不同目标需要不同机制。|In the Alice, Bob and third-party model, first identify the asset. Map observation, modification, impersonation and disruption to their affected goals. Each goal needs its own controls.
一封签名但未加密的邮件可验证来源和内容，却仍可被读到。即使加密和认证都正确，服务也可能因资源不足不可用。|A signed but unencrypted email can verify origin and content while remaining readable. Correct encryption and authentication still cannot guarantee availability.`)
topic('aes',5,'9:8-14','','rsa dh hash',`
对称加密 · DES 与 AES|Symmetric encryption · DES & AES
对称加密用共享秘密密钥保护明文，适合大批量数据。替换密码是理解密钥和映射关系的历史教学例子。|Symmetric encryption uses a shared secret key to protect plaintext efficiently at scale. Substitution ciphers are historical illustrations of keyed mappings.
DES 的有效密钥为 56 位，属于历史标准。AES 的分组长度固定为 128 位，密钥可选 128、192、256 位。分组长度和密钥长度是不同概念。|DES is a legacy standard with a 56-bit effective key. AES always has a 128-bit block and supports 128-, 192- or 256-bit keys. Key size and block size are separate properties.
通信双方可先通过认证密钥协商取得会话密钥，再由成熟协议用 AES-GCM 等认证加密保护消息。对称加密本身没有解决初始密钥如何共享。|Peers can agree on session keys through authenticated key exchange, then use authenticated encryption such as AES-GCM in an established protocol. Symmetric encryption alone does not distribute the initial secret.`)
topic('rsa',5,'9:15-27','','aes signature dh',`
公钥密码与 RSA|Public-key cryptography & RSA
公钥可以公开，私钥由所有者保管。加密场景使用接收者公钥保护数据，签名场景由签名者使用自己的私钥。|Public keys are shared while owners protect private keys. Encryption targets a recipient’s public key. Signing uses the signer’s own private key.
讲义用模运算解释 RSA 的配对变换。公钥包括模数 n 和公开指数 e，私钥含私有指数。实际系统通过标准库使用带编码的加密或签名方案。|The lecture illustrates paired RSA operations using modular arithmetic. A public key includes modulus n and public exponent e. A private key holds a private exponent. Real systems use encoded encryption or signature schemes in standard libraries.
混合系统把身份认证或密钥建立交给公钥机制，用对称密钥处理大量数据。RSA 签名与 RSA 加密的目的和编码规则不同。|Hybrid systems use public-key mechanisms for authentication or key establishment and symmetric keys for bulk traffic. RSA signatures and RSA encryption have different purposes and encodings.`)
topic('dh',4,'9:28','','auth aes signature',`
Diffie–Hellman 密钥协商|Diffie–Hellman key agreement
DH 让双方在没有预共享秘密的情况下得到相同的共享值。它负责协商密钥材料，不直接传送应用明文。|DH lets peers derive the same shared value without a pre-shared secret. It establishes key material rather than carrying application data.
在共同参数下，双方各自生成临时秘密并交换公开值。每方用自己的秘密和对方的公开值算出同一个结果，再由协议派生会话密钥。|With shared parameters, each party creates a private ephemeral value and sends a public share. Each combines its secret with the peer’s share to obtain the same result, from which a protocol derives session keys.
单独的 DH 无法说明对方是谁。认证协议可用证书和签名把交换过程绑定到已验证的身份。|DH alone does not identify the peer. An authenticated protocol can bind the exchange to a verified identity using certificates and signatures.`)
topic('auth',4,'9:30-40','','signature dh handshake',`
身份认证与新鲜性|Authentication & freshness
认证需要确认当前通信者持有相应凭据。仅有名字、IP 地址或固定的加密口令都不能证明一条消息是本次会话产生的。|Authentication requires evidence that the current peer holds the credential. Names, IP addresses or static encrypted passwords do not prove freshness.
验证方发出一次性随机数 nonce。对端用已认证的密钥对挑战及会话上下文作出可验证响应，验证方检查响应与本轮挑战是否一致。|A verifier issues a one-use random nonce. The peer uses a key tied to its identity to authenticate the challenge and session context. The verifier checks it against this exchange.
旧响应无法证明新挑战。还要确认用于验证的公钥确实属于目标身份，因此需要可信的证书绑定。|An old response does not establish freshness for a new challenge. The verification key must also belong to the intended identity, motivating trusted certificate bindings.`)
topic('hash',5,'9:44-47','','signature crc udp',`
消息摘要与完整性|Message digests & integrity
密码散列把任意长度的消息映射为固定长度的摘要。摘要可用来核对文件内容，不能还原成原文。|A cryptographic hash maps variable-length messages to fixed-size digests. Digests can be used to check file contents and are not a reversible encoding.
发送方对消息计算摘要，并通过签名等机制保护其来源。接收方重新计算并验证。讲义提到历史算法，现代应用可使用 SHA-256 等标准散列。|The sender computes a digest and protects its origin with a mechanism such as a signature. The recipient recomputes and verifies. The lecture discusses historical algorithms. Modern applications may use SHA-256.
CRC 和互联网校验和针对传输差错。只有未经认证的摘要时，不能确认发送者。需要验证来源时可用消息认证码或数字签名。|CRC and Internet checksums target transmission errors. An unauthenticated digest cannot identify the sender. Use a message authentication code or signature when origin matters.`)
topic('signature',5,'9:42-52','','hash auth rsa',`
数字签名、CA 与证书|Digital signatures, CAs & certificates
数字签名让持有公钥的人验证消息完整性和签名者。证书颁发机构 CA 用自己的签名把身份与公钥绑定。|Digital signatures allow public verification of integrity and signer identity. A certificate authority (CA) signs a binding between a public key and an identity.
签名者使用私钥签名，验证者使用对应公钥验证。验证网站证书时还要检查信任链、名称、用途和有效期，再验证通信方确实持有相应私钥。|A private key signs and the matching public key verifies. Website validation also checks the trust chain, name, usage and validity period, then verifies possession of the corresponding private key.
安全邮件可对消息签名，TLS 保护应用通信，IPsec 保护 IP 流量，Wi-Fi 安全保护无线一跳。防火墙执行访问策略，IDS 监测异常。|Secure email can sign messages. TLS protects application traffic, IPsec covers IP and Wi-Fi security protects one hop. Firewalls enforce access policies and IDS monitors for anomalies.`)

// Columns use the same criteria for each protocol. Each row links to the relevant notes.
const comparisons = {
  5:[
    [['协议','Protocol'],['要解决的问题','Purpose'],['典型消息','Messages'],['常用传输','Transport']],
    ['http','HTTP/1.1',['获取 Web 对象','Fetch web objects'],'GET → 200 OK','TCP 80'],
    ['mail','SMTP',['转交邮件','Relay mail'],'MAIL → RCPT → DATA','TCP 25'],
    ['mail','IMAP',['同步邮箱','Sync a mailbox'],'SELECT → FETCH','TCP 143'],
    ['dns','DNS',['名称解析','Resolve a name'],['查询 → 资源记录','Query → records'],'UDP / TCP 53'],
    ['dhcp','DHCP',['配置主机','Configure a host'],'DORA','UDP 67 / 68']
  ],
  4:[
    [['协议','Protocol'],['确认方式','Acknowledgment'],['发生乱序时','Reordering'],['丢失后的处理','Loss response']],
    ['stop',['停等','Stop-and-wait'],['逐包','One at a time'],['只有一个包在途','One outstanding packet'],['超时重发该包','Retry on timeout']],
    ['gbn','GBN',['累计到分组 k','Cumulative through k'],['丢弃后到的包','Discard later packets'],['从窗口起点重传所有未确认包','Resend all outstanding packets']],
    ['sr','SR',['单独确认分组','Individual packets'],['缓存窗口内分组','Buffer in-window packets'],['仅重传超时分组','Retry expired packets only']],
    ['tcp','TCP',['累计字节，可选 SACK','Cumulative bytes, optional SACK'],['通常缓存并重复 ACK','Usually buffer and repeat ACK'],['快速重传或超时重传','Fast retransmit or timeout']],
    ['udp','UDP',['无内建确认','None built in'],['不保证顺序','No ordering guarantee'],['应用决定是否重发','Application decides']]
  ],
  3:[
    [['协议','Protocol'],['传播的信息','Shared information'],['决策方式','Decision'],['作用范围','Scope']],
    ['ospf','OSPF',['链路状态','Link state'],['Dijkstra 计算最小开销','Dijkstra minimizes cost'],['自治系统内，分区域','Within an AS, by area']],
    ['dv','RIP',['向邻居发送距离向量','Distance vectors to neighbors'],['Bellman–Ford，按跳数','Bellman–Ford by hops'],['自治系统内，最多 15 跳','Intra-AS, at most 15 hops']],
    ['bgp','BGP',['前缀、AS 路径、下一跳','Prefix, AS path, next hop'],['策略优先，再比较路径属性','Policy, then path attributes'],['域间可达性和域内传播','External reachability and internal distribution']]
  ],
  2:[
    [['机制','Mechanism'],['发送前','Before sending'],['冲突处理','Collision handling'],['约束','Constraint']],
    ['aloha',['纯 ALOHA','Pure ALOHA'],['随时发送','Send anytime'],['随机重试','Random retry'],['易冲突期为两帧时长','Two frame times vulnerable']],
    ['aloha',['时隙 ALOHA','Slotted ALOHA'],['等时隙边界','Wait for slot boundary'],['后续时隙随机重试','Retry in later slots'],['要求同步','Requires sync']],
    ['csma','CSMA/CD',['先监听','Sense first'],['边发边检测，碰撞即停','Detect while sending and abort'],['共享半双工以太网','Shared half-duplex Ethernet']],
    ['wifi','CSMA/CA',['监听与退避','Sense and back off'],['确认超时后退避重试','Retry after ACK timeout'],['无线隐藏终端，可用 RTS/CTS','RTS/CTS helps with hidden nodes']]
  ],
  1:[
    [['方式','Method'],['如何分离用户','Separation'],['接收端操作','Receiver'],['关键限制','Constraint']],
    ['channels','FDM',['频带','Frequency bands'],['滤出目标频带','Filter target band'],['频带之间需要隔离','Band isolation']],
    ['channels','TDM',['时间片','Time slots'],['同步并提取时隙','Synchronize to a slot'],['固定时隙可能空闲','Unused reserved slots']],
    ['cdma','CDMA',['扩频码','Spreading codes'],['与目标码做相关','Correlate with code'],['非正交时可能残留干扰','Residual interference without orthogonality']]
  ]
}
const connections={}
function connect(ids,zh,english){
  for(const id of ids.split(' '))connections[id]=[zh,english]
}
connect('http cookies cache','HTTP/1.1 复用 TCP 连接可省去重复握手。若 TCP 中某段丢失，顺序交付会让后续已到达的响应也暂时等待。','Reusing a TCP connection saves HTTP/1.1 handshakes. A missing TCP segment can delay even later responses already received because the stream is delivered in order.')
connect('dns mail','发送方先用 DNS 解析 MX 记录，再把邮件服务器名解析成 IP。邮件服务器之间建立 TCP 连接后，才通过 SMTP 传递信件。','The sender resolves an MX record through DNS and then resolves the mail server name to an IP. Mail servers use SMTP once TCP is connected.')
connect('cdn p2p edge','应用选择哪台服务器或对等方，决定了传输流量经过的路径。共享链路上的排队和 TCP 拥塞控制又会改变应用可用的吞吐量。','Choosing a server or peer affects the path that transport traffic takes. Shared queues and TCP congestion control then change the throughput available to the application.')
connect('security aes rsa dh auth signature hash','以 HTTPS 为例，应用交给 TLS 的数据受到认证加密保护，再由 TCP 和 IP 传递。IP 地址用于转发，服务器身份则由证书等机制验证。','In HTTPS over TCP, TLS protects application data with authenticated encryption before TCP and IP carry it. IP addresses support forwarding. Certificates help verify server identity.')
connect('mux udp sockets','IP 首部的协议字段先选择 TCP 或 UDP。传输层再使用端口等信息选择套接字，应用进程从套接字读取数据。','The IP protocol field selects TCP or UDP. Transport then uses ports and related fields to select the socket from which an application reads.')
connect('stop gbn sr tcp rto','链路层可在出错的那一跳重传，但无法保证后面的路由器不会丢包。端到端的序号和确认负责识别整条路径上的缺失与重复。','A link may retry locally but cannot guarantee that later routers will not drop packets. End-to-end sequence numbers and ACKs account for losses and duplicates along the entire path.')
connect('flow aimd queues','当应用读取缓慢，接收端通告的 rwnd 会变小。当路由器队列溢出时，发送方可能通过丢包推断拥塞并减小 cwnd。','A slow application reduces the receive window rwnd. Router queue overflow can lead a sender to infer congestion from loss and reduce cwnd.')
connect('dhcp cidr arp','主机通过 DHCP 获得地址、掩码和网关，用掩码判断目的地是否在本地，再用 ARP 查询本地目标或网关接口的 MAC。','A host obtains an address, mask and gateway via DHCP, checks the destination subnet using the mask, then resolves the local destination or gateway MAC with ARP.')
connect('bgp ls dv ospf','OSPF 直接由 IP 承载，RIP 使用 UDP 520，BGP 使用 TCP 179。三者都影响网络层的转发表，承载控制消息的方式却不同。','OSPF runs directly over IP, RIP uses UDP 520 and BGP uses TCP 179. All three influence forwarding tables even though they carry control messages differently.')
connect('nat lpm','路由按目的 IP 前缀选择出口。进行端口转换的 NAT 还要读取传输层端口，并在改写报文之后更新相关校验和。','Routing selects an output by destination IP prefix. Port-translating NAT must also inspect transport ports and update affected checksums after rewriting fields.')
connect('controller sdn planes datacenter','传统二层交换依据 MAC，三层路由依据 IP 前缀。可编程流表还能结合传输层端口选择路径或执行访问策略。','Traditional switching uses MAC addresses and routing uses IP prefixes. Programmable flow tables can also include transport ports to steer traffic or enforce access policy.')
connect('mobile cell snr wifi wlan','信号变弱会触发速率调整或重传。跨基站切换还可能暂时丢包。TCP 可能降低窗口，视频客户端随后会选择低码率片段。','A weaker signal can trigger rate changes and retries. Handovers may drop packets. TCP may reduce its window, causing video clients to select lower-rate chunks.')
connect('delay throughput core','排队和传播都会改变 RTT。窗口固定时，RTT 上升会降低 TCP 的窗口受限速率，应用完成一次下载需要更长时间。','Queueing and propagation both affect RTT. At a fixed window, a longer RTT lowers the window-limited TCP rate and lengthens downloads.')
connect('aloha mac csma channels cdma','物理层决定信号如何共享时频资源。介质访问协议决定哪个节点何时发送。碰撞和退避消耗的时间会降低上层可用速率。','Physical signaling determines how radio resources can be shared. Medium access decides which node transmits when. Collisions and backoff consume time that could carry application data.')
