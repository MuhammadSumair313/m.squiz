
// ===================== STORAGE =====================
function lsGet(k,d) { try{var v=localStorage.getItem('ms_'+k);return v?JSON.parse(v):d;}catch(e){return d;} }
function lsSet(k,v) { try{localStorage.setItem('ms_'+k,JSON.stringify(v));}catch(e){} }
function syncAll() { lsSet('users',users);lsSet('admins',admins);lsSet('subjects',subjects);lsSet('mcqs',mcqs);lsSet('history',history_items); }

// ===================== DATA =====================
var users = lsGet('users',[]);
var admins = lsGet('admins',[
  {id:1,name:'Ali Hassan',username:'admin1',password:'admin123',subject:'Mathematics',active:true,perms:{mcq:true,quiz:true,hist:true,del:true}},
  {id:2,name:'Sara Khan',username:'admin2',password:'admin123',subject:'Science',active:true,perms:{mcq:true,quiz:true,hist:false,del:true}},
  {id:3,name:'Umar Farooq',username:'admin3',password:'admin123',subject:'Computer',active:true,perms:{mcq:true,quiz:false,hist:true,del:true}}
]);
var subjects = lsGet('subjects',[
  {id:1,icon:'🧮',name:'Mathematics',cat:'Mathematics',color:'#2980b9',admin:'admin1'},
  {id:2,icon:'🔬',name:'Science',cat:'Science',color:'#27ae60',admin:'admin2'},
  {id:3,icon:'💻',name:'Computer',cat:'Computer',color:'#8e44ad',admin:'admin3'},
  {id:4,icon:'📖',name:'Urdu',cat:'Other',color:'#e74c3c',admin:'admin1'},
  {id:5,icon:'🏛️',name:'Pakistan Studies',cat:'Pakistan Studies',color:'#f39c12',admin:'admin2'},
  {id:6,icon:'📿',name:'Islamiyat',cat:'Islamiyat',color:'#16a085',admin:'admin1'},
  {id:7,icon:'🌐',name:'English',cat:'English',color:'#e91e8c',admin:'admin2'},
  {id:8,icon:'🌍',name:'General Knowledge',cat:'General Knowledge',color:'#d35400',admin:'admin3'}
]);
var mcqs = lsGet('mcqs',[
  {id:1,subject:'Mathematics',q:'2 × 8 = ?',a:'14',b:'16',c:'18',d:'12',ans:'b',by:'admin1',trash:false},
  {id:2,subject:'Science',q:'Paani ka formula?',a:'H2O',b:'CO2',c:'O2',d:'H2',ans:'a',by:'admin2',trash:false},
  {id:3,subject:'Pakistan Studies',q:'Pakistan ki azadi?',a:'1947',b:'1948',c:'1945',d:'1950',ans:'a',by:'admin2',trash:false},
  {id:4,subject:'Computer',q:'CPU ka matlab?',a:'Central Power Unit',b:'Central Processing Unit',c:'Core Processor',d:'Compute',ans:'b',by:'admin3',trash:false}
]);
var history_items = lsGet('history',[
  {id:1,subject:'Pakistan Studies',section:'Independence',title:'Muslim League',detail:'1906 mein banayi gayi',year:'1906',by:'admin2',trash:false},
  {id:2,subject:'Pakistan Studies',section:'Independence',title:'Pakistan Qiyam',detail:'14 August 1947',year:'1947',by:'admin2',trash:false}
]);

var currentUser=null, curAdmin=null, curSubject=null, nid=100, qList=[], qIdx=0, qScore=0, qDone=false, addQRole='', curCat='all';

