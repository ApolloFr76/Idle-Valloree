/* Combat : XP, coups, mort des monstres, butin, attaques du héros et effets visuels (FX). */
/* ================= Actions de jeu ================= */
function gainXp(x){
  S.xp+=x;inc("xp",x);let up=false;
  while(S.lvl<lvlMax()&&S.xp>=xpNeed(S.lvl)){S.xp-=xpNeed(S.lvl);S.lvl++;S.pts+=PTS_PER_LVL;up=true;checkUnlocks(!fx);
    const sp=CLASSES[S.cls].spells.find(s=>s.lvl===S.lvl);log(`Niveau ${S.lvl} ! +${PTS_PER_LVL} points de caractéristiques.`,"g");if(sp)log(`Nouveau sort : ${sp.name}.`,"g")}
  if(S.lvl>=lvlMax())S.xp=0;
  mx("maxLvl",S.lvl);
  if(up){sfx("level");if(fx){FX.lvl(S.lvl);VIE.cheer()}S.hp=stats().maxHp;dirty=true;drawSpells();drawZones();if(fx)toast(`Niveau ${S.lvl} !`)}
}
/* Capacité AFK (en secondes) : durée maximale pendant laquelle le jeu farm hors ligne. En ligne, le stockage est illimité. */
const bagCap=()=>(1000+100*S.lvl+5000*profMaxN()+(up("sac1")?2000:0)+(up("sac2")?8000:0))*(up("sacx")?2:1)*(arb("r2")?2:1);
/* Vente auto (Colporteur, mode « Vente » sur ON) : vend périodiquement le surplus des ressources
   cochées « Vente auto » au-dessus de la quantité « Garder toujours ». */
function autoSellFull(){if(!S.opt.autoSellFull||!up("vendeur"))return false;
  const sur=k=>(S.res[k]||0)-sellKeep(k),L=Object.keys(S.res).filter(k=>RES[k]&&RES[k].kind!=="k"&&RES[k].kind!=="p"&&sellAuto(k)&&sur(k)>0);if(!L.length)return false;
  let g=0,n=0;L.forEach(k=>{const q=sur(k);g+=sellRes(k,q);n+=q});if(typeof offSell!=="undefined"&&offSell){offSell.n+=n;offSell.g+=g}log(`Colporteur : ${fmt(n)} ressources vendues automatiquement (${L.map(k=>RES[k].name).join(", ")}) : +${fmt(g)} écus.`,"g");if(fx)toast(`Vente auto : +${fmt(g)} écus`);return true}
function addRes(id,n){if(n<=0)return 0;S.res[id]=(S.res[id]||0)+n;if(S.seen)S.seen[id]=1;dirty=true;return n}
/* ---------- DoT élémentaires (poison, brûlure, gelure, saignement) : S.mdot[type] = {n charges, until} ---------- */
function addDot(k,n){if(!S.mon||!DOTS[k]||n<=0)return;S.mdot=S.mdot||{};const D=DOTS[k],e=S.mdot[k]||(S.mdot[k]={n:0,until:0,acc:0});e.n=Math.min(dotMax(k),e.n+n);e.until=S.time+D.d;inc("dotStacks",n)}
function dotProcs(r,kind){if(kind!=="click"&&kind!=="auto"&&kind!=="spell")return;const t=performance.now();if(!dotProcs.st||t-dotProcs.t>250){dotProcs.t=t;dotProcs.st=stats()}const st=dotProcs.st;
  for(const k in st.dotC){const c=st.dotC[k];if(c>0&&Math.random()<c)addDot(k,1+(k==="saignement"&&r.crit?1:0))}}
function dotTick(dt,st){if(!S.mon||!S.mdot)return;let tot=0;
  for(const k in S.mdot){const e=S.mdot[k];if(e.until<=S.time||e.n<=0){delete S.mdot[k];continue}e.acc+=dt;while(e.acc>=1){e.acc-=1;tot+=e.n*st.dotPer[k]}}
  if(tot>0)hitMon({v:Math.max(1,Math.round(tot)),crit:false,r:0},"dot")}
