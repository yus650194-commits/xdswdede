/* 글쓰기 팝업 */
(function(){
var dlg=document.createElement('dialog');dlg.className='ed';dlg.setAttribute('aria-label','글쓰기');
dlg.innerHTML="<div class=\"ed-head\"><b>글쓰기</b><button type=\"button\" id=\"close\" aria-label=\"닫기\">×</button></div>\n<label for=\"cat\">카테고리</label><select id=\"cat\"><option value=\"log\">LOG</option><option value=\"asset\">ASSET</option><option value=\"trivia\">TRIVIA</option><option value=\"qna\">Q&amp;A</option></select>\n<label for=\"title\">제목</label><input id=\"title\" maxlength=\"120\">\n<label for=\"tags\">태그 (띄어쓰기로 구분)</label><input id=\"tags\" placeholder=\"#공지사항 #애프터메스\">\n<label style=\"display:flex;gap:8px;align-items:center;cursor:pointer\"><input type=\"checkbox\" id=\"lock\" style=\"width:auto\">비밀글</label>\n<input type=\"password\" id=\"pw\" placeholder=\"비밀번호\" aria-label=\"비밀번호\" autocomplete=\"new-password\" hidden>\n<div class=\"tools\">\n<button type=\"button\" data-c=\"bold\"><b>B</b></button><button type=\"button\" data-c=\"italic\"><i>I</i></button><button type=\"button\" data-c=\"underline\"><u>U</u></button><button type=\"button\" data-c=\"strikeThrough\"><s>S</s></button>\n<button type=\"button\" data-b=\"h3\">소제목</button><button type=\"button\" data-b=\"blockquote\">인용</button><button type=\"button\" id=\"ex\">발췌</button><button type=\"button\" data-b=\"p\">본문</button><button type=\"button\" data-c=\"insertHorizontalRule\">구분선</button><button type=\"button\" id=\"pic\">사진</button><input type=\"file\" id=\"picfile\" accept=\"image/*\" multiple hidden><label class=\"clr\">글자색<input type=\"color\" data-color=\"foreColor\" value=\"#e0525c\"></label><label class=\"clr\">배경색<input type=\"color\" data-color=\"hiliteColor\" value=\"#5a2a30\"></label><button type=\"button\" data-c=\"removeFormat\">서식 지우기</button>\n</div>\n<div id=\"exbox\" hidden><label for=\"extext\">발췌 (한 줄에 하나씩, 「이름 | 대사」. | 가 없으면 지문)</label><textarea id=\"extext\" rows=\"7\" placeholder=\"임찬희 | 꿈에서 내가 왜 웃고 갔는지 알아?\"></textarea><label for=\"excite\">출처 (선택)</label><input id=\"excite\"><div class=\"act\"><button type=\"button\" id=\"exadd\">넣기</button><button type=\"button\" id=\"exno\">취소</button></div></div>\n<div id=\"body\" class=\"content\" contenteditable=\"true\" aria-label=\"본문\"></div>\n<div class=\"act\"><button type=\"button\" id=\"save\">올리기</button><button type=\"button\" id=\"new\">새 글</button></div>\n<p id=\"msg\" role=\"status\"></p>\n<details id=\"cfg\"><summary>GitHub 연결 (입력하면 이 브라우저에 바로 저장)</summary>\n<label for=\"owner\">GitHub 아이디</label><input id=\"owner\" autocomplete=\"off\">\n<label for=\"repo\">저장소 이름</label><input id=\"repo\" autocomplete=\"off\">\n<label for=\"token\">토큰 (이 브라우저에만 저장돼요. 남에게 보여주지 마세요)</label><input id=\"token\" type=\"password\" autocomplete=\"off\">\n<div class=\"act\"><button type=\"button\" id=\"forget\">토큰 지우기</button></div>\n</details>";
document.body.appendChild(dlg);
var $=function(i){return document.querySelector('dialog.ed #'+i);},editing=null,busy=false;
function get(k){try{return localStorage.getItem(k)||'';}catch(e){return '';}}
function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function say(t){$('msg').textContent=t;}
var host=location.hostname.match(/^(.+)\.github\.io$/);
$('owner').value=get('am-owner')||(host?host[1]:'');
$('repo').value=get('am-repo')||(host?(location.pathname.split('/').length>2?location.pathname.split('/')[1]:location.hostname):'');
$('token').value=get('am-token');if(!$('token').value)$('cfg').open=true;
['owner','repo','token'].forEach(function(k){$(k).oninput=function(){set('am-'+k,$(k).value.trim());};});
$('forget').onclick=function(){$('token').value='';set('am-token','');$('forget').textContent='지웠어요';setTimeout(function(){$('forget').textContent='토큰 지우기';},2000);};
/* 서식 */
document.execCommand('defaultParagraphSeparator',false,'p');
dlg.querySelectorAll('.tools button').forEach(function(b){b.onmousedown=function(e){e.preventDefault();};
b.onclick=function(){if(b.id==='ex')return excerpt();if(b.id==='pic')return $('picfile').click();$('body').focus();if(b.dataset.c)document.execCommand(b.dataset.c);else document.execCommand('formatBlock',false,b.dataset.b);draft();};});
var last=null;
document.addEventListener('selectionchange',function(){var s=getSelection();if(s.rangeCount&&$('body').contains(s.anchorNode))last=s.getRangeAt(0).cloneRange();});
function back(){$('body').focus();if(last&&$('body').contains(last.startContainer)){var s=getSelection();s.removeAllRanges();s.addRange(last);}}
dlg.querySelectorAll('[data-color]').forEach(function(i){i.onchange=function(){back();document.execCommand('styleWithCSS',false,true);document.execCommand(i.dataset.color,false,i.value);document.execCommand('styleWithCSS',false,false);draft();};});
function excerpt(){$('extext').value=last&&$('body').contains(last.startContainer)?last.toString():'';$('excite').value='';$('exbox').hidden=false;$('extext').focus();}
$('exno').onclick=function(){$('exbox').hidden=true;};
$('exadd').onclick=function(){var lines=$('extext').value.trim().split('\n');if(!lines[0])return;
var q=document.createElement('blockquote');q.className='excerpt';
lines.forEach(function(l){var d=document.createElement('div'),i=l.search(/[|｜]/);
if(i>0){d.className='say';var n=document.createElement('b'),t=document.createElement('span');n.textContent=l.slice(0,i).trim();t.textContent=l.slice(i+1).trim();d.append(n,t);}
else if(l.trim())d.textContent=l;else d.appendChild(document.createElement('br'));q.appendChild(d);});
var src=$('excite').value.trim();if(src){var c=document.createElement('cite');c.textContent='— '+src;q.appendChild(c);}
var n=last&&$('body').contains(last.startContainer)?last.startContainer:null;while(n&&n!==$('body')&&n.parentNode!==$('body'))n=n.parentNode;if(n===$('body'))n=null;
if(n)n.after(q);else $('body').appendChild(q);
var p=document.createElement('p');p.appendChild(document.createElement('br'));q.after(p);$('exbox').hidden=true;$('body').focus();getSelection().collapse(p,0);draft();};
/* 인용·발췌 안에서 엔터는 밖으로 나가기 (안에서 줄바꿈은 Shift+Enter), 빈 인용은 지우기 키로 삭제 */
$('body').addEventListener('beforeinput',function(e){var s=getSelection(),n=s.anchorNode,q=null;
while(n&&n!==$('body')){if(n.nodeName==='BLOCKQUOTE')q=n;n=n.parentNode;}if(!q||!n)return;
var enter=e.inputType==='insertParagraph',erase=e.inputType==='deleteContentBackward'&&!q.textContent.trim();if(!enter&&!erase)return;
e.preventDefault();var p=document.createElement('p');p.appendChild(document.createElement('br'));q.after(p);if(erase)q.remove();
var r=document.createRange();r.setStart(p,0);s.removeAllRanges();s.addRange(r);draft();});
/* 사진: 긴 쪽 1600px로 줄여서 넣고, 올릴 때 img_post 폴더에 저장 (GIF는 그대로) */
var up={};
function readPic(f){return new Promise(function(ok,no){var r=new FileReader();r.onerror=no;r.onload=function(){if(f.type==='image/gif')return ok(r.result);
var im=new Image();im.onerror=no;im.onload=function(){var k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/webp',.88));};im.src=r.result;};r.readAsDataURL(f);});}
$('picfile').onchange=function(){var files=[].slice.call(this.files);this.value='';say('사진을 넣는 중…');
Promise.all(files.map(readPic)).then(function(list){var n=last&&$('body').contains(last.startContainer)?last.startContainer:null;while(n&&n!==$('body')&&n.parentNode!==$('body'))n=n.parentNode;if(n===$('body'))n=null;
list.forEach(function(src){var p=document.createElement('p'),i=document.createElement('img');i.src=src;i.alt='';p.appendChild(i);if(n)n.after(p);else $('body').appendChild(p);n=p;});
var t=document.createElement('p');t.appendChild(document.createElement('br'));n.after(t);$('body').focus();getSelection().collapse(t,0);say('');draft();}).catch(function(){say('열 수 없는 사진이 있어요.');});};
function sendPics(html){var box=document.createElement('div');box.innerHTML=html;var imgs=[].slice.call(box.querySelectorAll('img[src^="data:"]'));
return imgs.reduce(function(chain,i,k){return chain.then(function(){var src=i.getAttribute('src');if(up[src]){i.setAttribute('src',up[src]);return;}
say('사진 올리는 중… '+(k+1)+' / '+imgs.length);var path='img_post/'+Date.now()+'-'+k+'.'+src.slice(11,src.indexOf(';')).replace('jpeg','jpg');
return api('application/vnd.github+json',{method:'PUT',body:JSON.stringify({message:'사진 올리기',content:src.slice(src.indexOf(',')+1)})},path).then(function(){up[src]=path;i.setAttribute('src',path);});});},Promise.resolve()).then(function(){return box.innerHTML;});}
/* 붙여넣기는 글자만 */
$('body').addEventListener('paste',function(e){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));});
/* TRIVIA · Q&A는 제목 없이 */
function feed(){return /^(trivia|qna)$/.test($('cat').value);}
function tagList(){return $('tags').value.split(/[#,\s]+/).filter(Boolean);}
function titleBox(){var t=$('cat').value==='asset'?'':'none';$('tags').style.display=t;dlg.querySelector('label[for=tags]').style.display=t;var d=feed()?'none':'';$('title').style.display=d;dlg.querySelector('label[for=title]').style.display=d;}
$('cat').addEventListener('change',titleBox);
/* 비밀글 (비밀번호는 임시 저장하지 않아요) */
function lockBox(){$('pw').hidden=!$('lock').checked;}
$('lock').addEventListener('change',function(){lockBox();draft();});
/* 임시 저장 */
function draft(){set('am-draft',JSON.stringify({id:editing,cat:$('cat').value,title:$('title').value,tags:tagList(),lock:$('lock').checked,html:$('body').innerHTML}));}
['cat','title','tags','body'].forEach(function(k){$(k).addEventListener('input',draft);});
function fill(p){editing=p?p.id:null;$('cat').value=p&&p.cat||'log';$('title').value=p&&p.title||'';$('tags').value=(p&&p.tags||[]).map(function(t){return '#'+t;}).join(' ');$('body').innerHTML=p?cleanHTML(p.html):'';$('save').textContent=editing?'수정하기':'올리기';$('lock').checked=!!(p&&p.lock);$('pw').value='';lockBox();titleBox();}
try{var d=JSON.parse(get('am-draft'));if(d)fill(d);}catch(e){}
$('new').onclick=function(){if(($('title').value||$('body').textContent)&&this.dataset.sure!=='1'){var b=this;b.dataset.sure='1';b.textContent='쓰던 글 버리기';setTimeout(function(){b.dataset.sure='';b.textContent='새 글';},3000);return;}this.dataset.sure='';this.textContent='새 글';fill(null);set('am-draft','');say('');};
/* GitHub */
function api(accept,opt,file){var o=opt||{};o.headers={Accept:accept,Authorization:'Bearer '+$('token').value.trim()};o.cache='no-store';
return fetch('https://api.github.com/repos/'+encodeURIComponent($('owner').value.trim())+'/'+encodeURIComponent($('repo').value.trim())+'/contents/'+(file||'posts.json'),o).then(function(r){
if(!r.ok){var err=new Error(r.status===401?'토큰이 틀렸거나 기간이 끝났어요.':r.status===403?'토큰에 쓰기 권한(Contents: Read and write)이 없어요.':r.status===404?'아이디, 저장소 이름, 토큰 권한을 확인해 주세요. posts.json도 올라가 있어야 해요.':r.status===409?'방금 다른 저장과 겹쳤어요. 다시 눌러 주세요.':'GitHub 오류 '+r.status);err.status=r.status;throw err;}return r.json();});}
function read(){return api('application/vnd.github+json').then(function(m){return api('application/vnd.github.raw+json').then(function(list){return {sha:m.sha,list:list};});});}
function b64(t){var u=new TextEncoder().encode(t),s='';for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);}
function write(change,msg){return read().then(function(f){var list=change(f.list);return api('application/vnd.github+json',{method:'PUT',body:JSON.stringify({message:msg,sha:f.sha,content:b64(JSON.stringify(list,null,1))})}).then(function(){return list;});});}
function need(){if($('owner').value&&$('repo').value&&$('token').value)return false;dlg.close();openSetting();return true;}
$('save').onclick=function(){if(busy||need())return;var title=$('title').value.trim(),html=cleanHTML($('body').innerHTML).replace(/<cite>— 출처<\/cite>/g,'').replace(/<blockquote>(<br>)?<\/blockquote>/g,'');
if(feed())title='';if((!$('body').textContent.trim()&&!$('body').querySelector('img'))||(!feed()&&!title))return say(feed()?'본문을 적어 주세요.':'제목과 본문을 모두 적어 주세요.');
var secret=$('lock').checked,pw=$('pw').value;if(secret&&!pw)return say('비밀글 비밀번호를 입력해 주세요.');
busy=true;say('올리는 중…');var id=editing||String(Date.now()),n=new Date(),today=n.getFullYear()+'.'+('0'+(n.getMonth()+1)).slice(-2)+'.'+('0'+n.getDate()).slice(-2);
(secret?lockText(html,pw):sendPics(html)).then(function(done){return write(function(list){var old=list.filter(function(p){return p.id===id;})[0],p={id:id,cat:$('cat').value,title:title,date:old?old.date:today};if(secret)p.lock=done;else p.html=done;if(p.cat==='asset'&&tagList().length)p.tags=tagList();
return old?list.map(function(x){return x.id===id?p:x;}):[p].concat(list);},'글: '+(title||$('cat').value));}).then(function(l){var cat=$('cat').value;fill(null);$('cat').value=cat;titleBox();set('am-draft','');say('');dlg.close();toast('올렸어요. 블로그에는 1~2분 뒤에 보여요.');}).catch(function(e){say(e.message);}).then(function(){busy=false;});};
/* 글 수정: 옆 창에서 바로 불러오기 */
window.editPost=function(id){dlg.showModal();if(busy||need())return;busy=true;say('불러오는 중…');
read().then(function(f){var p=f.list.filter(function(x){return x.id===id;})[0];if(!p)return say('글을 찾을 수 없어요.');
function show(q){fill(q);draft();say('고친 뒤 수정하기를 눌러 주세요.');}
if(!p.lock)return show(p);
dlg.close();window.askPw(p.title,p.lock,function(html,pw){dlg.showModal();show({id:p.id,cat:p.cat,title:p.title,tags:p.tags,lock:true,html:html});$('pw').value=pw;});}).catch(function(e){say(e.message);}).then(function(){busy=false;});};
/* 알림, 옆 창에서 삭제 */
function toast(t){var d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},4000);}
window.deletePost=function(id){if(busy)return Promise.reject(new Error('저장 중이에요. 잠시 뒤에 다시'));busy=true;
return write(function(l){return l.filter(function(q){return q.id!==id;});},'글 삭제').then(function(l){busy=false;if(editing===id){fill(null);set('am-draft','');}
document.querySelectorAll('main .card a[href="#p-'+id+'"]').forEach(function(a){a.closest('.card').remove();});document.querySelectorAll('.records a[href="#p-'+id+'"]').forEach(function(a){a.parentNode.remove();});toast('삭제했어요.');},function(e){busy=false;throw e;});};
/* 팝업 열기/닫기 */
document.querySelector('.write').onclick=function(){var h=location.hash.slice(1);if(!editing&&!$('title').value&&!$('body').textContent)$('cat').value=/^(log|asset|trivia|qna)$/.test(h)?h:'log';titleBox();dlg.showModal();};
$('close').onclick=function(){dlg.close();};
addEventListener('hashchange',function(){dlg.close();});
/* SETTING: TRIVIA · Q&A 프로필 */
var set2=document.createElement('dialog'),KEYS=[['me','TRIVIA · Q&A 프로필']],prof={},ready=false;
set2.className='ed';set2.setAttribute('aria-label','SETTING');
set2.innerHTML='<div class="ed-head"><b>SETTING</b><button type="button" class="x" aria-label="닫기">×</button></div>'+KEYS.map(function(k){return '<fieldset data-k="'+k[0]+'"><legend>'+k[1]+'</legend><img alt="" hidden><label>이름<input class="nm" maxlength="30"></label><label>프로필 사진<input class="ph" type="file" accept="image/*"></label></fieldset>';}).join('')+'<div class="act"><button type="button" class="ok">저장</button></div><p role="status"></p>';
document.body.appendChild(set2);
set2.querySelector('.ed-head').after($('cfg'));
function openSetting(){document.querySelector('.open-setting').click();$('cfg').open=true;}
var q=function(s){return set2.querySelector(s);},tell=function(t){q('p').textContent=t;};
function box(k){return q('[data-k="'+k+'"]');}
function preview(k){var i=box(k).querySelector('img'),s=(prof[k]||{}).img;i.hidden=!s;if(s)i.src=s;}
function pfile(body){return api('application/vnd.github+json',body,'profile.json');}
KEYS.forEach(function(k){box(k[0]).querySelector('.ph').onchange=function(){var f=this.files[0];if(!f)return;var im=new Image();
im.onload=function(){var c=document.createElement('canvas'),m=Math.min(im.width,im.height);c.width=c.height=160;c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,160,160);(prof[k[0]]=prof[k[0]]||{}).img=c.toDataURL('image/jpeg',.85);preview(k[0]);URL.revokeObjectURL(im.src);};
im.onerror=function(){tell('이 그림은 열 수 없어요.');};im.src=URL.createObjectURL(f);};});
document.querySelectorAll('.open-setting').forEach(function(a){a.onclick=function(e){e.preventDefault();ready=false;tell('불러오는 중…');set2.showModal();
fetch('profile.json?t='+Date.now()).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};}).then(function(x){prof={me:x.name||x.img?x:x.trivia||x.qna||{}};KEYS.forEach(function(k){box(k[0]).querySelector('.nm').value=prof.me.name||'';box(k[0]).querySelector('.ph').value='';preview(k[0]);});ready=true;tell('');});};});
q('.x').onclick=function(){set2.close();};
q('.ok').onclick=function(){if(!ready||busy)return;if(!$('owner').value||!$('repo').value||!$('token').value){$('cfg').open=true;tell('GitHub 연결을 먼저 채워 주세요.');return;}
KEYS.forEach(function(k){(prof[k[0]]=prof[k[0]]||{}).name=box(k[0]).querySelector('.nm').value.trim();});
busy=true;tell('저장하는 중…');
pfile().then(function(m){return m.sha;},function(e){if(e.status===404)return undefined;throw e;}).then(function(sha){return pfile({method:'PUT',body:JSON.stringify({message:'프로필 변경',sha:sha,content:b64(JSON.stringify(prof.me))})});}).then(function(){tell('저장했어요. 블로그에는 1~2분 뒤에 보여요.');}).catch(function(e){tell(e.message);}).then(function(){busy=false;});};
addEventListener('hashchange',function(){set2.close();});
})();