// ===================== USER AUTH =====================
function openUserAuth() { document.getElementById('userAuthModal').classList.remove('hidden'); switchAuth('login'); }
function closeAuth() { document.getElementById('userAuthModal').classList.add('hidden'); }
function switchAuth(t) {
  document.getElementById('uLoginSection').classList.toggle('hidden',t!=='login');
  document.getElementById('uSignupSection').classList.toggle('hidden',t!=='signup');
  document.getElementById('tabLogin').classList.toggle('hbtn-red',t==='login');
  document.getElementById('tabSignup').classList.toggle('hbtn-red',t==='signup');
}
function doUserSignup() {
  var n=document.getElementById('uName').value.trim(), e=document.getElementById('uEmail').value.trim(), p=document.getElementById('uPass').value;
  if(!n||!e||!p||p.length<6){alert('Fill all fields properly!');return;}
  if(users.find(u=>u.email===e)){alert('Email already exists!');return;}
  users.push({id:Date.now(),name:n,email:e,password:p});
  syncAll();
  alert('✓ Account created! Login now.');
  switchAuth('login');
}
function doUserLogin() {
  var id=document.getElementById('uLoginId').value.trim(), p=document.getElementById('uLoginPass').value;
  if(!id||!p){alert('Fill all fields!');return;}
  var u=users.find(x=>(x.email===id||x.name===id)&&x.password===p);
  if(!u){alert('Wrong credentials!');return;}
  currentUser=u;
  closeAuth();
  updateHeader();
  alert('✓ Welcome '+u.name+'!');
}
function doLogout() { currentUser=null; updateHeader(); goHome(); }
function updateHeader() {
  var btns=document.getElementById('headerBtns');
  if(currentUser) {
    btns.innerHTML=`<div class="user-info"><div class="user-avatar">${currentUser.name[0].toUpperCase()}</div>${currentUser.name}</div><button class="hbtn hbtn-red" onclick="doLogout()">Logout</button>`;
  } else {
    btns.innerHTML=`<button class="hbtn hbtn-outline" onclick="openUserAuth()">User Login</button><button class="hbtn hbtn-outline" onclick="goLoginAdmin()">Admin</button><button class="hbtn hbtn-red" onclick="goLoginSuper()">Super Admin</button>`;
  }
}

// ===================== ADMIN AUTH =====================
function goLoginAdmin() { document.getElementById('loginPage').classList.remove('hidden');switchTab('admin'); }
function goLoginSuper() { document.getElementById('loginPage').classList.remove('hidden');switchTab('super'); }
function goHome() { document.getElementById('loginPage').classList.add('hidden');document.getElementById('homePage').classList.remove('hidden');renderHome();renderSidebar(); }
function switchTab(t) {
  document.getElementById('superForm').classList.toggle('hidden',t!=='super');
  document.getElementById('adminForm').classList.toggle('hidden',t!=='admin');
  document.getElementById('t-super').classList.toggle('on',t==='super');
  document.getElementById('t-admin').classList.toggle('on',t==='admin');
}
function doSuperLogin() {
  var u=document.getElementById('su').value, p=document.getElementById('su_pass').value;
  if(u==='superadmin'&&p==='1234s@'){
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('superPage').classList.remove('hidden');
    sGo('dash');
  }else{alert('Wrong!');}
}
function doAdminLogin() {
  var u=document.getElementById('au').value, p=document.getElementById('ap').value;
  var f=admins.find(a=>a.username===u&&a.password===p&&a.active);
  if(f){
    curAdmin=f;
    document.getElementById('adminPill').textContent='🛡️ '+f.subject+' Admin';
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('adminPage').classList.remove('hidden');
    aGo('dash');
  }else{alert('Wrong!');}
}
function logoutAdmin() { curAdmin=null;document.getElementById('superPage').classList.add('hidden');document.getElementById('adminPage').classList.add('hidden');goHome(); }