/* Purge : toutes les charges explosent (dégâts restants × m) */
function purgeDots(m){if(!S.mon||!S.mdot)return 0;const st=stats();let v=0;for(const k in S.mdot){const e=S.mdot[k];v+=e.n*st.dotPer[k]*Math.max(1,e.until-S.time)*m}S.mdot={};
  if(v>0)hitMon({v:Math.round(v),crit:false,r:0},"spell");return v}
/* Écho (Chronomancien) : historique des dégâts des dernières secondes */
const ECHO=[];
const LEECH_MAX_S=.05;
function hitMon(r,kind){
  if(!S.mon||S.ko>0)return;dotProcs(r,kind);if(kind!=="echo"){const t=S.time;ECHO.push([t,r.v]);while(ECHO.length&&ECHO[0][0]<t-6)ECHO.shift()}
  {const stL=dotProcs.st||stats();if(stL.leech&&(kind==="auto"||kind==="click"||kind==="spell")){const mh=stL.maxHp,tp=towerPress(),cap=mh*(LEECH_MAX_S+(TOWER_LEECH-LEECH_MAX_S)*tp);   /* vol de vie : au plus LEECH_MAX_S de la vie max par seconde, quelle que soit la vitesse des coups */
    hitMon.lb=Math.min(cap,(hitMon.lb||0)+cap*Math.max(0,S.time-(hitMon.lt||0)));hitMon.lt=S.time;const h=Math.min(mh*stL.leech,hitMon.lb);hitMon.lb-=h;S.hp=Math.min(mh,S.hp+h)}}if(fx&&(kind==="click"||kind==="auto"))heroAtk();S.mon.hp-=r.v;inc("dmg",r.v);mx("maxHit",r.v);if(kind==="click"||kind==="spell")sfx(r.crit?"crit":"hit");
  if(fx){floatNum((r.sup?"SUPER ":"")+fmt(r.v)+(r.crit?" !":""),(r.sup?"crit super ":r.crit?"crit ":"")+(kind==="dot"?"dot ":"")+(r.r<0?"eff ":r.r>0?"resi ":"")+"el-"+((dotProcs.st||stats()).el||"neutre"),r.crit||r.sup?null:r.v);replayCls($("mon"),"hit");if((r.crit||r.v>S.mon.max*.2)&&kind!=="dot")VIE.ouch();if(r.crit&&(kind==="click"||kind==="spell")&&performance.now()-(hitMon.ct||0)>250){hitMon.ct=performance.now();FX.crit()}}
  if(S.mon.hp<=0)kill();
}
/* Attaque de base du héros : animation propre à chaque classe (voir js/anim.js) */
let atkT=0;
function heroAtk(){const now=performance.now();if(now-atkT<(S.cls==="archer"?150:120))return;atkT=now;ANIM.basic()}

