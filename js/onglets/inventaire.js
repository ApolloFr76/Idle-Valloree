/* Onglet Inventaire (équipement, sac, trophées). */
let selSlot=null,selInv=null,invF="all";
const ikind=it=>it.slot==="familier"?"fam":it.slot==="trophee"?"tro":"equip";
function freeSlot(it){const ks=Object.keys(EQ).filter(k=>EQ[k].t===it.slot);return ks.find(k=>!S.equip[k])}
function equipItem(u,target){
  const inst=S.items.find(x=>x.u===u);if(!inst)return;const it=ITEMS[inst.id];
  if(S.lvl<it.lvl){toast(`Niveau ${it.lvl} requis`);return}
  if(it.slot==="trophee"&&Object.entries(S.equip).some(([k,v])=>v!==u&&k.startsWith("trophee")&&S.items.find(x=>x.u===v)?.id===it.id)){toast("Ce trophée est déjà équipé");return}
  const ks=Object.keys(EQ).filter(k=>EQ[k].t===it.slot);
  const okT=target&&ks.includes(target),k=(okT&&!S.equip[target])?target:(ks.find(k=>!S.equip[k])||(okT?target:ks[0]));
  for(const kk in S.equip)if(S.equip[kk]===u)delete S.equip[kk];
  S.equip[k]=u;selSlot=k;selInv=null;selLast="slot";S.hp=Math.min(S.hp,stats().maxHp);if(typeof drawHero==="function")drawHero();
}
/* Objets protégés : verrouillés à la main (inst.lk) ou rangés dans une tenue. Jamais vendus, ni un par un, ni en groupe. */
const inOutfit=u=>(S.outfits||[]).some(o=>o&&o.eq&&Object.values(o.eq).includes(u));
const isLk=i=>!!(i&&(i.lk||inOutfit(i.u)));
/* ---------- Recyclage et fusion des pièces du sac ---------- */
/* Recycler rend une part des matériaux de la recette selon la rareté (25 / 35 / 50 / 70 %) et la moitié des écus
   dépensés en enchantements réussis. Jamais les pièces portées, protégées (verrou, tenue) ni les trophées. */
const RECY=[.25,.35,.5,.7];
const recyOk=i=>{const it=i&&ITEMS[i.id];return!!(it&&it.recipe&&it.slot!=="trophee"&&!isLk(i)&&!new Set(Object.values(S.equip)).has(i.u))};
function recyGain(i){const it=ITEMS[i.id],p=RECY[i.r||0]||.25,m={};it.recipe.forEach(([x,q])=>{const n=Math.floor(craftQ(q)*p);if(n>0)m[x]=(m[x]||0)+n});
  let ec=0;for(let k=0;k<(i.e||0);k++)ec+=enchCost({id:i.id,e:k});return{m,ec:Math.round(ec/2)}}
function recycle(list){let ec=0,n=0;const m={};list.filter(recyOk).forEach(i=>{const g=recyGain(i);for(const x in g.m)m[x]=(m[x]||0)+g.m[x];ec+=g.ec;n++;S.items=S.items.filter(y=>y.u!==i.u)});
  if(!n)return;for(const x in m)addRes(x,m[x]);if(ec)gainEcus(ec);const txt=Object.entries(m).map(([x,q])=>`${fmt(q)} ${RES[x].name}`).join(", ")||"rien";
  log(`Recyclage de ${n} pièce${n>1?"s":""} : ${txt}${ec?` et ${fmt(ec)} écus`:""}.`,"g");toast(`${n} pièce${n>1?"s":""} recyclée${n>1?"s":""} : ${txt}${ec?` · +${fmt(ec)} écus`:""}`,1);sfx("coin");dirty=true}
