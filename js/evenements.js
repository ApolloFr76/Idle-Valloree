/* Événements : clics (data-a), clavier, souris. */
/* ================= Événements ================= */
document.addEventListener("pointerdown",e=>{if(forge&&!forge.done&&e.button===0&&e.target.closest('[data-a="forgeHit"]')){e.preventDefault();forgeStrike()}
  /* mini-jeux : bûcheron (coup), pêche (ferrer puis maintenir) */
  if(mg&&!mg.done&&e.button===0){if(mg.pid==="bucheron"&&e.target.closest('[data-a="mgHit"]')){e.preventDefault();logHit()}
    if(mg.pid==="pecheur"&&e.target.closest(".fishw")){e.preventDefault();if(mg.st==="reel")fishHold(true);else fishHook()}}},true);
document.addEventListener("pointerup",()=>fishHold(false));document.addEventListener("pointercancel",()=>fishHold(false));
document.addEventListener("keyup",e=>{if(e.key===" ")fishHold(false)});
document.addEventListener("click",e=>{ptrDown=false;
  const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
  if(a==="auto")return;
  switch(a){
    case"pick":pick=b.dataset.k;S.name=$("heroName").value;showCreate();clsFicheShow();break;
    case"start":{S.cls=pick;S.name=($("heroName").value||"Aventurier").trim().slice(0,20)||"Aventurier";S.hp=stats().maxHp;$("ov").hidden=true;log(`Bienvenue, ${esc(S.name)}. La Prairie des Clochettes vous attend.`,"g");boot2();save();if(!S.tutoDone)setTimeout(tutoStart,400);break}
    case"closeOv":$("ov").hidden=true;break;
    case"syncInfo":otab="save";S.tab="opts";UI.open(true);renderPanel(true);break;
    case"updates":showUpdates();break;
    case"pickup":takePk();break;
    case"mode":startMode(b.dataset.m,b.dataset.z!=null?+b.dataset.z:null);renderPanel();break;
    case"craftBkey":craftBkey(+b.dataset.z);if(bkeyPop!=null)bkeyDraw();renderPanel();break;
    case"autoTog":{const k=b.dataset.k;if(!AUTOS.some(a=>a[0]===k))break;S.opt[k]=!S.opt[k];mbSig="";drawModeBar();renderPanel();toast(`${AUTOS.find(a=>a[0]===k)[2]} auto : ${S.opt[k]?"activé":"désactivé"}`,1);break}
    case"bkeyOpen":bkeyPop=+b.dataset.z;bkeyDraw();break;
    case"bkeyClose":bkeyPop=null;$("ov").hidden=true;break;
    case"quit":endMode(false,"abandon");break;
    case"otabP":otabP=b.dataset.t;renderPanel(true);break;
    case"arbSel":{const id=b.dataset.id,t=Date.now();if(arbSel===id&&t-arbClickT<450){arbBuy(id);arbClickT=0}else arbClickT=t;arbSel=id;renderPanel(true);break}
    case"arbBuy":arbBuy(b.dataset.id);renderPanel(true);break;
    case"wmGo":goZone(+b.dataset.i);break;
    case"arbEchoMax":arbEchoMax();renderPanel(true);break;
    case"arbLeave":arbLeave(b.dataset.k);renderPanel(true);break;
    case"prestAsk":if(!S.opt.confirmPrest){doPrestige();break}prestConfirm=true;renderPanel();break;
    case"prestNo":prestConfirm=false;renderPanel();break;
    case"prestYes":prestConfirm=false;doPrestige();break;
    case"ctab":ctab=b.dataset.t;renderPanel();break;
    case"pfC":{const c=CADRE_ID[b.dataset.k];if(cadreOk(c)){profS().c=c[0];dirty=true}renderPanel(true);break}
    case"pfE":profS().e=b.dataset.k;dirty=true;renderPanel(true);break;
    case"clsSwap":{swapCls(b.dataset.k);clsView=S.cls;renderPanel(true);break}
    case"clsView":{clsView=b.dataset.k;renderPanel(true);clsFicheShow();break}
    case"goalsToggle":S.opt.goalsOpen=!S.opt.goalsOpen;goalSig="";drawGoals();break;
    case"tutoNext":tutoI++;tutoDraw();break;
    case"tutoPrev":tutoI=Math.max(0,tutoI-1);tutoDraw();break;
    case"tutoSkip":tutoEnd();break;
    case"tutoReplay":tutoStart();break;
    case"unlReplay":if(tabOpen(b.dataset.t))tutoRun(unlTour(b.dataset.t),"unl");break;
    case"help":S.tab="opts";otab="aide";UI.open(true);renderPanel();break;
    case"tipOk":closeTip();break;
    case"tipGo":{const t=tipShown;if(t&&t.tab){S.tab=t.tab;UI.open(true);renderPanel()}closeTip();break}
    case"tipsReset":S.tips={};tipQ=[];toast("Les conseils réapparaîtront au fil du jeu",1);break;
    case"otab":otab=b.dataset.t;bkArm=-1;renderPanel();break;
    case"optSet":{const k=b.dataset.k,v=b.dataset.v;S.opt[k]=isNaN(+v)?v:+v;applyOpts();renderPanel();break}
    case"optDefault":S.opt=Object.assign({},OPT_DEF);applyOpts();toast("Réglages par défaut rétablis",1);renderPanel();break;
    case"code":{const i=$("codeBox");useCode(i&&i.value);if(i)i.value="";break}
    case"accCreate":case"accLogin":case"accLogout":case"accPush":case"accUseRemote":case"accUseLocal":case"accRecover":case"accGenRec":case"accCopyRec":case"accOptMode":COMPTE.act(a,b);break;
    case"rkTab":case"rkRefresh":case"rkView":case"rkCard":RANG.act(a,b);break;
    case"accTab":case"accEye":case"accNew":case"accNewNo":case"accNewYes":case"accRetry":case"accGo":case"accHome":case"accDismissMig":case"accExportOld":ACCUEIL.act(a,b);break;
    case"saveNow":save();lastSave=Date.now();toast("Partie enregistrée",1);break;
    case"pause":setPause(!paused);break;
    case"forgeHit":break; /* géré au pointerdown, plus précis */
    case"mgStart":case"mgAgain":if(mg&&mg.done)mg=null;mgStart(b.dataset.p);if(!mg){$("ov").hidden=true;toast(`Encore ${mgCdLeft(b.dataset.p)} s avant de rejouer`,1);renderPanel()}break;
    case"mgClose":mgClose();break;
    case"mgQuit":mgClose();break;
    case"mgCell":mgCell(+b.dataset.i);break;
    case"mgHit":case"mgHold":break; /* gérés au pointerdown */
    case"fishDex":mg=null;$("ov").hidden=true;S.tab="coll";ctab="fish";UI.open(true);renderPanel();break;
    case"eatFish":eatFish(b.dataset.r);break;
    case"forgeSkip":forgeFinish(true);break;
    case"forgeClose":$("ov").hidden=true;forge=null;renderPanel();break;
    case"drink":drink(b.dataset.r,false);renderPanel();break;
    case"brew":brew(b.dataset.r,b.dataset.n==="max"?999:+b.dataset.n);renderPanel();break;
    case"qClaim":claimQuest(+b.dataset.i);renderPanel();break;
    case"qReroll":{if(!S.q||S.q.reroll<1)break;const i=+b.dataset.i;if(S.q.list[i].done)break;S.q.list[i]=makeQuest();S.q.reroll--;renderPanel();break}
    case"mkSell":{const k=b.dataset.r,g=sellRes(k,b.dataset.n==="all"?S.res[k]:+b.dataset.n);if(g)toast(`+${fmt(g)} écus`);renderPanel();break}
    case"ally":{const i=+b.dataset.i,id=ALLIES[i][0];let n=b.dataset.n==="max"?1e9:+b.dataset.n,bought=0;while(n-->0){const c=allyCost(i,S.allies[id]||0);if(S.ecus<c)break;S.ecus-=c;S.allies[id]=(S.allies[id]||0)+1;bought++}
      if(bought){const l=S.allies[id],l0=l-bought;if(Math.floor(l/100)>Math.floor(l0/100))toast(`${ALLIES[i][1]} : dégâts triplés !`);else if(Math.floor(l/25)>Math.floor(l0/25))toast(`${ALLIES[i][1]} : dégâts doublés !`);if(l===bought)log(`${ALLIES[i][1]} rejoint votre groupe.`,"g")}else toast("Pas assez d'écus");renderPanel();break}
    case"buy":{const u=UPGS.find(x=>x[0]===b.dataset.u);if(!u||up(u[0])||S.ecus<shopCost(u[3]))break;S.ecus-=shopCost(u[3]);S.up[u[0]]=true;sfx("coin");log(`Amélioration achetée : ${u[1]}.`,"g");toast(`${u[1]} : ${u[2]}`);potSig="";mbSig="";drawSpells();drawPots();drawModeBar();renderPanel();break}
    case"zone":goZone(+b.dataset.i);break;
    case"cast":cast(CLASSES[S.cls].spells.find(s=>s.id===b.dataset.sp),false);break;
    case"ptab":ptab=b.dataset.t;renderPanel();break;
    case"tabLocked":toast(`Onglet verrouillé : il se débloque au niveau ${TAB_LOCK[b.dataset.t]}`,1);break;
    case"tab":if(!tabOpen(b.dataset.t))break;if(b.closest("#tabs")&&S.tab===b.dataset.t&&UI.o){UI.open(false);break}S.tab=b.dataset.t;confirmReset=false;dirty=true;UI.open(true);renderPanel();break;
    case"drawerClose":UI.open(false);break;
    case"sideTog":UI.toggleSide();break;
    case"alloc":{const k=b.dataset.k;const n=Math.min(S.pts,b.dataset.n==="custom"?allocN:+b.dataset.n);if(n<=0)break;S.alloc[k]+=n;S.pts-=n;dirty=true;renderPanel();break}
    case"respec":ALLOC.forEach(k=>{S.pts+=S.alloc[k];S.alloc[k]=0});S.hp=Math.min(S.hp,stats().maxHp);renderPanel();break;
    case"sell":{const k=b.dataset.r,n=b.dataset.n==="all"?S.res[k]:Math.min(+b.dataset.n,S.res[k]);if(n>0){const g=sellRes(k,n);if(n>1)toast(`${fmt(n)}× ${RES[k].name} vendus : +${fmt(g)} écus`)}renderPanel();break}
    case"mtab":mtab=b.dataset.p;if(typeof SITE!=="undefined")SITE.preview(null);renderPanel();break;
    case"atZone":atZone=+b.dataset.i;atSel=null;atOpen=null;renderPanel();break;
    case"atClsF":atClsF=b.dataset.f;atSel=null;atOpen=null;renderPanel(true);break;
    case"atOpen":atOpen=atOpen===b.dataset.k?null:b.dataset.k;renderPanel();if(atOpen){const el=document.querySelector(".pset.open");if(el)el.scrollIntoView({block:"nearest"})}break;
    case"atClose":atSel=null;renderPanel(true);break;
    case"noop":break;
    case"atSel":atSel=atSel===b.dataset.i?null:b.dataset.i;renderPanel();break;
    case"matWhere":matWhere(b.dataset.r);break;
    case"craftN":{const it=ITEMS[b.dataset.i];if(it&&canCraft(it)){if(atSel)atSel=null;craftMany(it,+b.dataset.n||10)}break}
    case"craft":{const it=ITEMS[b.dataset.i];if(!canCraft(it))break;if(atSel){atSel=null;renderPanel(true)}it.recipe.forEach(([r,q])=>S.res[r]-=craftQ(q));startForge(it);break}
    case"tmToggle":invMode=invMode==="transmog"?"bag":"transmog";renderPanel(true);break;
    case"tmSlot":tmSlot=b.dataset.s;renderPanel(true);break;
    case"tmPick":{const sl=b.dataset.s,id=b.dataset.i;if(VIS_SLOTS.includes(sl)&&ITEMS[id]&&ITEMS[id].slot===sl&&S.skins&&S.skins[id]){S.transmog=S.transmog||{};S.transmog[sl]=id;drawHero();dirty=true;renderPanel(true)}break}
    case"tmClear":{const sl=b.dataset.s;if(S.transmog&&S.transmog[sl]){delete S.transmog[sl];drawHero();dirty=true;renderPanel(true)}break}
    case"tmResetAll":{S.transmog={};drawHero();toast("Apparences réinitialisées",1);dirty=true;renderPanel(true);break}
    case"equip":equipItem(+b.dataset.u,selSlot);renderPanel();break;
    case"selSlot":{const now=performance.now(),dbl=lastSel.v==="s:"+b.dataset.s&&now-lastSel.t<450;lastSel={v:"s:"+b.dataset.s,t:now};selSlot=b.dataset.s;selLast="slot";if(dbl&&S.equip[selSlot]){delete S.equip[selSlot];S.hp=Math.min(S.hp,stats().maxHp);drawHero();toast("Objet retiré",1);lastSel={v:null,t:0}}renderPanel();break}
    case"selInv":{const v=b.dataset.v,now=performance.now(),dbl=lastSel.v===v&&now-lastSel.t<450;lastSel={v,t:now};selInv=v;selLast="inv";
      if(dbl){lastSel={v:null,t:0};if(v[0]==="u"){const inst=S.items.find(i=>i.u===+v.slice(2));if(inst){const it=ITEMS[inst.id];if(S.lvl<it.lvl)toast(`Niveau ${it.lvl} requis`,1);else{equipItem(inst.u,null);toast(`${it.name} équipé`,1)}}}else if(RES[v.slice(2)]?.kind==="p")drink(v.slice(2),false)}
      renderPanel();break}
    case"filt":invF=b.dataset.f;invSub="all";invP=0;invSellArm=false;if(invF==="res")invRar=-1;renderPanel();break;
    case"invSellAll":{if(!invSellArm){invSellArm=true;renderPanel(true);break}const v=invView(new Set(Object.values(S.equip)));invSellDo(invSellList(v.items,v.res));renderPanel(true);break}
    case"invSellNo":invSellArm=false;renderPanel(true);break;
    case"page":invP=Math.max(0,invP+ +b.dataset.d);renderPanel();break;
    case"unequip":delete S.equip[b.dataset.s];S.hp=Math.min(S.hp,stats().maxHp);drawHero();renderPanel();break;
    case"sellStack":{const k=b.dataset.k,eq=new Set(Object.values(S.equip)),L=S.items.filter(x=>!eq.has(x.u)&&stackKey(x)===k&&!isLk(x));if(!L.length)break;const it=ITEMS[L[0].id],v=Math.round(it.price*(1+.2*(L[0].e||0))*sellMult()*rarOf(L[0]).m)*L.length;S.items=S.items.filter(x=>!L.includes(x));gainEcus(v);sfx("coin");selInv=null;toast(`${L.length}× ${it.name} vendus : +${fmt(v)} écus`);renderPanel();break}
    case"lockItem":{const i=S.items.find(x=>x.u===+b.dataset.u);if(i){if(i.lk)delete i.lk;else i.lk=1;selInv=selInv&&selInv[0]==="u"?"u:"+i.u:selInv;dirty=true}renderPanel(true);break}
    case"ofSave":ofDelArm=-1;outfitSave(+b.dataset.i);renderPanel(true);break;
    case"ofDel":outfitDel(+b.dataset.i);dirty=true;renderPanel(true);break;
    case"ofWear":ofDelArm=-1;outfitWear(+b.dataset.i);renderPanel();break;
    case"recy":{const i=S.items.find(x=>x.u===+b.dataset.u);if(!i||!recyOk(i))break;const sk=stackKey(i);recycle([i]);nextInStack(sk);renderPanel(true);break}
    case"recyStack":{const k=b.dataset.k,L=S.items.filter(x=>stackKey(x)===k&&recyOk(x));if(!L.length)break;recycle(L);nextInStack(k);renderPanel(true);break}
    case"fuse":fuse(+b.dataset.u);renderPanel(true);break;
    case"sellItem":{const u=+b.dataset.u,i=S.items.find(x=>x.u===u);if(!i||isLk(i))break;const it=ITEMS[i.id],v=Math.round(it.price*(1+.2*(i.e||0))*sellMult()*rarOf(i).m);S.items=S.items.filter(x=>x.u!==u);gainEcus(v);nextInStack(stackKey(i));toast(`${it.name} vendu : +${fmt(v)} écus`);renderPanel();break}
    case"ench":{const u=+b.dataset.u,i=S.items.find(x=>x.u===u),it=ITEMS[i.id],e=i.e||0,cost=enchCost(i);if(S.ecus<cost||e>=10)break;S.ecus-=cost;
      if((arb("r6")&&e<5)||Math.random()<Math.max(.2,.9-.07*e)){i.e=e+1;inc("enchOk");mx("enchMax",i.e);toast(`Réussite ! ${it.name} +${i.e}`);log(`Enchantement réussi : ${it.name} +${i.e}.`,"g")}else{toast("L'enchantement a échoué. Les écus sont perdus.");inc("enchKo")}renderPanel();break}
    case"ouvHire":{OUV.hire(b.dataset.p);renderPanel();break}
    case"ouvLook":{OUV.cycleLook(+b.dataset.i);renderPanel();break}
    case"ouvFire":{OUV.fire(+b.dataset.i);renderPanel();break}
    case"ouvTool":{OUV.upTool(+b.dataset.i);renderPanel();break}
    case"job":{const r=b.dataset.r;S.job=S.job&&S.job.r===r?null:{r,t:0};renderPanel();break}
    case"copy":{const t=$("exportBox");const done=()=>toast("Code de sauvegarde copié",1);try{navigator.clipboard.writeText(t.value).then(done,()=>{t.focus();t.select();toast("Sélectionné : copiez avec Ctrl+C",1)})}catch(err){t.focus();t.select();toast("Sélectionné : copiez avec Ctrl+C",1)}break}
    case"bkLoad":{const i=+b.dataset.i;if(bkArm!==i){bkArm=i;renderPanel(true);break}bkArm=-1;if(bkLoad(i)){boot2();toast("Sauvegarde de secours restaurée",1)}else toast("Cette sauvegarde de secours est illisible.",1);renderPanel(true);break}
    case"bkNow":backup("manuel");toast("Copie de secours créée",1);renderPanel(true);break;
    case"import":{try{const next=decodeSave($("importBox").value);backup("import");S=next;applyOpts();save();boot2();toast("Partie chargée",1)}catch(err){toast(err&&err.message||"Ce code de sauvegarde n'est pas valide.",1)}break}
    case"reset":confirmReset=true;renderPanel();break;
    case"resetNo":confirmReset=false;renderPanel();break;
    case"resetYes":confirmReset=false;resetRun({keepOpts:false,keepName:false,backupKey:ACC_BACKUP});applyOpts();$("ahero").hidden=true;$("pals").innerHTML="";$("queue").innerHTML="";drawMonster();showCreate();break;
  }
});
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.opt;if(k&&e.target.type==="range"){const v=+e.target.value;S.opt[k]=Number.isFinite(v)?v:OPT_DEF[k];const o=$("ov_"+k);if(o)o.textContent=optFmt(k,S.opt[k]);applyOpts()}});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.opt;if(k&&e.target.type==="checkbox"){S.opt[k]=e.target.checked;applyOpts();if(k==="showArmor"){drawHero();renderPanel(true)}if(k==="music"){audioInit();musicSync()}}});
document.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(k==="escape"&&bkeyPop!=null){bkeyPop=null;$("ov").hidden=true;return}if(k==="escape"&&atSel&&!forge){atSel=null;renderPanel(true);return}
  if(tutoI>=0){if(k==="escape"){tutoEnd()}else if(k==="arrowright"||k==="enter"){e.preventDefault();tutoI++;tutoDraw()}else if(k==="arrowleft"){tutoI=Math.max(0,tutoI-1);tutoDraw()}if(k!=="tab")e.preventDefault();return}
  if((k==="enter"||k===" ")&&e.target.dataset&&e.target.dataset.a==="atOpen"){e.preventDefault();e.target.click();return}
  if(forge&&!forge.done&&(k===" "||k==="enter")){e.preventDefault();if(!e.repeat)forgeStrike();return}
  if(k==="enter"&&e.target.id==="codeBox"){e.preventDefault();useCode(e.target.value);e.target.value="";return}
  if(mg&&!mg.done&&k===" "){e.preventDefault();if(mg.pid==="bucheron"&&!e.repeat)logHit();if(mg.pid==="pecheur"){if(mg.st==="reel")fishHold(true);else if(!e.repeat)fishHook()}return}
  if(mg&&k==="escape"){mgClose();return}
  if(k==="escape"&&UI.o&&$("ov").hidden&&!forge&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){UI.open(false);return}
  if(ACC_OPEN||!S||!S.cls||!S.opt.keys||e.ctrlKey||e.metaKey||e.altKey||forge||mg)return;if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(!e.repeat){const kl={" ":"Espace",a:"Espace",escape:"Échap"}[k]||(/^[123bespcivguqmrlftko]$/.test(k)?k.toUpperCase():"");if(kl)kcFlash(kl)}
  if(k==="p"){setPause(!paused);e.preventDefault();return}if(paused)return;
  if(k===" "||k==="a"){e.preventDefault();doClick(false);return}
  if(["1","2","3"].includes(k)){const sp=CLASSES[S.cls].spells[+k-1];if(sp)cast(sp,false);return}
  if(k==="b"){if(tabOpen("aventure"))startMode("boss");return}if(k==="e"){if(S.pk)takePk();return}
  if(k==="s"){const p=["p_gsoin","p_soin"].find(id=>S.res[id]>0);if(p)drink(p,false);return}
  if(k==="escape"&&S.mode!=="zone"){endMode(false,"abandon");return}
  const tk={c:"perso",i:"inv",v:"aventure",g:"allies",u:"shop",q:"quests",m:"market",r:"prest",l:"coll",f:"atelier",t:"metiers",k:"rank",o:"opts"}[k];if(tk&&tabOpen(tk)){if(S.tab===tk&&UI.o)UI.open(false);else{S.tab=tk;UI.open(true)}renderPanel()}});
