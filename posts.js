/* posts.json에 있는 글을 LOG, TRIVIA, Q&A에 보여줘요. 진짜 글이 있는 곳은 예시 글을 숨겨요 */
(function(){
var NAME={log:'LOG',asset:'ASSETS',trivia:'TRIVIA',qna:'Q&A'},posts=[],prof={},opened={};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function thumb(p,a){var i=body(p).querySelector('img');if(i)a.prepend(i);}
function mine(){try{return !!localStorage.getItem('am-token');}catch(e){return false;}}
function tagBox(p,c){var d=el('div',c);p.tags.forEach(function(t){var a=el('a','',t);a.href='#asset';d.appendChild(a);});return d;}
function tools(p){var box=el('span','own'),e=el('button','','수정'),x=el('button','','삭제');e.type=x.type='button';
e.onclick=function(){window.editPost(p.id);};x.onclick=function(ev){ev.stopPropagation();if(x.dataset.sure!=='1'){x.dataset.sure='1';x.textContent='정말 삭제';return;}
x.disabled=true;window.deletePost(p.id).then(function(){location.hash=p.cat;}).catch(function(err){x.disabled=false;x.textContent=err.message;});};box.append(e,x);return box;}
function body(p){var d=el('div','content');d.innerHTML=cleanHTML(p.html||opened[p.id]||'');return d;}
function shut(p){return !!p.lock&&opened[p.id]==null;}
/* 비밀번호 팝업 */
var pop=null;
function closePop(){if(pop){pop.remove();pop=null;}}
window.askPw=function(title,lock,done){closePop();var f=el('article','post pw open'),x=el('button','x','×'),i=el('input'),b=el('button','','열람'),msg=el('p','','접근 권한이 필요한 기록입니다.'),busy=false;
x.type=b.type='button';x.setAttribute('aria-label','닫기');x.onclick=closePop;i.type='password';i.placeholder='PASSWORD';i.setAttribute('aria-label','비밀번호');
function go(){if(busy||!i.value)return;busy=true;var pw=i.value;msg.textContent='확인 중…';
unlockText(lock,pw).then(function(t){if(pop!==f)return;closePop();done(t,pw);},function(){busy=false;msg.textContent='비밀번호가 틀렸어요.';i.value='';i.focus();});}
b.onclick=go;i.onkeydown=function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();go();}else if(e.key==='Escape')closePop();};
var h=el('h2','',title||'비밀글');h.style.display='block';f.append(h,msg,i,b,x);document.body.appendChild(f);pop=f;i.focus();};
function unlock(p,then){window.askPw(p.title,p.lock,function(t){opened[p.id]=t;then();});}
function lockedBody(p){var d=el('div','content'),b=el('button','','비밀번호 입력');b.type='button';b.style.cursor='pointer';b.onclick=function(e){e.stopPropagation();openPost(p);};d.append(el('p','','잠긴 기록입니다.'),b);return d;}
/* 잠긴 글 열기: TRIVIA · Q&A는 그 자리에서, 나머지는 글 화면으로 */
function openPost(p){unlock(p,function(){if(p.cat==='trivia'||p.cat==='qna'){
var c=document.querySelector('.card.full[data-id="'+p.id+'"]');if(c){c.classList.remove('locked');c.querySelector('.content').replaceWith(body(p));return;}}
if(location.hash==='#p-'+p.id)route();else location.hash='p-'+p.id;});}
document.addEventListener('click',function(e){
if(pop){if(!pop.contains(e.target)){e.preventDefault();e.stopPropagation();closePop();}return;}
var a=e.target.closest('main a[href^="#p-"]');if(!a)return;var p=posts.filter(function(x){return '#p-'+x.id===a.getAttribute('href');})[0];
if(p&&shut(p)){e.preventDefault();e.stopPropagation();openPost(p);}},true);
addEventListener('hashchange',closePop);
var read=el('div');read.dataset.v='read';read.style.display='none';document.querySelector('main').appendChild(read);
function route(){var h=location.hash.slice(1),p=posts.filter(function(x){return 'p-'+x.id===h;})[0];read.textContent='';
if(h.indexOf('p-')!==0){read.style.display='none';return;}
document.querySelectorAll('[data-v]').forEach(function(e){e.style.display=e===read?'':'none';});
var a=el('article','post');if(p){a.append(el('small','',NAME[p.cat]+' · '+p.date),shut(p)?lockedBody(p):body(p));if(p.cat==='log'||p.cat==='asset'){var h2=el('h2','',p.title);if(mine())h2.appendChild(tools(p));a.insertBefore(h2,a.lastChild);if(p.tags){var tb=tagBox(p,'peek-type'),lb=el('b');lb.innerHTML='<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" style="vertical-align:-2px;margin-right:7px"><path d="M2 2h5.5L14 8.5 8.500 14 2 7.500z"/><circle cx="5.300" cy="5.300" r="1"/></svg>TYPE';tb.prepend(lb);h2.style.border='0';h2.style.paddingBottom='0';a.insertBefore(tb,a.lastChild);}}if(shut(p))unlock(p,route);}else a.append(el('h2','','글을 찾을 수 없어요'));read.appendChild(a);
document.body.classList.add('cat-list');var cur=p?p.cat:'log';document.querySelectorAll('.side nav a').forEach(function(x){if(x.getAttribute('href')==='#'+cur)x.setAttribute('aria-current','page');});}
function render(){
var log=posts.filter(function(p){return p.cat==='log';});
if(log.length){var ul=document.querySelector('[data-v="list"] .records'),box=document.querySelectorAll('[data-v="list"]')[1];
ul.textContent='';box.textContent='';document.querySelectorAll('[data-v="list"] .paging').forEach(function(e){e.remove();});
log.forEach(function(p){var li=el('li'),a=el('a');a.href='#p-'+p.id;if(p.lock)a.className='locked';a.append(el('time','',p.date),el('span','',p.title));li.appendChild(a);ul.appendChild(li);
var c=el('article','card'),l=el('a'),d=el('div');l.href='#p-'+p.id;d.append(el('small','','LOG · '+p.date),el('h3','',p.title),el('p','',p.lock?'잠긴 기록입니다.':body(p).textContent.slice(0,120)));l.appendChild(d);if(p.lock){c.classList.add('locked');l.prepend(el('span','lockbox'));}else thumb(p,l);c.appendChild(l);box.appendChild(c);});}
var as=posts.filter(function(p){return p.cat==='asset';}),ab=document.querySelectorAll('[data-v="asset"]')[1];
as.forEach(function(p){var c=el('article','card asset'),l=el('a'),d=el('div');l.href='#p-'+p.id;d.appendChild(el('h3','',p.title));l.appendChild(d);if(p.lock){c.classList.add('locked');l.prepend(el('span','lockbox'));}else thumb(p,l);c.appendChild(l);if(p.tags)c.appendChild(tagBox(p,'card-tags'));ab.appendChild(c);});
var total=0;['log','asset','trivia','qna'].forEach(function(k){var n=posts.filter(function(p){return p.cat===k;}).length;total+=n;
document.querySelectorAll('.side nav a[href="#'+k+'"] .c_cnt').forEach(function(e){e.textContent='('+n+')';});});
document.querySelectorAll('.side nav a[href="#list"] .c_cnt').forEach(function(e){e.textContent='('+total+')';});
['trivia','qna'].forEach(function(cat){var list=posts.filter(function(p){return p.cat===cat;});if(!list.length)return;
var w=document.querySelectorAll('[data-v="'+cat+'"]'),box=w[w.length-1];box.textContent='';
list.forEach(function(p){var c=el('article','card full'),f=el('div','feed-body'),who=el('div','feed-who'),d=el('div'),a=el('a','',p.date),s=prof.name||prof.img?prof:prof.trivia||prof.qna||{},pic=el(s.img?'img':'i','avatar'),t=shut(p)?lockedBody(p):body(p);c.dataset.id=p.id;if(shut(p))c.classList.add('locked');
if(s.img){pic.src=s.img;pic.alt='';}a.href='#p-'+p.id;d.append(el('b','',s.name||NAME[cat]),a);who.append(pic,d);f.append(who,t);c.appendChild(f);box.appendChild(c);});});}
function count(){var h=location.hash.slice(1),cat=/^(log|asset|trivia|qna)$/.test(h)?h:null;if(!cat)return;
var n=posts.filter(function(p){return p.cat===cat;}).length;if(!n)return;
document.querySelectorAll('[data-v="'+(cat==='log'?'list':cat)+'"] .list-head em').forEach(function(e){e.textContent=n+' RECORDS';});}
addEventListener('hashchange',function(){setTimeout(function(){route();count();});});
function load(f,d){return fetch(f+'?t='+Date.now()).then(function(r){return r.ok?r.json():d;}).catch(function(){return d;});}
Promise.all([load('posts.json',[]),load('profile.json',{})]).then(function(x){posts=x[0];prof=x[1];render();route();count();});
})();