/* Fusion : 3 pièces identiques de même rareté → 1 pièce de la rareté au-dessus, qui garde le meilleur enchantement des trois */
function fuseMates(i){return S.items.filter(x=>x.u!==i.u&&x.id===i.id&&(x.r||0)===(i.r||0)&&recyOk(x)).sort((a,b)=>(a.e||0)-(b.e||0))}
function fuse(u){const i=S.items.find(x=>x.u===u);if(!i||!recyOk(i)||(i.r||0)>=3)return;const mates=fuseMates(i).slice(0,2);if(mates.length<2)return;
  const all=[i,...mates],e=Math.max(...all.map(x=>x.e||0)),r=(i.r||0)+1,ids=new Set(all.map(x=>x.u));S.items=S.items.filter(x=>!ids.has(x.u));
  const n={u:S.uid++,id:i.id,e,r};S.items.push(n);mx("bestRar",r);if(r===3)inc("legend");selInv="u:"+n.u;
  log(`Fusion : 3× ${ITEMS[i.id].name} → <span style="color:${RAR[r].c}">${RAR[r].n}</span>${e?` +${e}`:""}.`,"g");toast(`Fusion réussie : ${ITEMS[i.id].name} ${RAR[r].n.toLowerCase()}${e?` +${e}`:""}`,1);
  if(r>=2){sfx("level");FX.flash(RAR[r].c)}else sfx("anvil");dirty=true}
/* aperçu du prochain enchantement : statistiques de la pièce et effet sur vos dégâts par seconde et votre vie */
function enchPreview(inst){const e=inst.e||0;if(e>=10)return"";const a=itemStats(inst),b=itemStats({...inst,e:e+1}),s0=stats();inst.e=e+1;let s1;try{s1=stats()}finally{inst.e=e}
  const pc=(x,y)=>x>0?((y/x-1)*100):0,f=v=>(v>=0?"+":"")+v.toFixed(1).replace(".",",")+" %",d=pc(s0.dps,s1.dps),h=pc(s0.maxHp,s1.maxHp);
  const st=Object.keys(b).filter(k=>b[k]!==a[k]).map(k=>`${STAT_LBL[k]?STAT_LBL[k].replace(" (tous éléments)",""):k} ${fmt(a[k])} → <b>${fmt(b[k])}</b>`).join(" · ");
  return`<div class="enchprev small"><span class="muted">Si l'enchantement +${e+1} réussit :</span> ${st}${Math.abs(d)>=.05?` · dégâts/s <b class="${d>=0?"up":"dn"}">${f(d)}</b>`:""}${Math.abs(h)>=.05?` · vie <b class="${h>=0?"up":"dn"}">${f(h)}</b>`:""}</div>`}
const lockBtn=inst=>`<button class="btn" data-a="lockItem" data-u="${inst.u}" title="Un objet verrouillé n'est jamais vendu">${inst.lk?"Déverrouiller":"Verrouiller"}</button>`;
const OUTFITS=3;
function outfitSave(i){S.outfits=S.outfits||[];const eq={};for(const k in S.equip)if(S.equip[k]!=null&&S.items.some(x=>x.u===S.equip[k]))eq[k]=S.equip[k];S.outfits[i]={eq};toast(`Tenue ${i+1} enregistrée (${Object.keys(eq).length} pièces)`,1)}
function outfitWear(i){const o=(S.outfits||[])[i];if(!o||!o.eq)return;let miss=0,low=0;const ne={};
  for(const k in o.eq){const inst=S.items.find(x=>x.u===o.eq[k]);if(!inst||!EQ[k]){miss++;continue}if(S.lvl<ITEMS[inst.id].lvl){low++;continue}ne[k]=inst.u}
  S.equip=ne;selInv=null;S.hp=Math.min(S.hp,stats().maxHp);potSig="";mbSig="";if(typeof drawHero==="function")drawHero();toast(`Tenue ${i+1} portée${miss?` · ${miss} pièce${miss>1?"s":""} introuvable${miss>1?"s":""}`:""}${low?` · ${low} pièce${low>1?"s":""} de trop haut niveau`:""}`,1)}