function setPause(v){paused=v;$("pauseBtn").textContent=v?"Reprendre":"Pause";$("pauseBtn").classList.toggle("pri",v);$("pauseOv").hidden=!v;if(v)save()}
function goZone(i){if(!ZONES[i]||S.lvl<ZONES[i].lvl[0]||i>0&&!(S.zoneBosses||{})[i-1])return;if(S.mode!=="zone")endMode(false,"abandon");S.zone=i;S.mon=null;S.spawnT=.2;S.dots=[];drawZones();drawMonster();dirty=true}
document.addEventListener("input",e=>{if(e.target.id==="invSearch"){invQ=e.target.value;invP=0;invSellArm=false;renderPanel(true);return}if(e.target.id==="allocN"){const v=Math.floor(+e.target.value);if(v>=1){allocN=v;document.querySelectorAll('[data-n="custom"]').forEach(b=>b.textContent="+"+fmt(v))}}});
document.addEventListener("change",e=>{const ds=e.target.dataset||{};
  if(e.target.id==="rkCls"){RANG.setCls(e.target.value);return}
  if(e.target.id==="arbVue"){arbVue=e.target.value;if(arbVue!=="carte"&&!arbPlace(arbVue)[arbSel])arbSel=Object.keys(arbPlace(arbVue))[0];renderPanel(true);return}
  if(ds.sell){S.sellCfg=S.sellCfg||{};(S.sellCfg[ds.sell]=S.sellCfg[ds.sell]||{}).on=e.target.checked;renderPanel(true);return}
  if(ds.keep!=null){S.sellCfg=S.sellCfg||{};const v=Math.max(0,Math.floor(+e.target.value||0));(S.sellCfg[ds.keep]=S.sellCfg[ds.keep]||{}).keep=v;e.target.value=v;renderPanel(true);return}
  if(e.target.id==="zoneSel"){goZone(+e.target.value);e.target.blur();return}if(e.target.dataset&&e.target.dataset.ouv!=null){OUV.assign(+e.target.dataset.ouv,e.target.value);renderPanel();return}if(e.target.id==="autoPot"){S.autoPot=e.target.checked;potSig="";return}if(e.target.dataset&&e.target.dataset.autobuff){S.autoBuff=S.autoBuff||{};S.autoBuff[e.target.dataset.autobuff]=e.target.checked;potSig="";drawPots();return}if(e.target.id==="invSub"){invSub=e.target.value;invP=0;invSellArm=false;renderPanel();return}if(e.target.id==="invRar"){invRar=+e.target.value;invP=0;invSellArm=false;renderPanel();return}if(e.target.id==="tmZone"){tmZone=+e.target.value;renderPanel(true);return}if(e.target.id==="tmCls"){tmCls=e.target.value;renderPanel(true);return}const b=e.target.closest('[data-a="auto"]');if(b){S.auto[b.dataset.s]=b.checked}});
$("monBtn").addEventListener("pointerdown",e=>{if(!S.cls||!S.mon||S.ko>0)return;e.preventDefault();if(!playerClickAllowed()){clickFlood();return}FX.pt(e);doClick(false,true)});   /* limite vérifiée en premier : un clic refusé ne coûte presque rien */
document.addEventListener("visibilitychange",()=>{if(document.hidden){beginAfk();save()}else{const s=settleAfk();if(s){boot2();if(comeShow(s))showOffline(s)}}});
window.addEventListener("pagehide",()=>{beginAfk();save()});
document.addEventListener("mouseover",e=>{if(typeof SITE==="undefined"||!e.target||!e.target.closest)return;const b=e.target.closest(".mr:not(:disabled)");if(b&&b.dataset.r)SITE.preview(b.dataset.r)});
document.addEventListener("mouseout",e=>{if(typeof SITE==="undefined"||!e.target||!e.target.closest)return;const b=e.target.closest(".mr");if(b&&(!e.relatedTarget||!e.relatedTarget.closest||!e.relatedTarget.closest(".mr")))SITE.preview(null)});