// ===================== HOME =====================
function getQCount(s) { return mcqs.filter(q=>q.subject===s&&!q.trash).length; }
function renderHome(c) {
  c=c||curCat;curCat=c;
  document.getElementById('hTotalQ').textContent=mcqs.filter(q=>!q.trash).length;
  document.getElementById('hTotalS').textContent=subjects.length;
  var f=c==='all'?subjects:subjects.filter(s=>s.cat===c);
  document.getElementById('catLabel').textContent=c==='all'?'Tamam':c;
  var g=document.getElementById('subjectsGrid');
  g.innerHTML=f.map(s=>{
    var qc=getQCount(s.name);
    return `<div class="subj-card"><div class="card-top-bar" style="background:${s.color}"></div>
      <div class="card-body"><div class="card-icon">${s.icon}</div><div class="card-title">${s.name}</div>
      <div class="card-count">${qc} MCQs</div><div class="card-footer"><span class="cat-tag" style="background:${s.color}22;color:${s.color}">${s.cat}</span>
      <div class="card-btns">${qc>0?`<button class="mini-btn mcq-btn" onclick="openMCQ('${s.name}','${s.icon}')">MCQs</button><button class="mini-btn quiz-btn" onclick="startQuiz('${s.name}')">Quiz</button>`:''}</div></div></div></div>`;
  }).join('');
}
function renderSidebar() {
  var cats=[{k:'all',l:'All',i:'🗂️'},{k:'General Knowledge',l:'General Knowledge',i:'🌍'},{k:'Pakistan Studies',l:'Pakistan Studies',i:'🏛️'},{k:'Islamiyat',l:'Islamiyat',i:'📿'},{k:'English',l:'English',i:'🌐'},{k:'Computer',l:'Computer',i:'💻'},{k:'Mathematics',l:'Mathematics',i:'🧮'},{k:'Science',l:'Science',i:'🔬'},{k:'Current Affairs',l:'Current Affairs',i:'📰'}];
  document.getElementById('catList').innerHTML=cats.map(c=>{var cnt=c.k==='all'?subjects.length:subjects.filter(s=>s.cat===c.k).length;return `<div class="cat-item${c.k===curCat?' active':''}" onclick="filterCat('${c.k}',this)"><span class="cat-ico">${c.i}</span>${c.l}<span class="cat-count">${cnt}</span></div>`;}).join('');
}
function filterCat(c,e) { curCat=c;renderHome(c);renderSidebar(); }
function scrollDown() { document.getElementById('mainLayout').scrollIntoView({behavior:'smooth'}); }
function openMCQ(s,i) {
  curSubject=s;
  document.getElementById('subjectsView').classList.add('hidden');
  document.getElementById('mcqListView').classList.remove('hidden');
  document.getElementById('mlpTitle').textContent=i+' '+s;
  document.getElementById('mlpActions').innerHTML=`<button class="action-tab mcq-tab active">📝 MCQs</button><button class="action-tab quiz-tab" onclick="startQuiz('${s}')">🎯 Quiz</button>`;
  renderMCQList(s);
}
function renderMCQList(s) {
  var l=mcqs.filter(q=>q.subject===s&&!q.trash);
  var c=document.getElementById('mlpContent');
  if(!l.length){c.innerHTML='<div style="padding:30px;text-align:center;color:var(--muted)">No MCQs</div>';return;}
  c.innerHTML=l.map((q,i)=>`<div class="mcq-item"><div class="mcq-q"><span>Q.${i+1}</span>${q.q}</div><div class="mcq-options">${['a','b','c','d'].map(o=>`<div class="mcq-opt${q.ans===o?' correct':''}"><div class="opt-letter">${o.toUpperCase()}</div><span>${q[o]}</span>${q.ans===o?'<span class="chk">✓</span>':''}</div>`).join('')}</div></div>`).join('');
}
function backToSubjects() { document.getElementById('subjectsView').classList.remove('hidden');document.getElementById('mcqListView').classList.add('hidden'); }