/* Supprimer une tenue : premier clic = demande de confirmation, second clic = suppression. Les objets restent dans le sac. */
let ofDelArm=-1;
function outfitDel(i){if(!(S.outfits||[])[i])return;if(ofDelArm!==i){ofDelArm=i;return}ofDelArm=-1;S.outfits[i]=null;toast(`Tenue ${i+1} supprimée (ses objets restent dans le sac)`,1)}
const outfitsHTML=()=>`<div class="outfits"><span class="small muted">Tenues</span>${Array.from({length:OUTFITS},(_,i)=>{const o=(S.outfits||[])[i],n=o&&o.eq?Object.keys(o.eq).length:0;
  return`<div class="ofit"><button class="btn${n?" pri":""}" data-a="ofWear" data-i="${i}" ${n?"":"disabled"} title="${n?"Porter cette tenue":"Tenue vide : enregistrez d'abord votre équipement"}">Tenue ${i+1}${n?` · ${n}`:""}</button><button class="btn" data-a="ofSave" data-i="${i}" title="Enregistrer l'équipement porté dans la tenue ${i+1}">Enregistrer</button>${n?`<button class="btn${ofDelArm===i?" dng":""}" data-a="ofDel" data-i="${i}" title="Vider la tenue ${i+1} : ses objets restent dans le sac mais ne sont plus protégés de la vente">${ofDelArm===i?"Confirmer ?":"Supprimer"}</button>`:""}</div>`}).join("")}</div>`;
function enchInfo(inst){const e=inst.e||0;return{e,cost:enchCost(inst),ch:Math.round(Math.max(.2,.9-.07*e)*100)}}
let selLast="slot",invP=0,invSub="all",invMode="bag",tmSlot="coiffe",tmZone=-1,tmCls="all";
/* recherche par nom, filtre de rareté, vente groupée de ce qui est affiché (en deux clics : vendre puis confirmer) */
let invQ="",invRar=-1,invSellArm=false;
const invNorm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
/* objets et ressources affichés dans le sac selon l'onglet, la catégorie, la rareté et la recherche */
function invView(eq){const q=invNorm(invQ.trim()),subOk=it=>invSub==="all"||(invF==="equip"?it.slot===invSub:invF==="fam"?it.kind===invSub:true);
  const items=invF==="res"?[]:S.items.filter(i=>!eq.has(i.u)&&ITEMS[i.id]&&(invF==="all"||invF===ikind(ITEMS[i.id]))&&subOk(ITEMS[i.id])&&(invRar<0||(i.r||0)===invRar)&&(!q||invNorm(ITEMS[i.id].name).includes(q)));
  const res=(invF==="all"||invF==="res")&&invRar<0?Object.keys(S.res).filter(k=>S.res[k]>0&&RES[k]&&(invSub==="all"||(invSub==="d"||invSub==="p"?RES[k].kind===invSub:RES[k].prof===invSub))&&(!q||invNorm(RES[k].name).includes(q))).sort((a,b)=>RES[a].kind.localeCompare(RES[b].kind)||RES[a].price-RES[b].price):[];
  return{items,res}}
/* ce que la vente groupée vend : tout l'affichage sauf les clés de boss, et les potions seulement dans la catégorie Potions */
function invSellList(items,res){const its=items.filter(i=>!isLk(i)),rs=res.filter(k=>RES[k].kind!=="k"&&(RES[k].kind!=="p"||invSub==="p"));
  let v=0;its.forEach(i=>{const it=ITEMS[i.id];v+=Math.round(it.price*(1+.2*(i.e||0))*sellMult()*rarOf(i).m)});rs.forEach(k=>v+=priceOf(k)*(S.res[k]||0));return{its,rs,v,n:its.length+rs.reduce((a,k)=>a+(S.res[k]||0),0)}}