/* ================= Effets visuels (FX) ================= */
const FX=(()=>{
  const calm=()=>S&&S.opt&&S.opt.reduceMotion;
  const A=()=>$("arena");
  const rel=el=>{const a=A().getBoundingClientRect(),r=el.getBoundingClientRect();return{x:r.left-a.left,y:r.top-a.top,w:r.width,h:r.height}};
  const add=(cls,x,y,ms,html)=>{const e=document.createElement("div");e.className="fx "+cls;e.style.left=x+"px";e.style.top=y+"px";if(html)e.innerHTML=html;A().appendChild(e);setTimeout(()=>e.remove(),ms);return e};
  const shake=(big)=>{if(!S.opt.shake||calm())return;const a=A();a.classList.remove(big?"shake":"shake2");replayCls(a,big?"shake2":"shake")};   /* sans recalcul forcé de la page */
  /* particules : éléments réutilisés d'un coup à l'autre */
  const POOL=[],pt=(x,y,ms)=>{const e=POOL.pop()||document.createElement("div");e.className="fx pt";e.style.left=x+"px";e.style.top=y+"px";A().appendChild(e);setTimeout(()=>{e.remove();e.getAnimations().forEach(a=>a.cancel());if(POOL.length<60)POOL.push(e)},ms);return e};
  const parts=(x,y,n,cols,spread=60,ms=600,sz=4)=>{if(calm())n=Math.ceil(n/3);const pk=PERF.get().parts;n=Math.min(Math.ceil(n*pk),Math.round(40*pk)-A().getElementsByClassName("pt").length);   /* 40 particules max à la fois */for(let i=0;i<n;i++){const e=pt(x,y,ms);const c=cols[i%cols.length],ang=Math.random()*Math.PI*2,d=spread*(.4+Math.random()*.6),s=sz+(Math.random()*3|0);
    e.style.width=e.style.height=s+"px";e.style.background=c;e.animate([{transform:"translate(-50%,-50%)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(ang)*d}px),calc(-50% + ${Math.sin(ang)*d+20}px))`,opacity:0}],{duration:ms*(.7+Math.random()*.3),easing:"cubic-bezier(.2,.7,.4,1)",fill:"forwards"})}};
  const monBox=()=>{const b=$("monBtn");return b?rel(b):null},heroBox=()=>{const h=$("ahero");return h&&!h.hidden?rel(h):null};
  const banner=(txt,sub,cls,ms=1600)=>{A().querySelectorAll(".fx.banner").forEach(x=>x.remove());const e=add("banner "+cls,0,0,ms,`<b>${txt}</b>${sub?`<span>${sub}</span>`:""}`);e.style.setProperty("--d",ms+"ms");return e};
  let lastPt=null;
  return{
    pt(e){const a=A().getBoundingClientRect();lastPt={x:e.clientX-a.left,y:e.clientY-a.top}},
    click(){if(!fx)return;const m=monBox();if(!m)return;const p=lastPt&&lastPt.x>m.x-20&&lastPt.x<m.x+m.w+20?lastPt:{x:m.x+m.w*(.3+Math.random()*.4),y:m.y+m.h*(.3+Math.random()*.4)};lastPt=null;
      add("ripple",p.x,p.y,350);parts(p.x,p.y,4,["#fff6d8","#ffd36a"],26,320,3)},
    crit(){if(!fx)return;const m=monBox();if(!m)return;add("critburst",m.x+m.w/2,m.y+m.h/2,380);if(ANIM.lynx())add("critburst gold",m.x+m.w/2,m.y+m.h/2,520);parts(m.x+m.w/2,m.y+m.h/2,10,["#fff","#ffd36a","#ff8a3c"],70,500);shake(false)},
    monAtk(){if(!fx)return;if(ANIM.wall()){ANIM.ting();return}VIE.monAtkFx();
      const h=$("ahero");if(h)replayCls(h,"hurt");const hb=heroBox();if(hb){add("claw",hb.x+hb.w*.55,hb.y+hb.h*.3,300);parts(hb.x+hb.w*.6,hb.y+hb.h*.45,5,["#ff5a4a","#ffb0a0"],34,400,3)}},
    dodge(){if(!fx)return;const h=$("ahero");if(h)replayCls(h,"dodge")},
    heal(){if(!fx)return;const hb=heroBox();if(!hb)return;for(let i=0;i<9;i++){const e=add(i%3?"healorb":"healstar",hb.x+hb.w*(.15+Math.random()*.7),hb.y+hb.h*(.35+Math.random()*.55),1200);e.style.animationDelay=(i*70)+"ms"}},
    spawn(boss){if(!fx)return;const mb=$("mon");mb.classList.remove(boss?"spawn":"bspawn");if(boss||S.mode!=="zone")replayCls(mb,boss?"bspawn":"spawn");else mb.classList.remove("spawn","bspawn");const m=monBox();if(m)add("puff",m.x+m.w/2,m.y+m.h*.85,420);
      if(boss){const d=MON[S.mon.id];banner("Boss !",d.name,"boss",1700);replayCls(A(),"bossflash");shake(true);sfx("event");if(!calm())setTimeout(()=>{if(S.mon&&MON[S.mon.id].boss){SCENE.monRoar();shake(false)}},450)}},
    death(boss){if(!fx)return;const b=$("monBtn"),m=monBox();if(!b||!m||!b.firstElementChild)return;const g=add("ghost",m.x,m.y,520,b.innerHTML);g.style.width=m.w+"px";g.style.height=m.h+"px";
      const cx=m.x+m.w/2,cy=m.y+m.h/2,mc=S.mon&&MON[S.mon.id]?MON[S.mon.id].c:"#c4a878";parts(cx,cy,boss?26:12,boss?["#ffd36a","#fff",mc,"#ff8a3c","#c9a8ff"]:[mc,"#fff6d8",mc,"#ffffff"],boss?120:70,boss?900:550,boss?5:4);add("poof",cx,cy,500);
      for(let i=0;i<(boss?8:3);i++){const c=add("coin",cx,cy,800);const dx=(Math.random()-.5)*90,dy=-40-Math.random()*40;c.animate([{transform:"translate(-50%,-50%)"},{transform:`translate(calc(-50% + ${dx/2}px),calc(-50% + ${dy}px))`,offset:.45},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + 30px))`,opacity:0}],{duration:780,easing:"ease-out",fill:"forwards"})}
      if(boss){shake(true);banner("Victoire !","","win",1300)}},
    loot(icon,rare){if(!fx)return;const m=monBox();if(!m)return;if(MONDE.drop(icon,rare)){if(rare)parts(m.x+m.w/2,m.y+m.h/2,14,["#ffd36a","#fff","#b98cff"],80,800);return}const e=add("loot"+(rare?" rare":""),m.x+m.w*(.25+Math.random()*.5),m.y+m.h*.45,rare?1500:1000,icon);if(rare){parts(m.x+m.w/2,m.y+m.h/2,14,["#ffd36a","#fff","#b98cff"],80,800);shake(false)}},
    ko(){if(!fx)return;replayCls(A(),"kofx");banner("K.O.","","ko",2000);const hb=heroBox();if(hb)parts(hb.x+hb.w/2,hb.y+hb.h/2,14,["#ff5a4a","#6a2030","#fff"],70,800);shake(true)},
    lvl(n){if(!fx)return;const hb=heroBox();{const h=$("ahero");if(h&&!h.hidden&&!calm())h.animate([{translate:"0 0"},{translate:"0 -22px",offset:.35,easing:"ease-in"},{translate:"0 0",offset:.7},{translate:"0 -5px",offset:.85},{translate:"0 0"}],{duration:620,easing:"ease-out"})}
      if(hb){add("pillar",hb.x+hb.w/2,0,1100);parts(hb.x+hb.w/2,hb.y+hb.h*.6,20,["#ffd36a","#fff6d8","#ffb03c"],90,1000)}banner("Niveau "+n+" !","+"+PTS_PER_LVL+" points","lvl",1500)},
    flash(col){if(!fx)return;const e=add("flash",0,0,500);e.style.background=col},
    omega(n){const o=document.createElement("div");o.className="omegafx";o.innerHTML=`<div class="om">Ω</div><b>Oméga ${n}</b><span>Une nouvelle vie commence</span>`;document.body.appendChild(o);for(let i=0;i<24;i++){const r=document.createElement("i");r.style.setProperty("--a",(i*15)+"deg");o.appendChild(r)}setTimeout(()=>o.remove(),2600)},
    ach(name){if(!fx)return;banner("Succès !",name,"ach",1500)},
    /* début d'un événement météo : grand titre à sa couleur, pendant que le ciel change */
    wx(e){if(!fx||calm())return;const b=banner(e.n,e.txt,"wx",2200);if(b)b.style.setProperty("--wc",e.c)}
  }})();
function kill(){
  if(fx){FX.death(MON[S.mon.id].boss);if(!MONDE.coins(MON[S.mon.id].boss?10:1+(Math.random()*3|0)))VIE.coinFly();if(MON[S.mon.id].boss)VIE.cheer()}
  if(S.mon.shiny){inc("shinies");log(`Monstre brillant vaincu : ${MON[S.mon.id].name} !`,"g")}
  const m=S.mon,d=MON[m.id],st=stats(),mode=S.mode,xp=Math.round(m.xp*st.xpM),ec=gainEcus(m.ecus*(1+st.pctEcus/100)*(.8+Math.random()*.4)*(1+(st.pros-1)/2)*(evOn("heure")?2:1)*lootMult()*(S.heist||1));if(S.heist){if(fx)floatNum("Grand casse !","crit");S.heist=0}
  S.kills++;S.best[m.id]=(S.best[m.id]||0)+1;dirty=true;let dropTxt="";qProg("kill",m.id);qProg("killEl",d.el);
  if(d.boss&&mode!=="tour"){const n=addRes(d.drop[0],1+(Math.random()<(st.pros-1)/4?1:0));if(n)dropTxt=`, ${n>1?n+"× ":""}${d.drop[1]}`;
    {const nb=addRes(d.bres[0],(mode==="donjon"?2:1)+(Math.random()<Math.min(.9,(st.pros-1)/3)?1:0));if(nb)dropTxt+=`, ${nb>1?nb+"× ":""}${d.bres[1]}`}
    if(Math.random()<.25){S.seen["tb_"+d.zone]=1;giveTrophy("tb_"+d.zone);if(fx)FX.loot(itIcon(ITEMS["tb_"+d.zone]),2);log(`Butin rare : ${ITEMS["tb_"+d.zone].name} !`,"g");if(fx)toast(`Trophée de boss obtenu !`)}}
  else if(!d.boss){(LOOT[d.id]||[]).forEach(l=>{const ch=lootChance(d.id,l.p);let n=Math.floor(ch)+(Math.random()<ch%1?1:0);if(n<=0)return;
      if(l.item){S.seen[l.id]=1;giveTrophy(l.id);if(fx)FX.loot(itIcon(ITEMS[l.id]),2);log(`Butin rare : ${ITEMS[l.id].name} !`,"g");if(fx)toast(`Trophée obtenu : ${d.name}`);return}
      const first=!seen(l.id);n=addRes(l.id,n);if(!n)return;if(fx)FX.loot(resIcon(RES[l.id]),l.p<.06);dropTxt+=`, ${n>1?n+"× ":""}${l.p<.06?`<b style="color:var(--gold)">${l.n}</b>`:l.n}`;
      if(l.p<.06){log(`Butin ${rareLbl(l.p).toLowerCase()} : <b>${l.n}</b> (${Math.round(l.p*1000)/10} %)${first?" · première fois !":""}`,"g");if(fx)toast(`${first?"Découverte":"Butin rare"} : ${l.n}`)}
      else if(first&&fx)toast(`Nouveau butin découvert : ${l.n}`)})}
  if(S.opt.logKills&&(S.opt.logLoot||!dropTxt))log(`${d.name} vaincu : <span class="x">+${fmt(xp)} XP</span>, <span class="g">+${fmt(ec)} écus</span>${dropTxt}`);
  S.mon=null;S.spawnT=.5;S.dots=[];sfx(d.boss?"boss":"kill");gainXp(xp);
  if(mode==="zone"){S.zk[S.zone]=Math.min(BOSS_KILLS,(S.zk[S.zone]||0)+1);
    if(Math.random()<BKEY_DROP*(up("kmag")?2:1)*(arb("m9")?2:1)){const id="bkey_"+S.zone;S.res[id]=(S.res[id]||0)+1;S.seen[id]=1;log(`Butin exceptionnel : ${RES[id].name} !`,"g");toast(`Butin exceptionnel : ${RES[id].name} !`,1)}}
  if(mode==="boss"){inc("bosses");(S.bossLife||(S.bossLife={}))[S.zone]=1;qProg("boss");S.zk[S.zone]=0;(S.zoneBosses||(S.zoneBosses={}))[S.zone]=1;if(fx)toast(`${d.name} est vaincu !`);endMode(true)}
  if(mode==="tour"){const f=S.tower.cur;if(f>S.tower.best){S.tower.best=f;const g=gainEcus(towerRec(f));log(`Tour : nouveau record, étage ${f} ! <span class="g">+${fmt(g)} écus</span>`,"g")}mx("tower",S.tower.best);S.tower.cur++;S.timer=towerTime();S.spawnT=.3}
  if(mode==="donjon"){S.dg.wave++;if(S.dg.wave>DG_WAVES){const zi=S.dg.z,z=ZONES[zi],g=gainEcus(farmGold(600)),got=[];
      z.mons.forEach(mm=>{const n=addRes(mm.drop[0],rnd(5,10));if(n)got.push(`${n}× ${mm.drop[1]}`)});
      if(Math.random()<.4){giveTrophy("tb_"+zi);got.push(ITEMS["tb_"+zi].name)}
      /* Coffre garni (boutique) : un objet de panoplie de la zone en plus (classe du joueur ou boss) */
      if(up("coffre")){const L=Object.values(ITEMS).filter(it=>it.z===zi&&it.set&&it.slot!=="trophee"&&(!it.cls||it.cls===S.cls));if(L.length){const it=L[Math.floor(Math.random()*L.length)],rr=pickW([55,32,10,3]);S.items.push({u:S.uid++,id:it.id,e:0,r:rr});unlockSkin(it.id);S.seen[it.id]=1;got.push(`<span style="color:${RAR[rr].c}">${it.name}</span>`)}}
      inc("dungeons");log(`Coffre du donjon ${DUNGEONS[zi]} : <span class="g">+${fmt(g)} écus</span>${got.length?", "+got.join(", "):""}`,"g");if(fx)toast(`Donjon terminé : +${fmt(g)} écus`);endMode(true)}}
}
function cast(sp,auto){
  if(S.ko>0||!S.mon||S.lvl<sp.lvl||(S.cds[sp.id]||0)>S.time)return;
  const st=stats(),sm=st.spellMult||1;S.cds[sp.id]=S.time+spCd(sp,st);
  if(fx)ANIM.spell(sp.id);const dl=ANIM.delay(sp.id);
  sp.fx.forEach(f=>{
    if(f.t==="hit"){const r=roll(f.m*sm,st);if(dl)setTimeout(()=>{if(S.mon&&S.ko<=0)hitMon(r,"spell")},dl);else hitMon(r,"spell")}
    if(f.t==="dot"&&f.k){const n=f.n;if(dl)setTimeout(()=>addDot(f.k,n),dl);else addDot(f.k,n)}
    else if(f.t==="dot")S.dots.push({m:f.m*sm,until:S.time+f.d,acc:0});
    if(f.t==="summon"){S.summ=(S.summ||[]).filter(x=>x.until>S.time);for(let k=0;k<f.n;k++)S.summ.push({until:S.time+f.d,m:f.m*sm*spiritF()});if(fx&&typeof ANIM.summon==="function")ANIM.summon(f.n,f.d)}
    if(f.t==="multi")for(let k=0;k<f.n;k++)setTimeout(()=>{if(S.mon&&S.ko<=0)hitMon(roll(f.m*sm,stats()),"spell")},(dl||0)+k*f.gap);
    if(f.t==="echo"){const go=()=>{const t=S.time,v=ECHO.filter(e=>e[0]>=t-f.s).reduce((a,e)=>a+e[1],0);if(v>0){hitMon({v:Math.round(v),crit:false,r:0},"echo");if(fx)floatNum("Écho !","crit")}};if(dl)setTimeout(go,dl);else go()}
    if(f.t==="purge"){const go=()=>{const v=purgeDots(f.m);if(fx&&v>0)floatNum("Purge !","crit")};if(dl)setTimeout(go,dl);else go()}
    if(f.t==="brew")brewFree(f.p);
    /* combo apporté par un sort (Pas de lame, même en lancement automatique) : jamais au-delà de f.cap (80),
       le reste du combo se gagne en cliquant. */
    if(f.t==="combo"&&(S.combo||0)<f.cap){S.combo=Math.min(f.cap,comboMax(),(S.combo||0)+f.n);S.comboT=Math.max(S.comboT||0,1.5);mx("maxCombo",Math.floor(S.combo))}
    if(f.t==="tempo")S.comboT=Math.max(S.comboT||0,f.d);
    if(f.t==="loot"){const g=gainEcus(farmGold(f.s)*lootMult());if(fx&&g>0)floatNum("+"+fmt(g)+" écus","gold")}
    if(f.t==="heist")S.heist=f.m;
    if(f.t==="obel"){S.obel=(S.obel||[]).filter(x=>x.until>S.time);S.obel.push({until:S.time+f.d,m:f.m*sm});while(S.obel.length>f.max)S.obel.shift();if(fx&&typeof ANIM.obel==="function")ANIM.obel(S.obel.length)}
    if(f.t==="quake"){const n=(S.obel||[]).filter(x=>x.until>S.time).length,r=roll(f.m*sm*Math.max(.5,n),st);if(dl)setTimeout(()=>{if(S.mon&&S.ko<=0)hitMon(r,"spell")},dl);else hitMon(r,"spell")}
    if(f.t==="seal"){const tgt=S.mon,r=roll(f.m*sm,st);setTimeout(()=>{if(S.mon&&S.mon===tgt&&S.ko<=0){hitMon(r,"spell");if(fx&&typeof ANIM.seal==="function")ANIM.seal()}},f.d*1000)}
    if(f.t==="final"){const c=Math.floor(S.combo||0),r=roll((f.m+f.per*c)*sm,st);S.combo=0;S.comboT=0;const go=()=>{if(S.mon&&S.ko<=0)hitMon(r,"spell")};if(dl)setTimeout(go,dl);else go()}
    if(f.t==="heal"){const h=Math.round(st.maxHp*f.p);S.hp=Math.min(st.maxHp,S.hp+h);if(fx){floatNum("+"+fmt(h),"heal");FX.heal()}}
    if(f.t==="buff")pkBuff(f.k,f.v,f.d,sp.name);
  });
  if(!auto&&fx)log(`Vous lancez ${sp.name}.`,"w");
}
function gainGatherXp(pid,rid,mult=1,quiet=false){
  const p=S.jobs[pid],r=RES[rid];if(!r||p.lvl>=PROF_MAX)return;
  p.xp+=profGatherXp(p.lvl,r.tier)*mult;
  while(p.lvl<PROF_MAX&&p.xp>=pxNeed(p.lvl)){p.xp-=pxNeed(p.lvl);p.lvl++;if(!quiet){log(`${PROFS[pid].name} niveau ${p.lvl} !`,"g");const nu=UNLOCK.indexOf(p.lvl);if(nu>=0)log(`Nouvelle ressource : ${PROFS[pid].res[nu][1]}.`,"g")}}
}
function gainGather(pid,rid,quiet){
  const p=S.jobs[pid],r=RES[rid];let n=1+(Math.random()<Math.min(.5,p.lvl/120)+talV("t_double")/100?1:0);
  n=addRes(rid,n);if(n)qProg("gather",rid,n);gainGatherXp(pid,rid,1,quiet); /* l'XP compte même sac plein */
  return n;
}
/* k récoltes d'un coup (métier très rapide ou retour d'absence) : un seul ajout au lieu de k boucles, pour ne pas figer le jeu */
function gainGatherN(pid,rid,k,quiet){if(!(k>0))return 0;if(k<=5){let t=0;for(let i=0;i<k;i++)t+=gainGather(pid,rid,quiet);return t}
  const p=S.jobs[pid],pd=Math.min(1,Math.min(.5,p.lvl/120)+talV("t_double")/100);const n=addRes(rid,k+Math.round(k*pd));if(n)qProg("gather",rid,n);
  const ch=Math.min(20,k);for(let i=0;i<ch;i++)gainGatherXp(pid,rid,k/ch,quiet);return n}

