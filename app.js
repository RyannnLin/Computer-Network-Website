const $ = selector => document.querySelector(selector)
const main = $('main'), modal = $('dialog')
const paths = {
  search:'<circle cx="10.8" cy="10.8" r="7.7"/><path d="m16.6 16.6 4.5 4.5"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  bookmark:'<path d="M6 3.1h12a1 1 0 0 1 1 1V21l-7-4.9L5 21V4.1a1 1 0 0 1 1-1Z"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  diagonal:'<path d="M5 19 18 6M6.5 6H18v11.5"/>',
  play:'<circle cx="12" cy="12" r="9.3"/><path d="M10 8.7v6.6l5.5-3.3Z" fill="currentColor" stroke-width="1.2"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.7M3 12h.7M3 19h.7"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  back:'<path d="M21 12H3m7 7-7-7 7-7"/>',
  shield:'<path d="M12 2q3 2.5 8 3v6q0 7-8 11-8-4-8-11V5q5-.5 8-3Z"/><path d="m8.5 11.8 2.5 2.5 4.6-5"/>',
  wifi:'<path d="M2 8a15.6 15.6 0 0 1 20 0M5.5 12a10.2 10.2 0 0 1 13 0M9 16a4.8 4.8 0 0 1 6 0"/><circle cx="12" cy="19.5" r=".7" fill="currentColor"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  file:'<path d="M5 2.5h9L19 8v13.5H5ZM14 3v5h5M9 12h6M9 16h5"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  up:'<path d="M12 21V3m-7 7 7-7 7 7"/>'
}
function icon(key,size=18,fill=false){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[key]}</svg>`
}
function load(key, fallback) {
  try {return JSON.parse(localStorage.getItem('cs5222:'+key)) ?? fallback} catch {return fallback}
}
function save(key,value){
  try {localStorage.setItem('cs5222:'+key, JSON.stringify(value))} catch {}
}
let en = load('en',false), list = load('list',false), saved = new Set(load('saved',[]))
let last = load('last',''), page, param, searchTerm='', phase=0, quiz=null
const t=(zh,english)=>en?english:zh
const tr=pair=>pair[Number(en)]
const find=id=>topics.find(item=>item.id===id)
const heading=()=>t('计算机网络与安全','Computer Networks & Security')
const count=n=>t(n+' 个知识点',n+(n===1?' topic':' topics'))
const label=n=>t('讲义 ','Lecture ')+String(n).padStart(2,'0')
const pages=range=>'p'+(range.includes('-')?'p':'')+'. '+range.replace('-', '–')
const art=i=>`<div class="art c${i}"><img src="assets/${i}.webp" alt=""><span>L${i}</span></div>`
const brand=()=>`<a class="brand" href="#home"><img src="assets/mark.svg" alt="">CS5222</a>`
const navItems={home:['课程概览','Overview'],index:['知识索引','Topics'],lectures:['课程讲义','Lectures'],quiz:['自测练习','Practice']}
function header(){
  const active=({layer:'home',lecture:'lectures',note:'index'})[page]||page
  const links=Object.entries(navItems).map(([id,pair])=>`<a href="#${id}" ${active===id?'aria-current="page"':''}>${tr(pair)}</a>`).join('')
  const search=t('搜索知识点','Search topics'),fav=t('我的收藏','Bookmarks')
  $('header').innerHTML=`<div class="wrap bar">${brand()}<nav>${links}</nav>
    <div class="tools">
    <button class="search" data-act="search" aria-label="${search}">${icon('search',18)}<span>${search}</span><kbd>⌘ K</kbd></button>
    <a class="icon ${page==='saved'?'active':''}" aria-label="${fav}" title="${fav}" href="#saved">${icon('bookmark',20,page==='saved')}</a>
    <i></i><button class="language" data-act="lang" aria-label="${t('Switch to English','切换至中文')}">${icon('globe',18)}${t('EN','中文')}</button>
    <button class="icon hamburger" data-act="menu" aria-label="${t('菜单','Menu')}" aria-expanded="false">${icon('menu',21)}</button>
    </div></div>`
  $('footer').innerHTML=`<div>CS5222 <span>·</span> ${heading()}</div><button data-act="top">${t('回到顶部','Back to top')}${icon('up',16)}</button>`
}
function home(){
  const resume=find(last)
  return `<section class="hero">
    <div class="copy">
      <div class="eyebrow">${t('Computer Networks & Security','CS5222 · Study guide')}</div>
      <h1>${heading()}</h1>
      <p>${t('从应用层到物理层，探索网络协议、核心算法与安全机制。','Explore protocols, algorithms and security across all five layers.')}</p>
      <div class="actions"><a class="primary" href="${resume?'#note/'+resume.id:'#layer/5'}">${resume?t('继续学习','Resume'):t('开始学习','Start learning')}${icon('arrow',18)}</a>
        <button class="demo" data-act="demo">${icon('play',20)}${t('数据封装演示','Encapsulation demo')}</button></div>
    </div>
  </section>
  <section class="section">
    <div class="sectionhead"><h2>${t('TCP/IP 五层架构','The TCP/IP five-layer model')}</h2>
    <div class="switch">${['grid','list'].map((id,i)=>`<button data-act="${id}" aria-pressed="${list===!!i}" aria-label="${i?t('列表视图','List view'):t('网格视图','Grid view')}" title="${i?t('列表视图','List view'):t('网格视图','Grid view')}">${icon(id,17)}</button>`).join('')}</div></div>
    <div class="layers ${list?'list':''}">${order.map(i=>`<a href="#layer/${i}" class="layer">${art(i)}
      <div class="cardcopy"><h3>${tr(layers[i])}${en?'':`<small>${layers[i][1]}</small>`}${icon('diagonal',19)}</h3>
      <p>${layers[i][2]}</p></div>${list?`<div class="layerdesc">${layers[i][en?4:3]}</div>${icon('arrow',20)}`:''}</a>`).join('')}</div>
  </section>
  <section class="section features"><h2>${t('专题学习','Study guides')}</h2>
    <div>${[[9,'shield'],[8,'wifi'],[10,'book']].map(([n,k])=>`<a href="#lecture/${n}"><span>${icon(k,22)}</span><div><h3>${tr(lectures[n])}</h3><p>${label(n)} · ${lectures[n][2]} ${t('页','pages')}</p></div>${icon('diagonal',19)}</a>`).join('')}</div>
  </section>`
}
const back=(url,text)=>`<a class="back" href="#${url}">${icon('back',16)}${text}</a>`
const bookmark=id=>`<button class="icon favorite" data-act="bookmark" data-id="${id}" aria-pressed="${saved.has(id)}" aria-label="${t('收藏','Bookmark')} ${tr(find(id).name)}" title="${saved.has(id)?t('取消收藏','Remove bookmark'):t('收藏','Bookmark')}">${icon('bookmark',18,saved.has(id))}</button>`
function rows(items,review=false){
  return items.map(a=>`<div class="row">
    <a href="#note/${a.id}"><span class="badge c${a.layer}">L${a.layer}</span>
    <div><h3>${tr(a.name)}</h3><p>${tr(a.goal)}</p></div>
    <small>${label(review?10:a.lecture)} · ${pages(review?a.review:a.pages)}</small>${icon('right',17)}</a>${bookmark(a.id)}</div>`).join('')
}
function layerPage(n){
  const l=layers[n],items=topics.filter(a=>a.layer===n)
  return `<section class="subpage">${back('home',tr(navItems.home))}
    <div class="layerhead"><div><div class="eyebrow">L${n} · ${en?count(items.length):l[1]}</div><h1>${tr(l)}</h1><p>${l[en?4:3]}</p></div>${art(n)}</div>
    <div class="chips">${order.map(i=>`<a class="${i===n?'selected':''}" href="#layer/${i}">${tr(layers[i])}</a>`).join('')}</div>
    <div class="interaction"><h3>${t('跨层交互','Cross-layer interaction')}</h3><p>${l[en?6:5]}</p>
    <div class="studyactions">${compareButton(n)}<button data-act="demo">${icon('play')}${t('数据封装演示','Encapsulation demo')}</button></div></div>
    <div class="sectionhead"><h2>${t('协议与核心概念','Protocols & key concepts')}</h2><span>${count(items.length)}</span></div>
    ${rows(items)}
    </section>`
}
// The private offline copy includes the slides. A source-only deployment can
// use the same page references without depending on the local PDF copies.
let pdfs = new Set()
const pdfUrl=(n,p)=>`slides/${n}.pdf#page=${p}`
function source(n,range){
  const title=label(n)+' · '+pages(range)
  return pdfs.has(n)?`<a class="source" href="${pdfUrl(n,range.split('-')[0])}" target="_blank" rel="noopener">${icon('file',16)}${title}${icon('diagonal',14)}</a>`:`<a class="source" href="#lecture/${n}">${icon('book',16)}${title}</a>`
}
function note(a){
  last=a.id;save('last',last)
  const l=layers[a.layer]
  const neighbors=topics.filter(item=>item.layer===a.layer),index=neighbors.indexOf(a)
  const prev=neighbors[index-1],next=neighbors[index+1]
  return `<section class="subpage reader">${back('layer/'+a.layer,tr(l))}
    <div class="titleline"><h1>${tr(a.name)}</h1>${bookmark(a.id)}</div>
    <div class="sources">${source(a.lecture,a.pages)}${a.review?source(10,a.review):''}</div>
    <article>
    <p class="lead">${tr(a.goal)}</p>
    <h2>${t('核心原理','How it works')}</h2><p>${tr(a.method)}</p>
    <div class="example"><h3>${t('实例与辨析','Example & comparison')}</h3><p>${tr(a.example)}</p></div>
    <h2>${t('跨层交互','Cross-layer interaction')}</h2><p>${connections[a.id]?tr(connections[a.id]):l[en?6:5]}</p>
    <h2>${t('关联知识点','Related topics')}</h2>
    <div class="related">${a.related.map(id=>`<a href="#note/${id}">${tr(find(id).name)}${icon('diagonal',16)}</a>`).join('')}</div>
    </article><div class="paging">${prev?back('note/'+prev.id,tr(prev.name)):''}
      ${next?`<a href="#note/${next.id}">${tr(next.name)}${icon('arrow')}</a>`:`<a href="#layer/${a.layer-1||5}">${tr(layers[a.layer-1||5])}${icon('arrow')}</a>`}
    </div></section>`
}
function lecturesPage(){
  return `<section class="subpage"><h1>${tr(navItems.lectures)}</h1><p class="subtitle">${t('9 份讲义 · 738 页 · 按原 PDF 页码索引','9 lectures · 738 pages · Original PDF pagination')}</p>
   ${Object.entries(lectures).map(([id,a])=>`<div class="row volume"><a href="#lecture/${id}"><span class="number">${id.padStart(2,'0')}</span>
   <div><h3>${tr(a)}</h3>${en?'':`<p>${a[1]}</p>`}</div><small>${a[2]} ${t('页','pages')}</small>${icon('arrow',19)}</a></div>`).join('')}
    <p class="credit">CS5222 · Computer Networks and Internets · Prof. Weifa Liang<br>${t('课程笔记据所提供的讲义整理。编号沿用原文件，缺少第 06 号文件。','Notes based on the supplied slides. File numbering is preserved. No file numbered 06 was supplied.')}</p></section>`
}
function lecturePage(n){
  const isReview=n===10, items=topics.filter(a=>isReview?a.review:a.lecture===n)
  const start=a=>parseInt(isReview?a.review:a.pages)
  items.sort((a,b)=>start(a)-start(b))
  return `<section class="subpage">${back('lectures',tr(navItems.lectures))}
    <div class="eyebrow">${label(n)} · ${lectures[n][2]} ${t('页','pages')}</div><h1>${tr(lectures[n])}</h1>
    <div class="actions lectureactions">${pdfs.has(n)?`<a class="primary" href="${pdfUrl(n,1)}" target="_blank" rel="noopener">${t('打开原讲义','Open slides')} ${icon('diagonal')}</a>`:''}
    ${isReview?`<a class="source" href="#quiz">${tr(navItems.quiz)}${icon('arrow',16)}</a>`:''}</div>
    ${isReview?`<p class="subtitle">${t('按复习讲义的顺序回顾。原卷说明与日期对应 2024 年考试。','In review slide order. The exam instructions and dates refer to 2024.')}</p>`:''}
    ${rows(items,isReview)}</section>`
}
const escapeValue=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
function matching(term,n){
  const words=term.trim().toLowerCase().split(/\s+/)
  const match=(a,fields)=>words.every(w=>fields.flatMap(k=>a[k]).join(' ').toLowerCase().includes(w))
  const matches=topics.filter(a=>(!n||a.layer===n)&&match(a,['name','goal','method','example','id']))
  return matches.sort((a,b)=>Number(match(b,['name','id']))-Number(match(a,['name','id'])))
}
function input(value=''){
  const hint=t('搜索协议、算法或知识点','Search protocols, algorithms or concepts')
  return `<label class="input">${icon('search',21)}<input type="search" autocomplete="off" aria-label="${hint}" placeholder="${hint}" value="${escapeValue(value)}"></label>`
}
const noMatches=()=>`<p class="empty">${t('未找到匹配的知识点，请换个关键词。','No matches. Try another keyword.')}</p>`
function results(){
  const items=matching(searchTerm,+param)
  return `<p class="counter">${count(items.length)}</p>${rows(items)||noMatches()}`
}
function indexPage(){
  return `<section class="subpage"><h1>${tr(navItems.index)}</h1>${input(searchTerm)}
   <div class="chips">${[0,...order].map(i=>`<a class="${i===(+param||0)?'selected':''}" href="#index${i?'/'+i:''}">${i?tr(layers[i]):t('全部','All')}</a>`).join('')}</div>
   <div id="results">${results()}</div></section>`
}
function savedPage(){
  const data=[...saved].reverse().map(find).filter(Boolean)
  return `<section class="subpage"><h1>${t('我的收藏','Bookmarks')}</h1><p class="subtitle">${count(data.length)} · ${t('保存在此浏览器','Saved in this browser')}</p>
   ${rows(data)||`<div class="empty">${icon('bookmark',32)}<p>${t('点击知识点旁的书签图标，把它放在这里。','Save a topic here using its bookmark icon.')}</p><a href="#index" class="primary">${tr(navItems.index)} ${icon('arrow')}</a></div>`}</section>`
}
const closeBtn=()=>`<button class="icon" data-act="close" aria-label="${t('关闭','Close')}">${icon('close',21)}</button>`
function searchHits(value){
  const items=matching(value,null)
  return (value.trim()?items:items.slice(0,6)).map(a=>`<a href="#note/${a.id}"><span class="badge c${a.layer}">L${a.layer}</span>${tr(a.name)}${icon('diagonal',16)}</a>`).join('')||noMatches()
}
function showSearch(){
  modal.className='finder'
  modal.setAttribute('aria-label',t('搜索','Search'))
  modal.innerHTML=`<div class="dialogtop">${input()}${closeBtn()}</div><div class="hits">${searchHits('')}</div>`
  modal.showModal()
  $('dialog input').focus()
}
function compareButton(n){
  return `<button data-act="compare" data-id="${n}">${icon('list')}${t('协议与算法对比','Compare mechanisms')}</button>`
}
function compare(n){
  const [head,...data]=comparisons[n]
  const title=tr(layers[n])+t('对比',' comparison')
  const cell=value=>typeof value==='string'?value:tr(value)
  modal.className='comparison'
  modal.setAttribute('aria-label',title)
  modal.innerHTML=`<div class="dialogtop"><h2>${title}</h2>${closeBtn()}</div>
    <table><thead><tr>${head.map(h=>`<th scope="col">${tr(h)}</th>`).join('')}</tr></thead>
    <tbody>${data.map(([id,name,...columns])=>`<tr><th scope="row"><a href="#note/${id}">${cell(name)} ${icon('diagonal',14)}</a></th>
      ${columns.map((v,j)=>`<td data-label="${tr(head[j+1])}">${cell(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
  modal.showModal()
  modal.scrollTop=0
}
function demo(){
  const i=5-phase
  const names=[['HTTP 报文','HTTP message'],['TCP 段','TCP segment'],['IP 数据报','IP datagram'],['以太网帧','Ethernet frame'],['比特流','Bit stream']]
  const explanation=[
    ['浏览器生成一条 HTTP/1.1 请求。用 100 字节的报文为例，暂不考虑 TLS。','A browser forms a 100-byte HTTP/1.1 request. This example omits TLS.'],
    ['TCP 加入端口、序号和确认号等字段。假设没有选项，首部占 20 字节。','TCP adds ports, sequence and acknowledgment numbers in a 20-byte header without options.'],
    ['IPv4 再加 20 字节首部，包含源和目的 IP 地址。路由器据此选择下一跳。','IPv4 adds 20 bytes including source and destination IP addresses. Routers use the destination to select a next hop.'],
    ['以太网加 14 字节首部和 4 字节 FCS。MAC 地址对应这一跳，经过路由器要重新封帧。','Ethernet adds a 14-byte header and 4-byte FCS. MAC addresses belong to this hop and routers replace the frame.'],
    ['158 字节的帧共有 1,264 比特，不含前导码和帧开始定界符。收端恢复帧，逐层解封装。','The 158-byte frame is 1,264 bits, excluding the preamble and start delimiter. The receiver recovers the frame and removes fields layer by layer.']
  ]
  modal.className='simulator'
  modal.setAttribute('aria-label',t('数据封装演示','Encapsulation demo'))
  modal.innerHTML=`<div class="dialogtop"><h2>${t('数据封装演示','Encapsulation demo')}</h2>${closeBtn()}</div>
    <div class="steps">${order.map((n,j)=>`<button data-act="step" data-id="${j}" class="c${n} ${j===phase?'on':''}">L${n}</button>`).join('')}</div>
    <h3>${tr(layers[i])} · ${tr(names[phase])}</h3>
    <div class="packet">${phase===4?'<strong class="c1">0101 0110 1010 1101 …</strong>':['MAC','IP','TCP','HTTP'].slice(3-phase).map((s,k)=>`<strong class="c${i+k}">${s}</strong>`).join('')+(phase===3?'<strong class="c2">FCS</strong>':'')}</div>
    <b>${[100,120,140,158,1264][phase]} ${phase===4?'bit':'B'}</b>
    <p>${tr(explanation[phase])}</p>
    <div class="controls"><button data-act="prev" ${phase?'':'disabled'}>${icon('back')}${t('上一步','Back')}</button>
    <button class="primary" data-act="next">${phase===4?t('重新演示','Restart'):t('下一步','Next')}${icon('arrow')}</button></div>`
  if(!modal.open)modal.showModal()
}
function render(){
  const previous=page
  ;[page,param]=location.hash.slice(1).split('/')
  if(page!=='index')searchTerm=''
  if(previous!==page)quiz=null
  if(!navItems[page]&&!['layer','note','saved','lecture'].includes(page))page='home'
  let html
  if(page==='layer'&&order.includes(+param))html=layerPage(+param)
  if(page==='note'&&find(param))html=note(find(param))
  if(page==='index')html=indexPage()
  if(page==='lectures')html=lecturesPage()
  if(page==='lecture'&&lectures[+param])html=lecturePage(+param)
  if(page==='saved')html=savedPage()
  if(page==='quiz')html=practice()
  if(!html){page='home';html=home()}
  document.documentElement.lang=en?'en':'zh-CN'
  header()
  main.innerHTML=html
  document.title=$('h1').textContent+' · CS5222'
}
document.addEventListener('click',e=>{
  const anchor=e.target.closest('a')
  if(e.target===modal){
    const r=modal.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
  }
  if(anchor){
    modal.close()
    $('header').classList.remove('opened')
    if(anchor.hash===location.hash){
      if(page==='quiz'){quiz=null;render()}
      scrollTo(0,0)
    }
  }
  const button=e.target.closest('[data-act]')
  if(!button)return
  const {act,id}=button.dataset
  switch(act){
    case 'lang':en=!en;save('en',en);render();break
    case 'list':case 'grid':list=act==='list';save('list',list);main.innerHTML=home();break
    case 'top':scrollTo(0,0);break
    case 'menu':button.setAttribute('aria-expanded',$('header').classList.toggle('opened'));break
    case 'search':showSearch();break
    case 'close':modal.close();break
    case 'compare':compare(+id);break
    case 'demo':phase=0;demo();break
    case 'prev':phase--;demo();break
    case 'next':phase=(phase+1)%5;demo();break
    case 'step':phase=+id;demo();break
    case 'bookmark':
      if(saved.has(id))saved.delete(id);else saved.add(id)
      save('saved',[...saved])
      if(page==='saved')render()
      else {button.outerHTML=bookmark(id);$('.favorite[data-id="'+id+'"]').focus({preventScroll:true})}
      break
    case 'quit':quiz=null;render();scrollTo(0,0);break
    case 'practice':case 'answer':case 'forward':case 'restart':handleQuiz(act,id);break
  }
})
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault()
    if(!modal.open)showSearch()
  }
  if(e.key==='Enter'&&e.target.matches('input[type=search]')&&!e.isComposing){
    const first=$(modal.open?'.hits a':'#results a')
    first?.click()
  }
})
document.addEventListener('input',e=>{
  if(!e.target.matches('input[type=search]'))return
  if(modal.open)$('.hits').innerHTML=searchHits(e.target.value)
  else {searchTerm=e.target.value;$('#results').innerHTML=results()}
})
window.addEventListener('hashchange',()=>{modal.close();render();scrollTo(0,0)})
render()
if(document.documentElement.hasAttribute('data-slides')){
  pdfs=new Set(Object.keys(lectures).map(Number))
  render()
}else if(location.protocol!=='file:'&&!document.documentElement.hasAttribute('data-offline')){
  Promise.all(Object.keys(lectures).map(async id=>{
    try{
      const res=await fetch('slides/'+id+'.pdf',{method:'HEAD'})
      if(res.ok&&res.headers.get('content-type')?.includes('pdf'))pdfs.add(+id)
    }catch{}
  })).then(()=>{if(page==='lecture'||page==='note')render()})
}