function invSellDo(L){if(!L.n)return;let g=0;const set=new Set(L.its);S.items=S.items.filter(x=>!set.has(x));L.its.forEach(i=>{const it=ITEMS[i.id];g+=Math.round(it.price*(1+.2*(i.e||0))*sellMult()*rarOf(i).m)});g=L.its.length?gainEcus(g):0;
  L.rs.forEach(k=>{g+=sellRes(k,S.res[k]||0)});sfx("coin");selInv=null;invSellArm=false;toast(`${fmt(L.n)} objets et ressources vendus : +${fmt(g)} écus`);log(`Vente groupée : ${fmt(L.n)} objets et ressources vendus pour ${fmt(g)} écus.`,"g")}
const SUBS={all:[["all","Toutes catégories"]],equip:[["all","Toutes catégories"],...SLOTS.map(x=>[x.id,x.name])],fam:[["all","Toutes catégories"],["Familier","Familiers"],["Monture","Montures"]],tro:[["all","Toutes catégories"]],res:[["all","Toutes catégories"],["d","Butin de monstre"],["bucheron","Bois"],["mineur","Minerais"],["paysan","Céréales"],["herboriste","Herbes"],["p","Potions"]]};
/* boutons Recycler / Fusionner de la fiche d'une pièce du sac */
function recyRow(inst,sk,nS){if(!recyOk(inst))return"";const g=recyGain(inst),gt=Object.entries(g.m).map(([x,q])=>`${fmt(q)} ${RES[x].name}`).join(", ")+(g.ec?` · ${fmt(g.ec)} écus`:""),
  mates=fuseMates(inst).length,r=inst.r||0;
  return`<div class="row recy"><button class="btn" data-a="recy" data-u="${inst.u}" title="Rend ${Math.round(RECY[r]*100)} % des matériaux de la recette${inst.e?" et la moitié des écus d'enchantement":""}">Recycler · ${gt||"rien"}</button>${nS>1?`<button class="btn" data-a="recyStack" data-k="${sk}">Recycler la pile (${nS})</button>`:""}${r<3?`<button class="btn${mates>=2?" pri":""}" data-a="fuse" data-u="${inst.u}" ${mates>=2?"":"disabled"} title="3 pièces identiques ${RAR[r].n.toLowerCase()}s → 1 pièce ${RAR[r+1].n.toLowerCase()}, avec le meilleur enchantement des trois">Fusionner 3 → <span style="color:${RAR[r+1].c}">${RAR[r+1].n}</span> (${Math.min(3,mates+1)}/3)</button>`:""}</div>`}
