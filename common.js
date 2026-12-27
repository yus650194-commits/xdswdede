/* 글 내용에서 허용한 태그만 남겨요 (글쓰기 화면과 블로그가 함께 써요) */
function cleanHTML(html){var ok={B:1,STRONG:1,I:1,EM:1,U:1,S:1,STRIKE:1,P:1,DIV:1,BR:1,H3:1,BLOCKQUOTE:1,HR:1,A:1,CITE:1,SPAN:1,IMG:1};
var src=new DOMParser().parseFromString(html,'text/html').body,out=document.createElement('div');
(function walk(from,to){from.childNodes.forEach(function(n){if(n.nodeType===3){to.appendChild(document.createTextNode(n.nodeValue));return;}
if(n.nodeType!==1||/^(SCRIPT|STYLE|TEMPLATE|IFRAME)$/.test(n.tagName))return;
if(!ok[n.tagName]){walk(n,to);return;}
if(n.tagName==='IMG'){var u=n.getAttribute('src')||'';if(/^(img_post\/|data:image\/|https:\/\/)/.test(u)){var m=document.createElement('img');m.setAttribute('src',u);m.setAttribute('alt','');to.appendChild(m);}return;}
var e=document.createElement(n.tagName);if(n.tagName==='BLOCKQUOTE'&&n.classList.contains('excerpt'))e.className='excerpt';
if(n.tagName==='DIV'&&n.classList.contains('say'))e.className='say';
if(n.style.color)e.style.color=n.style.color;if(n.style.backgroundColor)e.style.backgroundColor=n.style.backgroundColor;
var h=n.getAttribute('href');if(n.tagName==='A'&&/^https:\/\//.test(h||'')){e.href=h;e.target='_blank';e.rel='noopener';}
walk(n,e);to.appendChild(e);});})(src,out);return out.innerHTML;}

/* 비밀글: 본문을 비밀번호로 암호화해서 저장해요 (비밀번호는 어디에도 저장 안 함) */
function toB64(u){var s='';for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);}
function fromB64(t){return Uint8Array.from(atob(t),function(c){return c.charCodeAt(0);});}
function lockKey(pw,salt){return crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']).then(function(k){
return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:300000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);});}
function lockText(text,pw){var s=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
return lockKey(pw,s).then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(text));}).then(function(d){return {s:toB64(s),i:toB64(iv),d:toB64(new Uint8Array(d))};});}
function unlockText(lock,pw){return lockKey(pw,fromB64(lock.s)).then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:fromB64(lock.i)},k,fromB64(lock.d));}).then(function(d){return new TextDecoder().decode(d);});}
