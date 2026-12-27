// Original exercises based on the notes. Each answer refers back to its topic.
const exercises=[]
function question(id,answer,body){
  const [prompt,zh,en,why]=body.trim().split('\n')
  exercises.push({id,answer,prompt:prompt.split('|'),choices:[zh.split('|'),en.split('|')],why:why.split('|')})
}
question('http',1,`
一个 HTML 引用 4 个图片。串行非持久 HTTP 需要几个 RTT？忽略 DNS、TLS 和传输时间。|A page embeds four images. How many RTTs does serial nonpersistent HTTP take? Ignore DNS, TLS and transmission time.
6 RTT|10 RTT|8 RTT
6 RTTs|10 RTTs|8 RTTs
5 个对象各要一次连接建立和一次请求响应。5 × 2 = 10。|Each of five objects needs one RTT to connect and one for request and response. 5 × 2 = 10.`)
question('dns',2,`
本地解析器缓存未命中，采用迭代查询。向根服务器请求 www.example.com 时，通常得到什么？|On a cache miss, a resolver asks a root server for www.example.com iteratively. What does it normally get?
网站的 HTTP 响应|主机最终的 A 记录|指向 .com 顶级域服务器的转介
An HTTP response|The final A record|A referral to .com servers
根提供顶级域线索，顶级域再指向权威服务器，解析器逐级跟进。|The root points to the TLD, which refers the resolver to the authoritative server. The resolver follows each referral.`)
question('cache',0,`
缓存用 If-Modified-Since 验证本地副本。服务器确认内容没有变化，应该返回什么？|A cache validates its copy with If-Modified-Since. What should the server return if the object is unchanged?
304 Not Modified|301 Moved Permanently|404 Not Found
304 Not Modified|301 Moved Permanently|404 Not Found
304 表示可以复用原副本，无需再次传输正文。301 表示资源地址永久改变。|304 permits reuse without transferring the body. A 301 indicates a permanent move.`)
question('mail',1,`
邮件服务器之间交付邮件和客户端同步服务器邮箱，依次可以使用哪些协议？|Which protocols handle server-to-server mail delivery and mailbox synchronization, respectively?
IMAP → SMTP|SMTP → IMAP|DNS → HTTP
IMAP → SMTP|SMTP → IMAP|DNS → HTTP
SMTP 推送邮件。IMAP 用于读取和管理保存在服务器上的邮件。|SMTP pushes mail. IMAP reads and manages the mailbox on the server.`)
question('tcp',2,`
接收方期待字节 500，按序收到从 500 开始的 120 字节数据，没有 SYN 或 FIN。应返回什么 ACK？|A receiver expects byte 500 and gets 120 in-order bytes starting there with no SYN or FIN. What ACK should it send?
ACK 619|ACK 501|ACK 620
ACK 619|ACK 501|ACK 620
收到的是 500 到 619。TCP 确认号表示下一个期待字节，故为 620。|The received range is 500 through 619. The next expected byte is 620.`)
question('sr',0,`
发送分组 0 至 4。只有 1 丢失，其他分组和对应确认均成功到达。SR 超时后要重传哪些？|Packets 0 through 4 are sent. Only 1 is lost. All other packets and their ACKs arrive. What does SR resend?
仅 1|1 至 4|0 至 4
Only 1|1 through 4|0 through 4
SR 缓存并单独确认 2 至 4。若换成课堂中的 GBN，则会丢弃乱序分组并重传 1 至 4。|SR buffers and acknowledges 2 through 4 individually. The class GBN model would discard them and resend 1 through 4.`)
question('flow',1,`
rwnd=18 KB，cwnd=12 KB，已有 7 KB 在途。发送方还可发送多少？|rwnd=18 KB, cwnd=12 KB and 7 KB are in flight. How much more may the sender transmit?
11 KB|5 KB|12 KB
11 KB|5 KB|12 KB
取两个窗口中较小的 12 KB，再减去未确认的 7 KB，剩余 5 KB。|Take the smaller limit of 12 KB and subtract 7 KB outstanding, leaving 5 KB.`)
question('aimd',2,`
在讲义的 Reno 简化模型中，cwnd 为 24 MSS，收到 3 个重复 ACK。快速恢复结束后窗口约为多少？|In the simplified Reno model, cwnd is 24 MSS when three duplicate ACKs arrive. What is cwnd after fast recovery?
1 MSS|25 MSS|12 MSS
1 MSS|25 MSS|12 MSS
重复 ACK 触发快速重传，恢复后窗口约减半。超时才会按课堂模型重置到 1 MSS。|Duplicate ACKs trigger fast retransmission and roughly halve the window after recovery. A timeout resets it to 1 MSS in this model.`)
question('lpm',1,`
目的 IP 为 10.7.9.2。以下表项同时存在，应选哪一条？|A packet is addressed to 10.7.9.2. Which entry wins?
10.0.0.0/8|10.7.0.0/16|10.7.8.0/24
10.0.0.0/8|10.7.0.0/16|10.7.8.0/24
/24 第三个字节不匹配。/8 和 /16 均匹配，其中 /16 更具体。|The /24 differs in the third octet. Both /8 and /16 match, and /16 is more specific.`)
question('cidr',0,`
192.168.4.141/27 所在子网的网络地址是什么？|What is the network address for 192.168.4.141/27?
192.168.4.128|192.168.4.140|192.168.4.96
192.168.4.128|192.168.4.140|192.168.4.96
主机位有 5 位，块大小为 32。141 落在 128 到 159 这一段。|Five host bits give blocks of 32. The octet 141 lies in the range 128 to 159.`)
question('ls',2,`
无向图边权 AB=4，AC=1，CB=2，BD=2，CD=6。从 A 到 D 的最短距离是多少？|An undirected graph has AB=4, AC=1, CB=2, BD=2 and CD=6. What is the shortest distance from A to D?
6|7|5
6|7|5
先确定 C，更新 B 的代价为 3，再通过 B 把 D 更新为 5。路径是 A → C → B → D。|Settle C and update B to 3. Through B, update D to 5. The path is A → C → B → D.`)
question('bgp',0,`
按讲义模型，两个到同一前缀的合格 BGP 路由中，哪个因素先比较？|In the lecture model, which attribute is compared first between eligible BGP routes for the same prefix?
本地偏好|AS 路径长度|到出口的域内代价
Local preference|AS path length|Internal cost to the exit
BGP 先考虑策略。更高的本地偏好可以胜过更短的 AS 路径。|Policy comes first. Higher local preference can outweigh a shorter AS path.`)
question('arp',1,`
新主机向外网发包，路由表指向默认网关，ARP 缓存为空。它应查询谁的 MAC？|A host sends off-subnet via its default gateway with an empty ARP cache. Which MAC should it resolve?
远端服务器|默认网关的本地接口|根 DNS 服务器
Remote server|Local interface of the gateway|Root DNS server
ARP 解析同一链路上的下一跳。目标 IP 是远端，帧先交给网关。|ARP resolves the on-link next hop. IP targets the remote endpoint, but the frame goes to the gateway.`)
question('aloha',2,`
4 个饱和节点独立使用时隙 ALOHA，每个节点以 0.25 的概率发送。恰好一个成功的概率约为多少？|Four backlogged slotted ALOHA nodes each transmit independently with probability 0.25. What is the chance of exactly one success?
25%|31.6%|42.2%
25%|31.6%|42.2%
四选一发送，其他三个静默。4 × 0.25 × 0.75³ = 0.421875。|Choose one of four to send while the others stay silent. 4 × 0.25 × 0.75³ = 0.421875.`)
question('switches',0,`
空表交换机从端口 3 收到 A 发给 B 的帧。它首先学习哪一项？|An empty switch receives a frame from A to B on port 3. Which entry does it learn?
A → 3|B → 3|A → B
A → 3|B → 3|A → B
用源地址学习入端口。目的 B 未知，因此该帧向其他适用端口泛洪。|Learn the source on the ingress port. Unknown B leads to flooding on other eligible ports.`)
question('crc',1,`
CRC 生成串为 10011，发送方在数据末尾应附加几位余数？|For CRC generator 10011, how many remainder bits are appended?
5|4|3
5|4|3
生成串长度为 r+1，所以 r=4。先补四个零再用模 2 长除求余。|The generator has r+1 bits, so r=4. Append four zeros before modulo-2 long division.`)
question('delay',1,`
1200 字节的分组在 8 Mb/s 链路上的发送时延是多少？|How long does it take to transmit 1200 bytes at 8 Mb/s?
0.15 ms|1.2 ms|9.6 ms
0.15 ms|1.2 ms|9.6 ms
先换算成 9600 比特，再除以每秒 8,000,000 比特。发送时延不依赖距离。|Convert to 9600 bits and divide by 8,000,000 bits per second. Transmission time is independent of distance.`)
question('throughput',2,`
接入速率分别为 30 和 80 Mb/s，核心链路 100 Mb/s 由 5 条流公平共享。每条流最多获得多少？|Access rates are 30 and 80 Mb/s. Five flows equally share a 100 Mb/s core. What is the per-flow bound?
30 Mb/s|80 Mb/s|20 Mb/s
30 Mb/s|80 Mb/s|20 Mb/s
min(30,80,100/5) = 20。瓶颈是共享的核心链路。|min(30,80,100/5) = 20. The shared core is the bottleneck.`)
question('cdma',0,`
收到向量 (2,0,0,2)，用户码为 (1,−1,−1,1)。用归一化相关得到什么符号？|A receiver gets (2,0,0,2) with user code (1,−1,−1,1). What is the normalized correlation?
+1|−1|0
+1|−1|0
内积 2+0+0+2=4，再除以码长 4 得到 +1。|The dot product is 2+0+0+2=4. Divide by code length 4 to recover +1.`)
question('snr',2,`
信号功率是噪声功率的 1000 倍，对应多少分贝？|Signal power is 1000 times noise power. What is the SNR in dB?
10 dB|20 dB|30 dB
10 dB|20 dB|30 dB
信噪功率比换算为 10 log₁₀(1000) = 30 dB。|Apply 10 log₁₀(1000) = 30 dB to the power ratio.`)
question('auth',1,`
身份认证中使用一次性随机数的主要目的是什么？|What is the main role of a nonce in authentication?
压缩消息|验证本次响应的新鲜性|提高链路带宽
Compress messages|Verify response freshness|Increase bandwidth
每次挑战都不同，验证方要求认证响应绑定当前挑战。|Each challenge is fresh. The verifier requires an authenticated response bound to the current challenge.`)
question('signature',0,`
发送者仅对明文邮件签名。收件人持有可信公钥。哪项性质仍没有得到保证？|A sender signs a plaintext email. The recipient has a trusted public key. Which property is still missing?
机密性|消息完整性验证|签名者身份验证
Confidentiality|Message integrity verification|Signer authentication
签名可验证来源与完整性，邮件内容仍可读。保密需要加密。|A signature verifies origin and integrity while leaving the message readable. Secrecy requires encryption.`)
question('dh',2,`
初始没有共享秘密，双方希望协商共享密钥材料。以下哪种机制适合这一任务？|Two peers start without shared secrets and want to agree on key material. Which mechanism serves this purpose?
CRC|IP 校验和|Diffie–Hellman
CRC|IP checksum|Diffie–Hellman
DH 负责密钥协商，还须配合身份认证来验证通信方。|DH establishes shared key material. Authentication is also needed to verify the peer.`)
function questionsFor(group){
  if(!group)return exercises
  return exercises.filter(q=>{
    const a=find(q.id)
    return group===9?a.lecture===9:a.lecture!==9&&a.layer===group
  })
}
function handleQuiz(act,id){
  if(act==='practice'||act==='restart'){
    quiz={items:questionsFor(+id),group:+id,index:0,answers:[]}
  }
  if(act==='answer' && quiz.answers.length===quiz.index)quiz.answers.push(+id)
  if(act==='forward')quiz.index++
  main.innerHTML=practice()
  if(act!=='answer')scrollTo(0,0)
  else $('.feedback').scrollIntoView({block:'nearest'})
}
function practice(){
  const wrap=body=>`<section class="subpage practice">${body}</section>`
  if(!quiz)return wrap(`<h1>${tr(navItems.quiz)}</h1><p class="subtitle">${t('按主题练习，每道题附解析和知识点链接。','Practice by topic. Each question includes an explanation and a link to the notes.')}</p>
    ${[0,...order,9].map(i=>`<div class="row volume"><button data-act="practice" data-id="${i}">
      <h3>${i?(i===9?tr(lectures[9]):tr(layers[i])):t('综合练习','All questions')}</h3>
      <small>${questionsFor(i).length} ${t('题','questions')}</small>${icon('arrow')}</button></div>`).join('')}`)
  const {index,items,answers,group}=quiz
  const q=items[index],chosen=answers[index]
  const leave=`<button data-act="restart" data-id="${group}">${t('重新练习','Restart')}</button>`
  const title=`<button class="back" data-act="quit">${icon('back')}${tr(navItems.quiz)}</button>`
  if(!q){
    const missed=items.filter((a,i)=>a.answer!==answers[i])
    return wrap(`${title}<h1>${t('答对','Correct')} ${items.length-missed.length} / ${items.length}</h1>
      <div class="controls">${leave}</div>${missed.length?`<h2>${t('错题回顾','Review missed topics')}</h2>${rows(missed.map(a=>find(a.id)))}`:t('全部答对！','All correct!')}`)
  }
  const done=chosen!==undefined
  return wrap(`${title}<div class="eyebrow">${index+1} / ${items.length}</div><h1 style="font-size:23px;line-height:1.55">${tr(q.prompt)}</h1>
    <div class="progress"><div style="width:${100*(index+Number(done))/items.length}%"></div></div>
    <div class="options">${tr(q.choices).map((value,i)=>`<button data-act="answer" data-id="${i}"
      ${done?'disabled':''} class="${!done?'':i===q.answer?'correct':i===chosen?'incorrect':''}"><span>${'ABC'[i]}</span>${value}</button>`).join('')}</div>
    ${done?`<div class="feedback" role="status"><h3>${q.answer===chosen?t('回答正确','Correct'):t('正确答案为 ','Correct answer: ')+'ABC'[q.answer]}</h3>
    <p>${tr(q.why)}</p><a href="#note/${q.id}" target="_blank" rel="noopener">${tr(find(q.id).name)}${icon('diagonal',16)}</a></div>
    <button class="primary" data-act="forward">${index===items.length-1?t('查看结果','Results'):t('下一题','Next question')}${icon('arrow')}</button>`:''}`)
}