function pInv(){
  const st=stats(),C=CLASSES[S.cls],need=xpNeed(S.lvl),eq=new Set(Object.values(S.equip));
  const slotBtn=k=>{const u=S.equip[k],inst=u&&S.items.find(i=>i.u===u),it=inst&&ITEMS[inst.id],hasTm=!!(S.transmog&&S.transmog[k]);
    return`<button class="eslot${it?" full":""}${selSlot===k&&selLast==="slot"?" on":""}" data-a="selSlot" data-s="${k}" title="${it?esc(it.name):EQ[k].n}${hasTm?" · apparence personnalisée":""}" ${it?`style="--ic:${itCol(it)};${inst.r?`border-color:${rarOf(inst).c}`:""}"`:""}>${it?itIcon(it):glyph(EQ[k].t)}${it&&inst.e?`<span class="badge">+${inst.e}</span>`:""}${hasTm?`<span class="tmbadge" title="Apparence personnalisée">✦</span>`:""}${it?"":`<span class="lb">${EQ[k].n}</span>`}</button>`};
  /* fiche de l'objet sélectionné (emplacement ou sac) */
  let dl=`<span class="small muted" style="margin:auto">Sélectionnez un objet · double-clic pour équiper ou retirer</span>`;
  if(selLast==="slot"&&selSlot){const u=S.equip[selSlot],inst=u&&S.items.find(i=>i.u===u);
    if(inst){const it=ITEMS[inst.id],E=enchInfo(inst);
      dl=`<span class="small muted">${EQ[selSlot].n} · porté</span><span class="iname" style="color:${rarOf(inst).c}">${it.name}${E.e?` <em>+${E.e}</em>`:""} <span class="tag">${rarOf(inst).n}</span></span><span class="istats">${statsTxt(itemStats(inst))}</span>${it.noEnch?"":enchPreview(inst)}<div class="row">${it.noEnch?"":E.e<10?`<button class="btn pri" data-a="ench" data-u="${u}" ${S.ecus<E.cost?"disabled":""}>Enchanter · ${fmt(E.cost)} écus · ${E.ch} %</button>`:`<span class="tag">Enchantement max</span>`}<button class="btn" data-a="unequip" data-s="${selSlot}">Retirer</button>${lockBtn(inst)}</div>`}
    else{const t=EQ[selSlot].t,n=S.items.filter(i=>!eq.has(i.u)&&ITEMS[i.id].slot===t).length;
      dl=`<span class="iname">${EQ[selSlot].n} · vide</span><span class="small muted">${n?`${n} objet${n>1?"s":""} compatible${n>1?"s":""} dans le sac.`:t==="trophee"?"Les trophées tombent rarement sur les monstres.":t==="familier"?"Fabriquez une monture ou un familier dans l'Atelier.":"Fabriquez cette pièce dans l'Atelier."}</span>`}}
  if(selLast==="inv"&&selInv&&selInv[0]==="u"){const inst=S.items.find(i=>i.u===+selInv.slice(2));if(inst&&!eq.has(inst.u)){const it=ITEMS[inst.id],sv=Math.round(it.price*(1+.2*(inst.e||0))*sellMult()*rarOf(inst).m),sk=stackKey(inst),nS=S.items.filter(x=>!eq.has(x.u)&&stackKey(x)===sk&&!isLk(x)).length,lk=isLk(inst);
    dl=`<span class="small muted">${it.kind||EQ[it.slot]?.n||""} · niveau ${it.lvl}</span><span class="iname" style="color:${rarOf(inst).c}">${it.name}${inst.e?` <em>+${inst.e}</em>`:""} <span class="tag">${rarOf(inst).n}</span>${nS>1?` <span class="muted num">×${nS}</span>`:""}</span><span class="istats">${statsTxt(itemStats(inst))}</span><div class="row"><button class="btn pri" data-a="equip" data-u="${inst.u}" ${S.lvl<it.lvl?"disabled":""}>Équiper</button>${lk?`<span class="tag" title="${inst.lk?"Verrouillé":"Rangé dans une tenue"}">Protégé</span>`:`<button class="btn" data-a="sellItem" data-u="${inst.u}">Vendre · ${fmt(sv)} écus</button>`}${lockBtn(inst)}${nS>1?`<button class="btn" data-a="sellStack" data-k="${sk}">Tout vendre (${nS}) · ${fmt(sv*nS)}</button>`:""}</div>${recyRow(inst,sk,nS)}`}}
  if(selLast==="inv"&&selInv&&selInv[0]==="r"){const k=selInv.slice(2),r=RES[k],q=S.res[k]||0;if(q>0)
    dl=`<span class="small muted">${kindLabel(r)}</span><span class="iname">${r.name} <span class="muted num">×${fmt(q)}</span></span><span class="istats">${r.txt?r.txt+" · ":""}${priceOf(k)} écus l'unité${r.kind!=="k"?` · cours ×${mkOf(k).toFixed(2)} ${trend(k)}`:""}</span><div class="row">${r.kind==="p"?`<button class="btn pri" data-a="drink" data-r="${k}">Boire</button>`:""}<button class="btn" data-a="sell" data-r="${k}" data-n="1">Vendre 1</button><button class="btn" data-a="sell" data-r="${k}" data-n="10" ${q<10?"disabled":""}>Vendre 10</button><button class="btn pri" data-a="sell" data-r="${k}" data-n="all">Tout vendre · ${fmt(q*priceOf(k))}</button></div>${r.kind!=="k"&&r.kind!=="p"?`<div class="row asell"><label class="autot" data-tip="up:vendeur"><input type="checkbox" data-sell="${k}" ${sellAuto(k)?"checked":""}> Vente auto${up("vendeur")?"":" (Colporteur)"}</label><label class="small">Garder toujours <input type="number" class="keepn" min="0" step="10" data-keep="${k}" value="${sellKeep(k)}"></label></div>`:""}`}
  const noSel=dl.startsWith(`<span class="small muted" style="margin:auto">`);
  const tmN=Object.keys(S.transmog||{}).length;
  const L=`<div class="invL">
    <div class="doll"><div class="dcol">${DOLL_L.map(slotBtn).join("")}</div>
      <div class="dmid">${heroSVG(S.cls,heroArm())}<label class="autot armtog"><input type="checkbox" data-opt="showArmor" ${S.opt.showArmor!==false?"checked":""}> Afficher l'armure</label><button class="btn${invMode==="transmog"?" pri":""} tmtog" data-a="tmToggle" title="Personnaliser l'apparence de votre héros avec vos équipements débloqués">Apparence${tmN?` (${tmN})`:""}</button><span class="nm">${esc(S.name)}</span><span class="small muted">${C.name} · niv. ${S.lvl}</span><span class="small muted num">${fmt(st.maxHp)} PV · ${fmt(st.dps)} dég./s</span></div>
      <div class="dcol">${DOLL_R.map(slotBtn).join("")}</div></div>
    <div class="trophies">${DOLL_B.map(slotBtn).join("")}</div>${outfitsHTML()}
    ${(sc=>Object.keys(sc).length?`<div class="setlist">${Object.keys(sc).map(z=>setBox(z,sc[z],true)).join("")}</div>`:`<div class="setb small">Portez plusieurs pièces d'une même panoplie : chaque palier débloque un bonus (et un bonus signature à 4 pièces pour votre classe).</div>`)(setCounts())}</div>`;
  /* sac */
  const {items,res}=invView(eq);
  const grp=new Map();items.forEach(i=>{const k=stackKey(i);if(!grp.has(k))grp.set(k,{i,n:0,us:[]});const g=grp.get(k);g.n++;g.us.push(i.u)});
  const selU=selInv&&selInv[0]==="u"?+selInv.slice(2):null;
  const all=[...[...grp.values()].map(g=>({t:"u",i:g.us.includes(selU)?S.items.find(x=>x.u===selU):g.i,n:g.n,us:g.us})),...res.map(k=>({t:"r",k}))],PER=36,pages=Math.max(1,Math.ceil(all.length/PER));
  invP=Math.min(invP,pages-1);
  const tiles=all.slice(invP*PER,invP*PER+PER).map(e=>{if(e.t==="u"){const i=e.i,it=ITEMS[i.id];return`<button class="tile${e.us.includes(selU)&&selLast==="inv"?" on":""}" data-a="selInv" data-v="u:${i.u}" title="${esc(it.name)}" style="--ic:${itCol(it)};${i.r?`border-color:${rarOf(i).c};box-shadow:inset 0 0 12px ${rarOf(i).c}44`:""}">${itIcon(it)}${i.e?`<span class="badge">+${i.e}</span>`:""}${isLk(i)?`<span class="lkb" title="Protégé"></span>`:""}${e.n>1?`<span class="q num">×${e.n}</span>`:""}</button>`}
    const r=RES[e.k];return`<button class="tile${selInv==="r:"+e.k&&selLast==="inv"?" on":""}" data-a="selInv" data-v="r:${e.k}" title="${esc(r.name)}" style="--ic:${resCol(r)}">${resIcon(r)}<span class="q num">${fmt(S.res[e.k])}</span></button>`}).join("");
  const F=[["all","Tout","all"],["equip","Équipements","arme"],["fam","Montures et familiers","familier"],["tro","Trophées","trophee"],["res","Ressources","drop"]];
  const cap=bagCap(),effCap=arb("t7")?cap*2:cap;
  if(invMode==="transmog"){
    const skins=S.skins||{},tm=S.transmog||{};
    const allVis=Object.values(ITEMS).filter(it=>VIS_SLOTS.includes(it.slot)&&it.set&&SETS[it.set]);
    const unlAll=allVis.filter(it=>skins[it.id]);
    const list=unlAll.filter(it=>it.slot===tmSlot&&(tmZone<0||it.z===tmZone)&&(tmCls==="all"||(tmCls==="mine"?it.cls===S.cls:tmCls==="boss"?!!it.boss:it.cls===tmCls)))
      .sort((a,b)=>a.z-b.z||(b.boss?1:0)-(a.boss?1:0)||a.name.localeCompare(b.name));
    const curRealU=S.equip[tmSlot],curReal=curRealU&&S.items.find(x=>x.u===curRealU);
    const curTmId=tm[tmSlot],curTmIt=curTmId&&ITEMS[curTmId];
    const tmSlotBtn=sl=>{const tid=tm[sl],ru=S.equip[sl],ri=ru&&S.items.find(x=>x.u===ru),it=tid?ITEMS[tid]:ri?ITEMS[ri.id]:null;
      return`<button class="tmslot${tmSlot===sl?" on":""}${tid?" custom":""}" data-a="tmSlot" data-s="${sl}" title="${EQ[sl].n}${tid?" · apparence personnalisée":""}">${it?itIcon(it):glyph(sl)}<span>${EQ[sl].n}</span>${tid?`<i class="tmdot"></i>`:""}</button>`};
    const R=`<div class="invR tmdock">
      <div class="tmhead"><div><b>Garde-robe</b><span class="small muted"> · ${unlAll.length} / ${allVis.length} apparences débloquées</span></div><div class="row"><button class="btn" data-a="tmResetAll" ${tmN?"":"disabled"}>Tout réinitialiser</button><button class="btn pri" data-a="tmToggle">Retour au sac</button></div></div>
      <p class="small muted" style="margin:0">Remplacez l'apparence de votre héros sans changer vos statistiques. Chaque équipement obtenu dans l'Atelier ou les coffres débloque définitivement son apparence (conservée après Oméga).</p>
      <div class="tmslots">${VIS_SLOTS.map(tmSlotBtn).join("")}</div>
      <div class="tmcur"><div class="small"><b>${EQ[tmSlot].n}</b> · ${curTmIt?`Apparence : <b style="color:var(--gold)">${curTmIt.name}</b>`:`Apparence réelle (${curReal?ITEMS[curReal.id].name:"aucune pièce"})`}</div><button class="btn" data-a="tmClear" data-s="${tmSlot}" ${curTmIt?"":"disabled"}>Apparence réelle</button></div>
      <div class="tmtools"><select id="tmZone" aria-label="Zone"><option value="-1">Toutes les zones</option>${ZONES.map(z=>`<option value="${z.i}" ${tmZone===z.i?"selected":""}>${z.name}</option>`).join("")}</select><select id="tmCls" aria-label="Classe"><option value="all" ${tmCls==="all"?"selected":""}>Toutes les classes</option><option value="mine" ${tmCls==="mine"?"selected":""}>Ma classe (${CLASSES[S.cls].name})</option><option value="boss" ${tmCls==="boss"?"selected":""}>Boss</option>${CLS_KEYS.map(c=>`<option value="${c}" ${tmCls===c?"selected":""}>${CLASSES[c].name}</option>`).join("")}</select></div>
      <div class="tmgrid">${list.length?list.map(it=>{const on=curTmId===it.id;return`<button class="tmtile${on?" on":""}" data-a="tmPick" data-s="${tmSlot}" data-i="${it.id}" data-tip="i:${it.id}" style="--ic:${itCol(it)}">${itIcon(it)}<div class="tminf"><b>${it.name}</b><span class="small muted">${ZONES[it.z].name} · ${it.boss?"Boss":CLASSES[it.cls].name}</span></div></button>`}).join(""):`<p class="small muted empty">${unlAll.some(it=>it.slot===tmSlot)?"Aucune apparence ne correspond à ces filtres.":"Aucune apparence débloquée pour cet emplacement. Fabriquez des équipements dans l'Atelier pour enrichir votre garde-robe."}</p>`}</div>
    </div>`;
    return`<div class="invsplit">${L}${R}</div>`;
  }
  const R=`<div class="invR">
    <div class="itabs">${F.map(([k,n,g])=>`<button class="itab${invF===k?" on":""}" data-a="filt" data-f="${k}" title="${n}" aria-label="${n}">${glyph(g)}</button>`).join("")}</div>
    <select id="invSub" aria-label="Catégorie">${SUBS[invF].map(([k,n])=>`<option value="${k}" ${invSub===k?"selected":""}>${n}</option>`).join("")}</select>
    <div class="invtools"><input id="invSearch" type="text" placeholder="Rechercher par nom" value="${esc(invQ)}" autocomplete="off" spellcheck="false" aria-label="Rechercher dans le sac">${invF==="res"?"":`<select id="invRar" aria-label="Rareté"><option value="-1">Toutes raretés</option>${RAR.map((r,i)=>`<option value="${i}" ${invRar===i?"selected":""}>${r.n}</option>`).join("")}</select>`}</div>
    ${(L=>!L.n?"":invSellArm?`<div class="invsell arm"><span class="small">Vendre les <b>${fmt(L.n)}</b> objets et ressources affichés pour environ <b>${fmt(L.v)}</b> écus ?</span><button class="btn dng" data-a="invSellAll">Confirmer la vente</button><button class="btn" data-a="invSellNo">Annuler</button></div>`
      :`<div class="invsell"><button class="btn" data-a="invSellAll" title="Vend tout ce qui est affiché avec ces filtres, trophées compris (sauf l'équipement porté, les clés de boss, et les potions hors catégorie Potions)">Vendre tout l'affichage · ${fmt(L.n)} · ≈ ${fmt(L.v)} écus</button></div>`)(invSellList(items,res))}
    <div class="igrid">${tiles||`<p class="small muted empty">Rien dans cette catégorie.</p>`}</div>
    <div class="pager"><button class="btn" data-a="page" data-d="-1" ${invP<=0?"disabled":""} aria-label="Page précédente">◀</button><span class="num">${invP+1} / ${pages}</span><button class="btn" data-a="page" data-d="1" ${invP>=pages-1?"disabled":""} aria-label="Page suivante">▶</button></div>
    <div class="detail idock${noSel?" nosel":""}" aria-live="polite">${dl}</div>
    <div class="wallet">
      <div class="wrow"><span class="muted">Écus</span><b class="num">${fmt(S.ecus)} <span class="coin"></span></b></div>
      <div><div class="wrow"><span class="muted">Niveau ${S.lvl}</span><span class="num muted">${S.lvl>=lvlMax()?"max":`${fmt(S.xp)} / ${fmt(need)} XP`}</span></div><div class="bar xp" style="margin-top:4px"><i style="width:${S.lvl>=lvlMax()?100:S.xp/need*100}%"></i></div></div>
      <div title="En ligne, le stockage est illimité. Cette capacité correspond au nombre de secondes où le jeu farm en AFK."><div class="wrow"><span class="muted">Stockage AFK (illimité en ligne)</span><span class="num muted">${dur(cap)} (${fmt(cap)} s)${arb("t7")?` · rendement ×2 (${dur(effCap)})`:""}</span></div></div>
    </div></div>`;
  return`<div class="invsplit">${L}${R}</div>`;
}