// ===================== QUIZ =====================
function startMixQuiz() {
  var all=mcqs.filter(q=>!q.trash);
  if(!all.length){alert('No MCQs!');return;}
  qList=all.sort(()=>Math.random()-.5).slice(0,10);
  qIdx=0;qScore=0;
  document.getElementById('qmTitle').textContent='🎯 Mixed Quiz';
  document.getElementById('quizOverlay').classList.remove('hidden');
  showQ();
}
function startQuiz(s) {
  var l=mcqs.filter(q=>q.subject===s&&!q.trash);
  if(!l.length){alert('No MCQs!');return;}
  qList=l.sort(()=>Math.random()-.5).slice(0,Math.min(l.length,10));
  qIdx=0;qScore=0;
  document.getElementById('qmTitle').textContent=s+' Quiz';
  document.getElementById('quizOverlay').classList.remove('hidden');
  showQ();
}
function showQ() {
  var q=qList[qIdx];
  document.getElementById('qmProg').style.width=(qIdx/qList.length*100)+'%';
  document.getElementById('qmBody').innerHTML=`<div class="qm-num">Q ${qIdx+1} / ${qList.length}</div><div class="qm-q">${q.q}</div><div class="qm-opts">${['a','b','c','d'].map(o=>`<button class="qm-opt" id="qo-${o}" onclick="ansQ('${o}')"><div class="qm-opt-letter">${o.toUpperCase()}</div>${q[o]}</button>`).join('')}</div>`;
  qDone=false;
}
function ansQ(c) {
  if(qDone)return;qDone=true;
  var q=qList[qIdx];
  if(c===q.ans)qScore++;
  ['a','b','c','d'].forEach(o=>{
    var b=document.getElementById('qo-'+o);
    if(o===q.ans)b.classList.add('correct');
    else if(o===c)b.classList.add('wrong');
  });
  setTimeout(()=>{qIdx++;qIdx<qList.length?showQ():showResult();},1300);
}
function showResult() {
  var pct=Math.round(qScore/qList.length*100);
  document.getElementById('qmProg').style.width='100%';
  document.getElementById('qmBody').innerHTML=`<div class="result-box"><div class="result-score">${qScore}/${qList.length}</div><div class="result-pct-bar"><div class="result-pct-fill" style="width:${pct}%"></div></div><div class="result-msg">${pct}% - ${pct>=80?'Excellent!':pct>=60?'Good!':pct>=40?'Fair':'Try Again'}</div><button class="result-btn" onclick="closeQuiz()">Close</button></div>`;
}
function closeQuiz() { document.getElementById('quizOverlay').classList.add('hidden'); }

// ===================== SUPER ADMIN =====================
function sGo(s) {
  ['dash','admins','subjects','mcqs','history','trash'].forEach(x=>{
    document.getElementById('sp-'+x).classList.add('hidden');
    document.getElementById('sn-'+x).classList.remove('on');
  });
  document.getElementById('sp-'+s).classList.remove('hidden');
  document.getElementById('sn-'+s).classList.add('on');
  if(s==='dash'){
    document.getElementById('sd-q').textContent=mcqs.filter(q=>!q.trash).length;
    document.getElementById('sd-s').textContent=subjects.length;
    document.getElementById('sd-a').textContent=admins.length;
    document.getElementById('sd-t').textContent=mcqs.filter(q=>q.trash).length+history_items.filter(h=>h.trash).length;
  }
  if(s==='admins'){
    document.getElementById('adminTBody').innerHTML=admins.map(a=>`<tr><td>${a.name}</td><td>${a.username}</td><td>${a.subject}</td><td><span class="pill pill-green">${a.active?'Active':'Inactive'}</span></td><td><button class="ab ab-trash" onclick="delAdmin(${a.id})">Delete</button></td></tr>`).join('');
  }
  if(s==='subjects'){
    document.getElementById('subjTBody').innerHTML=subjects.map(s=>`<tr><td>${s.icon}</td><td>${s.name}</td><td>${s.cat}</td><td>${getQCount(s.name)}</td><td><button class="ab ab-del" onclick="delSubject(${s.id})">Delete</button></td></tr>`).join('');
  }
  if(s==='mcqs'){
    document.getElementById('mcqTBody').innerHTML=mcqs.filter(q=>!q.trash).map(q=>`<tr><td style="max-width:240px">${q.q}</td><td><span class="pill pill-blue">${q.subject}</span></td><td>${q.by}</td><td><button class="ab ab-trash" onclick="toTrash('mcq',${q.id})">Trash</button></td></tr>`).join('');
  }
  if(s==='history'){
    document.getElementById('histTBody').innerHTML=history_items.filter(h=>!h.trash).map(h=>`<tr><td>${h.title}</td><td>${h.subject}</td><td>${h.year}</td><td><button class="ab ab-trash" onclick="toTrash('hist',${h.id})">Trash</button></td></tr>`).join('');
  }
  if(s==='trash'){
    var tm=mcqs.filter(q=>q.trash).map(q=>({...q,type:'mcq',label:q.q}));
    var th=history_items.filter(h=>h.trash).map(h=>({...h,type:'hist',label:h.title}));
    document.getElementById('trashTBody').innerHTML=[...tm,...th].map(i=>`<tr><td>${i.label}</td><td><span class="pill ${i.type==='mcq'?'pill-blue':'pill-orange'}">${i.type==='mcq'?'MCQ':'History'}</span></td><td><button class="ab ab-restore" onclick="restore('${i.type}',${i.id})">Restore</button><button class="ab ab-del" onclick="permDel('${i.type}',${i.id})">Delete</button></td></tr>`).join('');
  }
}
function delAdmin(id) { admins=admins.filter(x=>x.id!==id);syncAll();sGo('admins'); }
function delSubject(id) { subjects=subjects.filter(x=>x.id!==id);syncAll();sGo('subjects'); }
function toTrash(t,id) { if(t==='mcq'){mcqs.find(x=>x.id===id).trash=true;}else{history_items.find(x=>x.id===id).trash=true;}syncAll();sGo('trash'); }
function restore(t,id) { if(t==='mcq'){mcqs.find(x=>x.id===id).trash=false;}else{history_items.find(x=>x.id===id).trash=false;}syncAll();sGo('trash'); }
function permDel(t,id) { if(t==='mcq'){mcqs=mcqs.filter(x=>x.id!==id);}else{history_items=history_items.filter(x=>x.id!==id);}syncAll();sGo('trash'); }

