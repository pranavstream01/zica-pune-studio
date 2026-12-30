'use strict';
// Local workspaces. No campaign content or account credentials are sent to GitHub.
const $=(s,el=document)=>el.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(key,cls='')=>'<svg class="icon '+cls+'" viewBox="0 0 24 24" aria-hidden="true">'+paths[key]+'</svg>';
const ig='<svg class="ig" viewBox="0 0 20 20" aria-hidden="true"><rect x="1.7" y="1.7" width="16.6" height="16.6" rx="5" fill="none" stroke="url(#ig-grad)" stroke-width="2.15"/><circle cx="10" cy="10" r="3.95" fill="none" stroke="url(#ig-grad)" stroke-width="2"/><circle cx="15.1" cy="4.9" r="1.22" fill="#d32b8a"/></svg>';
const google='<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"/><path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"/><path fill="#fbbc05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11.01 11.01 0 0 0 0 9.9Z"/><path fill="#ea4335" d="M12 5.36a6 6 0 0 1 4.21 1.64l3.15-3.15A10.6 10.6 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36Z"/></svg>';
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="ig-grad" x1="0%" y1="100%" x2="70%" y2="0%"><stop stop-color="#ffb500"/><stop offset=".47" stop-color="#f62752"/><stop offset="1" stop-color="#a334d7"/></linearGradient></defs></svg>');
const burst='<svg class="burst" viewBox="-13 -13 26 26" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<rect width="2.9" height="12.2" rx=".3" x="-1.45" y="-12" fill="currentColor" transform="rotate('+i*30+')"/>').join('')+'</svg>';
const btn=(a,label,ic='',cls='white',id='')=>'<button type="button" class="btn '+cls+'" data-action="'+a+'" data-id="'+esc(id)+'">'+(ic?icon(ic):'')+label+'</button>';
const ib=(a,label,ic,id='',cls='')=>'<button type="button" class="ib '+cls+'" data-action="'+a+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" data-id="'+esc(id)+'">'+icon(ic)+'</button>';
const pad=n=>String(n).padStart(2,'0');
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const ist=()=>new Date(Date.now()+19800000).toISOString();
const today=()=>ist().slice(0,10);
const dateFmt=(d,options)=>new Date(d+'T12:00:00').toLocaleDateString('en-US',options);
const pretty=d=>dateFmt(d,{weekday:'short',month:'short',day:'numeric'});
const longDate=d=>dateFmt(d,{day:'numeric',month:'long',year:'numeric'});
const monthName=m=>dateFmt(m+'-01',{month:'long',year:'numeric'});
const timeFmt=t=>((+t.slice(0,2)+11)%12+1)+t.slice(2)+(t.slice(0,2)<12?' AM':' PM');
const uid=()=>crypto.randomUUID();
const sheet=$('#sheet'), question=$('#question');
const gClient='1083302817482-7qjoimc3p6n1dcj0m48f6ehdtj9ie730.apps.googleusercontent.com';
const get=(k,s=localStorage)=>{try{return JSON.parse(s.getItem(k))}catch{return null}};
let user=get('zica.user',sessionStorage);
if(!user||Date.now()>=user.exp*1000)user=null;
const key=()=> 'zica.studio.1.'+(user?.sub||'guest');
let data=get(key())||seed();
let month='2027-01',page='overview',view=get('zica.layout')==='list'?'list':'grid',chapter=0,updateTab='new',toastTimer;
let filters={format:'',status:'',series:'',channel:''},query='';
const pages={overview:['LayoutDashboard','Overview'],calendar:['CalendarDays','Calendar'],strategy:['Compass','Strategy'],updates:['Bell','Updates'],results:['ChartNoAxesCombined','Results']};
const fmIcons=['Clapperboard','Layers','Image','CirclePlay','Film','Users','FileText'];
const chIcons=['Instagram','Youtube','Linkedin','Facebook','MessageCircle','MapPin','Users','Mail'];
const getPost=id=>data.posts.find(p=>p.id===id);
const monthPosts=()=>data.posts.filter(p=>p.date.startsWith(month+'-')).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
const byDate=arr=>arr.sort((a,b)=>a.date.localeCompare(b.date));
const save=()=>{try{localStorage.setItem(key(),JSON.stringify(data));return true}catch{notify('Storage is full or unavailable. Export a backup before leaving.',6000);return false}};
function notify(message,ms=3000){clearTimeout(toastTimer);let el=$('#toast');(sheet.open?sheet:document.body).append(el);el.textContent=message;el.classList.add('visible');toastTimer=setTimeout(()=>el.classList.remove('visible'),ms)}
function record(message){data.log.unshift({date:today(),title:message,id:uid()});data.log=data.log.slice(0,60)}
function changed(message){record(message);closeSheet();render();if(save())notify(message)}
function confirmBox(title,description,action,warning=false){
 return new Promise(resolve=>{
 question.innerHTML='<h2 id="questionTitle">'+esc(title)+'</h2><p class="muted">'+esc(description)+'</p><div class="row end"><button class="btn white" id="no">Cancel</button><button class="btn '+(warning?'danger':'primary')+'" id="yes">'+esc(action)+'</button></div>';
 question.returnValue='cancel';question.onclose=()=>resolve(question.returnValue==='yes');
 $('#yes').onclick=()=>question.close('yes');$('#no').onclick=()=>question.close('cancel');question.showModal();
 });
}
function restoreToast(){if($('#toast',sheet))document.body.append($('#toast'))}
function closeSheet(){restoreToast();if(sheet.open)sheet.close();sheet.innerHTML='';delete sheet.dataset.changed;document.body.classList.remove('locked')}
async function requestClose(){if(sheet.dataset.changed&&!(await confirmBox('Discard edits?','Your unsaved changes will be lost.','Discard',true)))return;closeSheet()}
function modal(title,html,footer='',type='center',subtitle=''){
 restoreToast();sheet.className=type;delete sheet.dataset.changed;
 sheet.innerHTML='<div class="sheetTop"><div><h2 id="dialogTitle">'+esc(title)+'</h2>'+(subtitle?'<div class="titlemeta">'+subtitle+'</div>':'')+'</div>'+ib('close','Close dialog','X')+'</div><div class="body">'+html+'</div>'+(footer?'<div class="sheetFoot">'+footer+'</div>':'');
 if(!sheet.open)sheet.showModal();document.body.classList.add('locked');$('.body',sheet).scrollTop=0;$('.sheetTop button',sheet).focus({preventScroll:true})
}
sheet.addEventListener('cancel',e=>{e.preventDefault();requestClose()});
sheet.addEventListener('input',e=>{if(e.target.closest('form[data-guard]')) sheet.dataset.changed='1'});
let outside=false;
sheet.onpointerdown=e=>{outside=e.target===sheet};
sheet.onclick=e=>{if(e.target===sheet&&outside)requestClose()};
const options=(arr,cur)=>arr.map(k=>'<option '+(k===cur?'selected':'')+' value="'+esc(k)+'">'+esc(k)+'</option>').join('');
const select=(name,arr,cur,first='')=>'<select name="'+name+'" aria-label="'+name+'">'+(first?'<option value="">'+esc(first)+'</option>':'')+options(arr,cur)+'</select>';
const field=(label,html,wide=false)=>'<label class="field '+(wide?'wide':'')+'"><span>'+esc(label)+'</span>'+html+'</label>';
const input=(n,v='',type='text',extra='')=>'<input name="'+n+'" type="'+type+'" value="'+esc(v)+'" '+extra+'>';
const area=(n,v,rows=3,ph='')=>'<textarea name="'+n+'" rows="'+rows+'" maxlength="6000" placeholder="'+esc(ph)+'">'+esc(v)+'</textarea>';
const submit=(id,t)=>'<button class="btn primary" type="submit" form="'+id+'">'+icon('Check')+esc(t)+'</button>';
function head(){
 $('nav').innerHTML=Object.entries(pages).map(([k,[ic,t]])=>'<a href="#'+k+'" '+(page===k?'class="active" aria-current="page"':'')+'>'+icon(ic)+t+(k==='updates'&&upcoming().length?'<i class="dot"></i>':'')+'</a>').join('');
 const dark=document.documentElement.dataset.theme==='dark';
 $('#accounts').innerHTML=ib('theme',dark?'Light theme':'Dark theme',dark?'Sun':'Moon')+(user?'<button data-action="account" class="ib avatar" aria-label="Google profile">'+esc(user.name.slice(0,1).toUpperCase())+'</button>':'<button data-action="account" class="btn white">'+google+'Sign in</button>');
}
$('#repo').innerHTML=icon('Github')+'Star on GitHub'+icon('Star');
const monthBtn=()=>'<div class="month">'+btn('month',monthName(month)+icon('ChevronDown'),'CalendarDays','plain')+'</div>';
const newButton=()=>btn('new','New post','Plus','primary');
function titlebar(t,actions=''){return '<div class="titleline"><h1>'+t+'<span class="orange">.</span></h1><div class="actions">'+actions+'</div></div>'}
function render(){
 head();
 $('#main').innerHTML=({overview,calendar,strategy,updates,results})[page]();
 if(page==='overview')renderGrid();
 if(page==='calendar')renderCalendar();
 if(page==='results')renderScores();
 document.title=(page==='overview'?'Content Studio':pages[page][1])+' · ZICA Pune';
}
function go(p){if(page===p){render();window.scrollTo(0,0)}else location.hash=p}
function route(){let s=location.hash.slice(1);if(s==='main')return;page=Object.hasOwn(pages,s)?s:'overview';render();window.scrollTo(0,0);$('#main').classList.remove('enter');requestAnimationFrame(()=>$('#main').classList.add('enter'))}
window.addEventListener('hashchange',()=>{closeSheet();route()});
function overview(){
 return titlebar('Content Studio',monthBtn()+newButton())+
 (month==='2027-01'?'<section aria-label="Featured campaign" class="hero"><div class="heroart"></div><div class="herotext"><div class="eyebrow">'+burst+'January campaign</div><h2>Pune, <em>Reimagined</em></h2><p>One city, 31 days of animation, VFX and design.</p>'+btn('campaign','View campaign','Layers','dark')+'</div></section>':'')+
 '<section aria-label="Content library"><div class="sectionline"><h2>Content library <span id="count" class="num"></span></h2>'+toolbar(true)+'</div><div id="matches"></div><div id="library"></div></section>'
}
function toolbar(layout){
 const n=Object.values(filters).filter(Boolean).length;
 return '<div class="tools"><label class="inputbox">'+icon('Search')+'<input type="search" id="search" aria-label="Search content" placeholder="Search content..." value="'+esc(query)+'"></label>'+btn('filter','Filters'+(n?' ('+n+')':''),'SlidersHorizontal','white'+(n?' on':''))+(layout?'<div class="switch" aria-label="Library view">'+ib('grid','Grid view','LayoutGrid','',view==='grid'?'active':'')+ib('list','List view','List','',view==='list'?'active':'')+'</div>':'')+'</div>';
}
const filterPosts=()=>monthPosts().filter(p=>(!filters.format||filters.format===p.format)&&(!filters.status||filters.status===p.status)&&(!filters.series||filters.series===p.pillar)&&(!filters.channel||filters.channel===p.channel)&&(!query.trim()||[p.title,p.body,p.tags,p.hook,p.steps,p.owner,p.notes,p.pillar,p.stories,p.format,p.cta,p.channel,p.status].join(' ').toLowerCase().includes(query.trim().toLowerCase())));
const pill=status=>'<span class="pill s'+states.indexOf(status)+'">'+esc(status)+'</span>';
const badges=p=>'<span class="coverbadge">'+icon(fmIcons[formats.indexOf(p.format)])+esc(p.format)+'</span>';
function artStyles(i){return '--img:url(assets/'+(i<16?'concepts':'projects')+'.webp);--x:'+((i%4)*100/3)+'%;--y:'+(Math.floor((i%16)/4)*100/3)+'%'}
const art=i=>'<div class="art" style="'+artStyles(i)+'"></div>';
const cover=p=>'<div class="cover">'+art(p.art)+badges(p)+'</div>';
const meta=p=>'<div class="meta" title="'+esc(p.channel)+' · India Standard Time">'+(p.channel==='Instagram'?ig:icon(chIcons[channels.indexOf(p.channel)]))+'<span>'+pretty(p.date)+'</span><i class="sep"></i>'+timeFmt(p.time)+'</div>';
const card=(p,i)=>'<article class="card" style="--i:'+Math.min(i,7)+'">'+cover(p)+'<div class="cardTxt">'+meta(p)+'<h3><button class="stretched" data-action="post" data-id="'+p.id+'">'+esc(p.title)+'</button></h3><div class="tail">'+pill(p.status)+ib('actions','Options for '+p.title,'Ellipsis',p.id,'small')+'</div></div></article>';
const empty=(title,description,actions)=>'<div class="panel empty">'+icon('FolderOpen')+'<h3>'+esc(title)+'</h3><p class="muted">'+esc(description)+'</p>'+actions+'</div>';
function renderGrid(){
 const posts=filterPosts();$('#count').textContent=posts.length;
 $('#library').className=posts.length?view:'';
 $('#library').innerHTML=posts.length?posts.map(card).join(''):monthPosts().length?empty('No matches','Try a different title, series or status.',btn('clear','Clear filters','RotateCcw')):empty('Nothing planned for '+monthName(month),'Add a brief or return to the January plan.',newButton()+btn('january','January 2027','CalendarDays'));
 filterTags()
}
function filterTags(){let tags=Object.values(filters).filter(Boolean);$('#matches').innerHTML=tags.length?'<div class="row chips">'+tags.map(t=>'<span class="num">'+esc(t)+'</span>').join('')+btn('clear','Clear filters','X','plain small')+'</div>':''}
function filterSheet(){
 modal('Filter content','<form id="filters" class="fields">'+field('Format',select('format',formats,filters.format,'All formats'))+field('Status',select('status',states,filters.status,'All statuses'))+field('Series',select('series',series,filters.series,'All series'))+field('Channel',select('channel',channels,filters.channel,'All channels'))+'</form>',btn('clear','Clear all','RotateCcw','plain')+submit('filters','Apply filters'))
}
function monthSheet(year=Number(month.slice(0,4))){
 let tiles=Array.from({length:12},(_,i)=>{let m=year+'-'+pad(i+1);return '<button class="tile '+(m===month?'selected':'')+'" data-action="setmonth" data-id="'+m+'">'+dateFmt(m+'-01',{month:'short'})+'</button>'}).join('');
 modal('Choose a month','<div class="row apart">'+ib('year','Previous year','ChevronLeft',year-1)+'<strong>'+year+'</strong>'+ib('year','Next year','ChevronRight',year+1)+'</div><div class="months">'+tiles+'</div>',btn('january','January 2027','CalendarDays','white')+btn('today','This month','','plain'))
}
function calendar(){return titlebar('Calendar',monthBtn()+newButton())+'<div class="sectionline"><div class="row">'+ib('prev','Previous month','ChevronLeft','','white')+ib('next','Next month','ChevronRight','','white')+'<h3>'+monthName(month)+'</h3><span class="muted">· IST</span></div>'+toolbar(false)+'</div><div id="matches"></div><div id="calendar"></div><p class="hint">Select a post to open its brief. Choose a day to add a post. Drag a post to a different day to reschedule it.</p>'}
function renderCalendar(){
 let start=new Date(month+'-01T12:00:00'),offset=(start.getDay()+6)%7;let total=new Date(start.getFullYear(),start.getMonth()+1,0).getDate();let posts=filterPosts();
 let days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<div class="weekday">'+x+'</div>').join('');
 for(let j=1-offset;j<=Math.ceil((total+offset)/7)*7-offset;j++){
  let d=new Date(start);d.setDate(j);let ds=iso(d),item=posts.filter(p=>p.date===ds);
  let notes=data.updates.filter(u=>!u.done&&u.date===ds);
  days+='<div class="day '+(j<1||j>total?'remote':'')+(ds===today()?' now':'')+'" data-day="'+ds+'"><button class="datebtn" data-action="new" data-id="'+ds+'" aria-label="New post on '+longDate(ds)+'"><span>'+d.getDate()+'</span>'+icon('Plus')+'</button>'+
  item.map(p=>'<button class="daypost fmt'+formats.indexOf(p.format)+'" data-action="post" data-id="'+p.id+'" draggable="true"><span>'+icon(fmIcons[formats.indexOf(p.format)])+timeFmt(p.time)+'</span>'+esc(p.title)+'</button>').join('')+
  notes.map(n=>'<button class="daynote" data-action="update" data-id="'+n.id+'">'+icon('Bell')+esc(n.title)+'</button>').join('')+'</div>'
 }
 $('#calendar').innerHTML='<div class="calgrid panel">'+days+'</div>';filterTags()
}
function chooseMonth(m){month=m;closeSheet();render()}
let dragged='';
document.addEventListener('dragstart',e=>{let n=e.target.closest('.daypost');if(n){dragged=n.dataset.id;e.dataTransfer.setData('text/plain',dragged)}});
document.addEventListener('dragover',e=>{let n=e.target.closest('.day');if(n&&dragged){e.preventDefault();n.classList.add('drop')}});
document.addEventListener('dragleave',e=>e.target.closest('.day')?.classList.remove('drop'));
document.addEventListener('dragend',()=>{dragged='';document.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'))});
document.addEventListener('drop',e=>{let d=e.target.closest('.day')?.dataset.day,p=getPost(dragged);if(d&&p){e.preventDefault();if(d!==p.date){p.date=d;month=d.slice(0,7);changed('Rescheduled to '+pretty(d))}}});

const segments=(s)=>s.split('\n').filter(t=>t.trim()).map(t=>'<li>'+esc(t)+'</li>').join('');
const caption=p=>[p.body,p.cta,p.tags].filter(Boolean).join('\n\n');
const block=(title,html,action='')=>'<section class="block"><div class="row apart"><h3>'+esc(title)+'</h3>'+action+'</div>'+html+'</section>';
const paragraph=s=>'<p class="pre">'+esc(s)+'</p>';
function detail(id){
 let p=getPost(id);if(!p)return;
 const content=cover(p)+'<p class="fieldhint">Concept cover · AI illustration for planning</p>'+
 '<div class="row apart">'+meta(p)+'<div class="row">'+pill(p.status)+ib('actions','Post options','Ellipsis',id,'white small')+'</div></div>'+
 '<div class="meta">'+esc(p.channel)+' · IST · '+esc(p.owner)+'</div>'+
 (p.url?'<p class="assetlink"><a target="_blank" rel="noopener noreferrer" href="'+esc(p.url)+'">'+icon('Link')+' Open production asset</a></p>':'')+
 (p.hook?block('Opening hook','<blockquote>'+esc(p.hook)+'</blockquote>'):'')+
 (p.steps?block(p.format==='Carousel'?'Slide plan':'Production plan','<ol class="beats">'+segments(p.steps)+'</ol>'):'')+
 (caption(p)?block('Caption & call to action',paragraph(caption(p)),btn('caption','Copy caption','Copy','small white',id)):'')+
 (p.stories?block('Instagram Stories','<ol class="beats">'+segments(p.stories)+'</ol>'):'')+
 (p.extra?block('Channel adaptation',paragraph(p.extra)):'')+
 (p.notes?block('Production notes',paragraph(p.notes)):'')+
 '<div class="checknote">'+icon('CircleCheck')+'<span>Check credits, permissions, captions and final assets before posting.</span></div>';
 modal(p.title,content,btn('metrics','Log results','ChartColumn','white',id)+btn('edit','Edit post','Pencil','primary',id),'drawer',esc(p.pillar)+' · '+p.format);
}
function actions(id){
 let p=getPost(id);
 const choices=[['post','BookOpen','Open brief'],['edit','Pencil','Edit post'],['duplicate','CopyPlus','Duplicate post'],['caption','Copy','Copy caption'],['metrics','ChartColumn','Log results'],['delete','Trash2','Delete post']];
 modal(p.title,'<div class="choices">'+choices.map(([a,i,t])=>btn(a,t,i,'choice '+(a==='delete'?'warn':''),id)).join('')+'</div><div class="block"><form class="row" id="statusChange" data-id="'+id+'">'+field('Post status',select('status',states,p.status))+submit('statusChange','Update')+'</form></div>','','center smallmodal')
}
const inputDate=(date)=>input('date',date,'date','min="1900-01-01" max="2199-12-31" required');
function postForm(id='',day='',duplicate=false){
 let p=id?getPost(id):{date:day||(today().startsWith(month)?today():month+'-01'),time:'18:00',format:formats[0],status:states[0],channel:channels[0],pillar:series[0],art:0};
 if(duplicate){p={...p,status:states[0],title:p.title+' (copy)'};id=''}
 const form='<form id="postForm" data-guard data-id="'+id+'"><div class="fields">'+
 field('Post title',input('title',p.title,'text','required maxlength="150" placeholder="Give your post a title" pattern=".*\\S.*"'),true)+
 field('Date',inputDate(p.date))+field('Time · IST',input('time',p.time,'time','required'))+
 field('Format',select('format',formats,p.format))+field('Status',select('status',states,p.status))+
 field('Channel',select('channel',channels,p.channel))+field('Series',select('pillar',series,p.pillar))+
 field('Owner',input('owner',p.owner,'text','maxlength="120" placeholder="Person or team"'))+
 field('Asset link',input('url',p.url,'url','placeholder="https://…" maxlength="2000" pattern="https://.+"'))+
 field('Opening hook',area('hook',p.hook,2),true)+
 field('Shot list or slides · one per line',area('steps',p.steps,5),true)+
 field('Caption',area('body',p.body,4),true)+field('Call to action',area('cta',p.cta,2),true)+
 field('Hashtags',input('tags',p.tags,'text','maxlength="1000"'),true)+field('Story sequence · one frame per line',area('stories',p.stories,3),true)+
 field('Channel adaptation',area('extra',p.extra,3),true)+field('Production notes',area('notes',p.notes,3),true)+'</div>'+
 '<details class="block"><summary>Choose a concept cover</summary><div class="artpicker">'+Array.from({length:32},(_,i)=>'<label><input type="radio" name="art" value="'+i+'" '+(p.art===i?'checked':'')+' aria-label="Cover '+(i+1)+'">'+art(i)+'</label>').join('')+'</div></details></form>';
 modal(id?'Edit post':duplicate?'Duplicate post':'New post',form,btn('close','Cancel','','white')+submit('postForm',id?'Save changes':'Create post'),'drawer','Saved on this browser · Publishing is manual')
}
async function clipboard(value){
 if(!value)return notify('This post has no caption yet.');
 try{await navigator.clipboard.writeText(value);notify('Copied to clipboard')}catch{modal('Copy text',field('Select the text and copy it',area('copy',value,9)),btn('close','Done','','primary'));$('textarea',sheet).select()}
}
function strategy(){
 const [ic,group,title]=playbook[chapter];
 return titlebar('January strategy',btn('playexport','Export playbook','Download')+btn('playedit','Edit section','Pencil','primary'))+
 '<div class="book"><aside class="panel">'+playbook.map(([ico,t],i)=>btn('chapter',esc(t),ico,'choice '+(chapter===i?'selected':''),i)).join('')+'</aside><article class="panel reading"><div class="eyebrow">'+icon(ic)+esc(group)+'</div><h2>'+esc(title)+'</h2>'+
 getChapter(chapter).map(([t,body])=>block(t,paragraph(body),chapter===6&&t.includes('·')?ib('copyreply','Copy reply','Copy',getChapter(chapter).findIndex(v=>v[0]===t)):'')).join('')+
 '<div class="row end block">'+btn('showplan','January calendar','CalendarDays')+'</div></article></div>'
}
const getChapter=i=>data.strategyEdits[i]||playbook[i][3];
function editChapter(){
 modal('Edit '+playbook[chapter][1],'<form id="strategyForm" data-guard class="fields">'+getChapter(chapter).map(([t,body],i)=>field(t,area('s'+i,body,5),true)).join('')+'</form>',btn('close','Cancel','','white')+submit('strategyForm','Save section'),'drawer')
}
const upcoming=()=>byDate(data.updates.filter(n=>!n.done&&n.date>today()));
function updates(){
 const now=today(),current=byDate(data.updates.filter(n=>!n.done&&n.date<=now)).reverse(),later=upcoming(),closed=data.updates.filter(n=>n.done);
 const pending=data.posts.filter(p=>p.status!=='Published'&&p.date+'T'+p.time>=ist().slice(0,16)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5);
 const tabs=[['new','New',current],['upcoming','Upcoming',later],['done','Completed',closed]],notes=tabs.find(v=>v[0]===updateTab)[2];
 return titlebar('Updates',btn('note','New update','Plus','primary'))+'<div class="updategrid"><div><div class="seg">'+tabs.map(([k,t,l])=>btn('uptab',t+' ('+l.length+')','','plain '+(k===updateTab?'active':''),k)).join('')+'</div><div class="notes">'+
 (notes.map(n=>'<article class="panel notice"><div class="row apart"><div class="meta">'+icon('CalendarDays')+longDate(n.date)+'</div><div class="row">'+ib('update','Edit update','Pencil',n.id,'small')+ib('done',n.done?'Reopen':'Mark complete',n.done?'RotateCcw':'CircleCheck',n.id,'small')+'</div></div><h3>'+esc(n.title)+'</h3>'+paragraph(n.body)+'</article>').join('')||empty('You’re up to date','Dated notes move here automatically using Pune time.',btn('note','Add an update','Plus')))+'</div></div><aside><div class="panel"><h3>Next on the calendar</h3>'+
 (pending.map(p=>'<button class="nextPost" data-action="post" data-id="'+p.id+'"><div class="cover">'+art(p.art)+'</div><div>'+esc(p.title)+'<span class="meta">'+pretty(p.date)+' · '+timeFmt(p.time)+'</span></div></button>').join('')||'<p class="hint">No upcoming posts planned.</p>')+'</div><div class="panel"><h3>Recent changes</h3>'+
 (data.log.slice(0,8).map(l=>'<div class="change"><span class="muted">'+pretty(l.date)+'</span>'+esc(l.title)+'</div>').join('')||'<p class="hint">Your saved edits will appear here.</p>')+'</div></aside></div>'
}
function noteForm(id){
 const n=data.updates.find(u=>u.id===id)||{date:today(),title:'',body:''};
 modal(id?'Edit update':'New update','<form class="fields" data-guard id="noteForm" data-id="'+(id||'')+'">'+field('Title',input('title',n.title,'text','required maxlength="140" pattern=".*\\S.*"'),true)+field('Date',inputDate(n.date),true)+field('Details',area('body',n.body,5),true)+'</form><p class="hint">Future notes appear under Upcoming until the selected date in Pune.</p>',id?ib('delnote','Delete update','Trash2',id,'warn')+submit('noteForm','Save update'):btn('close','Cancel','','white')+submit('noteForm','Add update'))
}
const resultLabel=['Reach','Saves','Shares','Enquiries','Visits','Admissions','Spend'];
const number=n=>Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
function results(){return titlebar('Results',monthBtn()+btn('csv','Export CSV','Download'))+'<div id="scores"></div>'}
function renderScores(){
 const posts=monthPosts(),logged=posts.filter(p=>Object.values(p.metrics).some(x=>x!=='')),total=k=>logged.reduce((s,p)=>s+Number(p.metrics[metricNames[k]]||0),0);
 const present=k=>logged.some(p=>p.metrics[metricNames[k]]!=='');
 const paired=logged.filter(p=>p.metrics.Enquiries!==''&&p.metrics['Spend (₹)']!==''),cost=paired.reduce((s,p)=>s+Number(p.metrics['Spend (₹)']),0),enq=paired.reduce((s,p)=>s+Number(p.metrics.Enquiries),0);
 $('#scores').innerHTML='<div class="grid metrics">'+[...resultLabel,'Cost / enquiry'].map((label,k)=>'<div class="panel metric"><div class="muted">'+label+'</div><strong>'+(k===7?(enq?'₹'+number(cost/enq):'—'):present(k)?(k===6?'₹':'')+number(total(k)):'—')+'</strong></div>').join('')+'</div><div class="sectionline"><h2>Post performance</h2><span class="muted">'+logged.length+' of '+posts.length+' with data</span></div>'+
 '<div class="panel tablewrap"><table><thead><tr><th>Post</th>'+resultLabel.map(l=>'<th>'+l+'</th>').join('')+'<th>Edit</th></tr></thead><tbody>'+
 posts.map(p=>'<tr><td><button class="celltitle" data-action="post" data-id="'+p.id+'">'+esc(p.title)+'</button><span class="meta">'+pretty(p.date)+' · '+esc(p.channel)+'</span></td>'+metricNames.map((k,i)=>'<td>'+(p.metrics[k]===''?'—':(i===6?'₹':'')+number(p.metrics[k]))+'</td>').join('')+'<td>'+ib('metrics','Edit results for '+p.title,'Pencil',p.id,'white small')+'</td></tr>').join('')+'</tbody></table></div><p class="hint">Enter actual figures manually. A dash means unreported. Reach is summed across posts and may include repeat viewers. Cost per enquiry uses posts with both spend and enquiry figures.</p>'
}
function metricForm(id){
 const p=getPost(id);
 modal('Log results','<form data-guard id="metricForm" data-id="'+id+'" class="fields">'+metricNames.map((k,i)=>field(k,input('m'+i,p.metrics[k],'number','min="0" max="10000000000" step="'+(i===6?'0.01':'1')+'" placeholder="—"'))).join('')+'</form><p class="hint">Use cumulative figures. Count qualified enquiries and attended visits once, under their original source. Leave unknown values blank.</p>',btn('close','Cancel','','white')+submit('metricForm','Save results'),'center',esc(p.title))
}

function download(name,body,type='text/plain'){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([body],{type}));a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000)
}
function exportCsv(){
 const csv=v=>{let s=String(v??'');return '"'+(/^[\s]*[=+@-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'};
 let names=['date','time','title','channel','format','pillar','owner','status','hook','steps','body','cta','tags','stories','extra','url','notes'];
 let rows=[['Date','Time (IST)','Title','Channel','Format','Series','Owner','Status','Hook','Production','Caption','Call to action','Hashtags','Story frames','Adaptation','Asset link','Notes',...metricNames],...monthPosts().map(p=>[...names.map(k=>p[k]),...metricNames.map(k=>p.metrics[k])])];
 download('ZICA-'+month+'.csv','\ufeff'+rows.map(r=>r.map(csv).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function exportPlaybook(){
 download('ZICA-January-2027-Playbook.md','# ZICA Pune · January 2027\n\n'+playbook.map((chapter,i)=>'## '+chapter[2]+'\n\n'+getChapter(i).map(([t,v])=>'### '+t+'\n\n'+v).join('\n\n')).join('\n\n'),'text/markdown')
}
function backups(){
 modal('Backups & export','<p class="muted">Your changes stay in this browser. Download a full backup to move your workspace to another browser or device. Store the file privately.</p><div class="choices block">'+btn('json','Download full backup','Download','choice')+btn('restore','Restore from backup','Upload','choice')+btn('csv','Export '+monthName(month)+' as CSV','FileText','choice')+btn('playexport','Export January playbook','BookOpen','choice')+'</div>','','center')
}
function validate(d){
 const fail=()=>{throw Error('Invalid backup')},str=(v,m=6000)=>{if(typeof v!=='string'||v.length>m)fail();return v};
 const ident=i=>{if(!/^[a-zA-Z0-9-]{1,64}$/.test(str(i)))fail();return i};
 const date=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(str(v))||iso(new Date(v+'T12:00:00'))!==v)fail();return v};
 if(!d||d.version!==1||!Array.isArray(d.posts)||!Array.isArray(d.updates)||!Array.isArray(d.log))fail();
 let out={posts:[],updates:[],log:[],strategyEdits:{}},ids=new Set();
 for(let v of d.posts){
  if(ids.has(v.id)||!Number.isInteger(v.art)||v.art<0||v.art>31||!formats.includes(v.format)||!channels.includes(v.channel)||!states.includes(v.status)||!series.includes(v.pillar)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time))fail();
  let p={id:ident(v.id),date:date(v.date),time:str(v.time),art:v.art,metrics:{}};
  for(let k of ['title','channel','format','pillar','owner','status','hook','steps','body','cta','tags','stories','extra','url','notes'])p[k]=str(v[k]);
  if(p.url&&new URL(p.url).protocol!=='https:')fail();
  for(let k of metricNames){let x=str(v.metrics[k],32);if(x!==''&&(!Number.isFinite(+x)||+x<0||+x>1e10))fail();p.metrics[k]=x}
  ids.add(p.id);out.posts.push(p)
 }
 for(let v of d.updates){if(ids.has(v.id))fail();ids.add(v.id);out.updates.push({id:ident(v.id),date:date(v.date),title:str(v.title),body:str(v.body),done:!!v.done})}
 out.log=d.log.slice(0,60).map(l=>({date:date(l.date),title:str(l.title),id:ident(l.id)}));
 playbook.forEach((ch,i)=>{if(d.strategyEdits?.[i])out.strategyEdits[i]=ch[3].map(([t],j)=>[t,str(d.strategyEdits[i][j][1])])});
 return out
}
$('#importfile').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';
 try{if(f.size>4500000)throw Error('Size');let restored=validate(JSON.parse(await f.text()));
 if(await confirmBox('Restore this backup?',restored.posts.length+' posts and '+restored.updates.length+' updates will replace this local workspace. Download a backup first if you want to keep the current version.','Restore',true)){
 const old=data;data=restored;if(!save()){data=old;return}month=data.posts[0]?.date.slice(0,7)||'2027-01';resetFilters();changed('Workspace restored')
 }}catch{notify('Choose a valid ZICA Studio JSON backup under 4.5 MB.')}
};
let signNonce='',loginAttempt=0;
const accountMenu=()=>{
 if(user){modal('Your workspace','<h3>'+esc(user.name)+'</h3><p class="muted">'+esc(user.email)+'</p><p class="hint">This profile stores a separate plan on this browser. Use a backup to move your edits to another device.</p><div class="choices block">'+btn('backup','Backups & export','Download','choice')+btn('signout','Sign out','LogOut','choice')+'</div>');return}
 modal('Sign in to Content Studio','<p class="muted">Use your Google account to keep a separate plan on this browser. Your first sign-in here copies the current guest plan. You can keep working as a guest.</p><div id="gsi" aria-live="polite">Loading Google sign-in…</div><p class="fieldhint">Basic profile and email only. No Gmail inbox access or cloud sync. <a class="textlink" href="privacy.html" target="_blank" rel="noopener">Privacy</a></p>',btn('close','Continue as guest','','white'),'center smallmodal');
 const attempt=++loginAttempt;
 const status=t=>{const n=$('#gsi');if(n&&attempt===loginAttempt)n.innerHTML='<p>'+esc(t)+'</p>'+btn('account','Try again','RefreshCw','small white')};
 const unavailable=()=>status('Google sign-in could not load. Check your connection or use the live GitHub Pages site.');
 const init=()=>{
  const n=$('#gsi');if(!n||attempt!==loginAttempt)return;
  signNonce=uid();
  try{
   const api=window.google.accounts.id;
   api.initialize({client_id:gClient,nonce:signNonce,ux_mode:'popup',auto_select:false,callback:async result=>{
    if(attempt!==loginAttempt||!$('#gsi'))return;
    try{
      const profile=await verifyProfile(result.credential,signNonce);
      if(attempt!==loginAttempt||!$('#gsi'))return;
      sessionStorage.setItem('zica.user',JSON.stringify(profile));user=profile;
      const saved=get(key());if(saved)data=saved;else {data=structuredClone(data);save()}
      signNonce='';resetFilters();closeSheet();render();notify('Signed in · saved on this browser')
    }catch{status('Could not verify this sign-in. Please try again.')}
   }});
   n.innerHTML='';api.renderButton(n,{theme:'outline',size:'large',text:'signin_with',width:Math.min(330,Math.max(215,n.offsetWidth-2))});
  }catch{unavailable()}
 };
 if(window.google?.accounts?.id)init();else{
  const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=init;s.onerror=unavailable;document.head.append(s);
  setTimeout(()=>{if($('#gsi')?.textContent==='Loading Google sign-in…')unavailable()},12000)
 }
};
async function verifyProfile(jwt,nonce){
 const parts=jwt.split('.');if(parts.length!==3||!nonce)throw Error();
 const bytes=v=>Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),a=>a.charCodeAt(0));
 const parse=v=>JSON.parse(new TextDecoder().decode(bytes(v)));
 const h=parse(parts[0]);if(h.alg!=='RS256'||!h.kid)throw Error();
 const jwks=await (await fetch('https://www.googleapis.com/oauth2/v3/certs',{credentials:'omit'})).json();
 const jwk=jwks.keys.find(k=>k.kid===h.kid&&k.use==='sig'&&k.alg==='RS256');if(!jwk)throw Error();
 const pub=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',pub,bytes(parts[2]),new TextEncoder().encode(parts[0]+'.'+parts[1])))throw Error();
 const p=parse(parts[1]);
 if(!['https://accounts.google.com','accounts.google.com'].includes(p.iss)||p.aud!==gClient||p.nonce!==nonce||!p.sub||!p.email_verified||!Number.isFinite(p.exp)||p.exp*1000<=Date.now())throw Error();
 return {sub:p.sub,name:p.name||p.email,email:p.email,exp:p.exp}
}
function logout(){loginAttempt++;sessionStorage.removeItem('zica.user');window.google?.accounts?.id.disableAutoSelect();user=null;data=get(key())||seed();resetFilters();closeSheet();render();notify('Guest workspace opened')}
function resetFilters(){query='';Object.keys(filters).forEach(k=>filters[k]='')}
function restrictMonth(diff){let d=new Date(month+'-01T12:00:00');d.setMonth(d.getMonth()+diff);if(d.getFullYear()>=1900&&d.getFullYear()<2200)chooseMonth(iso(d).slice(0,7))}
const commands={
 theme:()=>{let t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('zica.theme',t)}catch{}head()},
 account:accountMenu,signout:logout,close:requestClose,campaign:()=>{chapter=0;go('strategy')},
 month:()=>monthSheet(),year:id=>monthSheet(Math.max(1900,Math.min(2199,+id))),setmonth:chooseMonth,
 january:()=>chooseMonth('2027-01'),today:()=>chooseMonth(today().slice(0,7)),prev:()=>restrictMonth(-1),next:()=>restrictMonth(1),
 new:id=>postForm('',id),edit:postForm,post:detail,duplicate:id=>postForm(id,'',true),actions,
 caption:id=>clipboard(caption(getPost(id))),filter:filterSheet,clear:()=>{closeSheet();resetFilters();render()},
 delete:async id=>{if(await confirmBox('Delete this post?',getPost(id).title+' and its logged results will be removed from this workspace.','Delete',true)){data.posts=data.posts.filter(p=>p.id!==id);changed('Post deleted')}},
 chapter:id=>{chapter=+id;render();window.scrollTo(0,0)},playedit:editChapter,copyreply:id=>clipboard(getChapter(chapter)[+id][1]),
 showplan:()=>{month='2027-01';resetFilters();go('calendar')},playexport:exportPlaybook,
 uptab:id=>{updateTab=id;render()},note:()=>noteForm(),update:noteForm,
 done:id=>{let n=data.updates.find(u=>u.id===id);n.done=!n.done;changed(n.done?'Update completed':'Update reopened')},
 delnote:async id=>{if(await confirmBox('Delete update?','This removes the note from your updates and calendar.','Delete',true)){data.updates=data.updates.filter(n=>n.id!==id);changed('Update deleted')}},
 metrics:metricForm,backup:backups,csv:exportCsv,restore:()=>$('#importfile').click(),
 json:()=>download('ZICA-Studio-'+today()+'.json',JSON.stringify({version:1,...data},null,2),'application/json')
};
document.addEventListener('click',e=>{
 const node=e.target.closest('[data-action]');if(!node)return;
 const {action,id=''}=node.dataset;
 if(['list','grid'].includes(action)){view=action;try{localStorage.setItem('zica.layout',JSON.stringify(view))}catch{}render();return}
 if(Object.hasOwn(commands,action))commands[action](id)
});
document.addEventListener('submit',e=>{
 const form=e.target,eid=form.dataset.id,values=Object.fromEntries(new FormData(form));e.preventDefault();
 switch(form.id){
 case 'filters':filters=values;closeSheet();render();break;
 case 'statusChange':getPost(eid).status=values.status;changed('Status updated to '+values.status);break;
 case 'postForm':{
  const existing=getPost(eid);
  if(!values.title.trim())return;
  let fresh={...values,title:values.title.trim(),id:eid||uid(),art:Number(values.art),metrics:existing?.metrics||zeroMetrics()};
  if(existing)Object.assign(existing,fresh);else data.posts.push(fresh);
  month=values.date.slice(0,7);if(!filterPosts().includes(existing||fresh))resetFilters();
  changed((existing?'Updated · ':'Created · ')+fresh.title);break
 }
 case 'noteForm':{
  const existing=data.updates.find(u=>u.id===eid);
  if(!values.title.trim())return;
  if(existing)Object.assign(existing,values);else data.updates.push({...values,id:uid(),done:false});
  updateTab=existing?.done?'done':values.date>today()?'upcoming':'new';changed('Saved update · '+values.title);break
 }
 case 'strategyForm':data.strategyEdits[chapter]=playbook[chapter][3].map(([t],i)=>[t,values['s'+i]]);changed('Saved · '+playbook[chapter][1]);break;
 case 'metricForm':{
  let p=getPost(eid);metricNames.forEach((k,i)=>p.metrics[k]=values['m'+i]);changed('Results saved · '+p.title);break
 }
 }
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;page==='calendar'?renderCalendar():renderGrid()}});
let lastDay=today();
setInterval(()=>{if(sheet.open||question.open)return;if(user&&Date.now()>=user.exp*1000){logout();notify('Your Google session ended. Sign in again to reopen that workspace.');return}if(today()!==lastDay||page==='updates'){lastDay=today();render()}},60000);
window.addEventListener('storage',e=>{if(e.key===key()&&e.newValue&&!sheet.open){data=get(key())||data;render()}});
route();