// ===================== ADMIN PANEL =====================
function aGo(s) {
  ['dash','mcqs','history','trash'].forEach(x=>{
    document.getElementById('ap-'+x).classList.add('hidden');
    document.getElementById('an-'+x).classList.remove('on');
  });
  document.getElementById('ap-'+s).classList.remove('hidden');
  document.getElementById('an-'+s).classList.add('on');
  if(s==='dash'){
    document.getElementById('adminNotice').innerHTML=`${curAdmin.name} — ${curAdmin.subject}`;
    document.getElementById('ad-q').textContent=mcqs.filter(q=>q.subject===curAdmin.subject&&!q.trash).length;
    document.getElementById('ad-h').textContent=history_items.filter(h=>h.subject===curAdmin.subject&&!h.trash).length;
    document.getElementById('ad-t').textContent=mcqs.filter(q=>q.by===curAdmin.username&&q.trash).length;
  }
  if(s==='mcqs'){
    var hasPerm=curAdmin.perms.mcq;
    document.getElementById('addMcqBtn').classList.toggle('hidden',!hasPerm);
    document.getElementById('aMcqNoAccess').classList.toggle('hidden',hasPerm);
    document.getElementById('aMcqTable').classList.toggle('hidden',!hasPerm);
    if(hasPerm){
      var myQ=mcqs.filter(q=>q.subject===curAdmin.subject&&!q.trash);
      document.getElementById('aMcqBody').innerHTML=myQ.length?myQ.map(q=>`<tr><td>${q.q}</td><td>${q.a}/${q.b}/${q.c}/${q.d}</td><td><button class="ab ab-trash" onclick="adminTrash('mcq',${q.id})">Trash</button></td></tr>`).join(''):'<tr><td colspan="3" style="text-align:center;padding:20px">No MCQs</td></tr>';
    }
  }
  if(s==='history'){
    var hasPerm=curAdmin.perms.hist;
    document.getElementById('addHistBtn').classList.toggle('hidden',!hasPerm);
    document.getElementById('aHistNoAccess').classList.toggle('hidden',hasPerm);
    document.getElementById('aHistTable').classList.toggle('hidden',!hasPerm);
    if(hasPerm){
      var myH=history_items.filter(h=>h.subject===curAdmin.subject&&!h.trash);
      document.getElementById('aHistBody').innerHTML=myH.length?myH.map(h=>`<tr><td>${h.title}</td><td>${h.year}</td><td><button class="ab ab-trash" onclick="adminTrash('hist',${h.id})">Trash</button></td></tr>`).join(''):'<tr><td colspan="3" style="text-align:center;padding:20px">No History</td></tr>';
    }
  }
  if(s==='trash'){
    var tm=mcqs.filter(q=>q.by===curAdmin.username&&q.trash).map(q=>({...q,type:'mcq',label:q.q}));
    var th=history_items.filter(h=>h.by===curAdmin.username&&h.trash).map(h=>({...h,type:'hist',label:h.title}));
    document.getElementById('aTrashBody').innerHTML=[...tm,...th].map(i=>`<tr><td>${i.label}</td><td><span class="pill ${i.type==='mcq'?'pill-blue':'pill-orange'}">${i.type}</span></td><td><button class="ab ab-restore" onclick="adminRestore('${i.type}',${i.id})">Restore</button></td></tr>`).join('');
  }
}
function adminTrash(t,id) { if(t==='mcq'){mcqs.find(x=>x.id===id).trash=true;}else{history_items.find(x=>x.id===id).trash=true;}syncAll();aGo('trash'); }
function adminRestore(t,id) { if(t==='mcq'){mcqs.find(x=>x.id===id).trash=false;}else{history_items.find(x=>x.id===id).trash=false;}syncAll();aGo('trash'); }

// ===================== MODALS =====================
function populateSubjSelect(id) { document.getElementById(id).innerHTML=subjects.map(s=>`<option value="${s.name}">${s.name}</option>`).join(''); }
function openM(m,r) {
  if(m==='addAdmin')populateSubjSelect('na-subj');
  if(m==='addMCQ'){
    addQRole=r||'super';
    var s=document.getElementById('mq-subj'),f=document.getElementById('mq-subj-fixed');
    if(r==='super'){populateSubjSelect('mq-subj');s.style.display='block';f.style.display='none';}
    else{s.style.display='none';f.style.display='block';f.textContent=curAdmin.subject;}
  }
  if(m==='addHistory'){
    addQRole=r||'super';
    var s2=document.getElementById('hi-subj'),f2=document.getElementById('hi-subj-fixed');
    if(r==='super'){populateSubjSelect('hi-subj');s2.style.display='block';f2.style.display='none';}
    else{s2.style.display='none';f2.style.display='block';f2.textContent=curAdmin.subject;}
  }
  document.getElementById('m-'+m).classList.remove('hidden');
}
function closeM(m) { document.getElementById('m-'+m).classList.add('hidden'); }
function doAddAdmin() {
  var n=document.getElementById('na-name').value,u=document.getElementById('na-user').value,p=document.getElementById('na-pass').value,s=document.getElementById('na-subj').value;
  if(!n||!u||!p){alert('Fill all!');return;}
  admins.push({id:nid++,name:n,username:u,password:p,subject:s,active:true,perms:{mcq:document.getElementById('p-mcq').checked,quiz:document.getElementById('p-quiz').checked,hist:document.getElementById('p-hist').checked,del:document.getElementById('p-del').checked}});
  syncAll();closeM('addAdmin');sGo('admins');alert('✓ Added');
}
function doAddSubject() {
  var i=document.getElementById('ns-icon').value||'📚',n=document.getElementById('ns-name').value,c=document.getElementById('ns-cat').value,col=document.getElementById('ns-color').value;
  if(!n){alert('Fill!');return;}
  subjects.push({id:nid++,icon:i,name:n,cat:c,color:col,admin:''});
  syncAll();closeM('addSubject');sGo('subjects');renderHome();renderSidebar();
}
function doAddMCQ() {
  var s=addQRole==='admin'?curAdmin.subject:document.getElementById('mq-subj').value,q=document.getElementById('mq-q').value,a=document.getElementById('mq-a').value,b=document.getElementById('mq-b').value,c=document.getElementById('mq-c').value,d=document.getElementById('mq-d').value,ans=document.getElementById('mq-ans').value;
  if(!q||!a||!b||!c||!d){alert('Fill all!');return;}
  mcqs.push({id:nid++,subject:s,q,a,b,c,d,ans,by:addQRole==='admin'?curAdmin.username:'superadmin',trash:false});
  syncAll();closeM('addMCQ');addQRole==='super'?sGo('mcqs'):aGo('mcqs');alert('✓ Added');
}
function doAddHistory() {
  var s=addQRole==='admin'?curAdmin.subject:document.getElementById('hi-subj').value,sec=document.getElementById('hi-section').value,t=document.getElementById('hi-title').value,d=document.getElementById('hi-detail').value,y=document.getElementById('hi-year').value;
  if(!t||!sec){alert('Fill!');return;}
  history_items.push({id:nid++,subject:s,section:sec,title:t,detail:d,year:y,by:addQRole==='admin'?curAdmin.username:'superadmin',trash:false});
  syncAll();closeM('addHistory');addQRole==='super'?sGo('history'):aGo('history');alert('✓ Added');
}

// ===================== INIT =====================
updateHeader();renderHome();renderSidebar();
