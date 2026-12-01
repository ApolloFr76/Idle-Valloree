/* Info-bulles au survol (data-tip). */
/* ================= Info-bulles au survol ================= */
/* Comparaison avec la pièce portée au même endroit (la plus faible des deux pour les anneaux) : chaque statistique
   « portée → celle-ci » en vert ou en rouge, puis l'effet réel sur vos dégâts par seconde et votre vie si vous l'équipiez. */
function tipCompare(it,inst,st){const ks=Object.keys(EQ).filter(k=>EQ[k].t===it.slot),sum=o=>Object.values(o).reduce((a,b)=>a+Math.max(0,b),0);
  let slot=ks.find(k=>!S.equip[k]),ci=null;if(!slot){const L=ks.map(k=>[k,S.items.find(x=>x.u===S.equip[k])]).filter(x=>x[1]).sort((a,b)=>sum(itemStats(a[1]))-sum(itemStats(b[1])));if(!L.length)return"";[slot,ci]=L[0]}
  const a=ci?itemStats(ci):{},keys=[...new Set([...Object.keys(a),...Object.keys(st)])],lbl=k=>k==="crit"?"% critique":STAT_LBL[k];
  let h=`<div class="tsep"></div><div class="tt">${ci?`Comparé à ${ITEMS[ci.id].name}${ci.e?" +"+ci.e:""} :`:"Emplacement libre :"}</div>`;
  h+=keys.map(k=>{const x=a[k]||0,y=st[k]||0,d=y-x;return d?`<div class="${d>0?"ts":"tn"}">${lbl(k)} : ${fmt(x)} → <b>${fmt(y)}</b> (${d>0?"+":""}${fmt(d)})</div>`:""}).join("")||`<div class="tt">statistiques identiques</div>`;
  /* effet réel (panoplies et bonus compris) : on équipe la pièce le temps du calcul, sans rien changer à la partie */
  if(S.lvl>=it.lvl){const tmp=inst||{u:-1,id:it.id,e:0,r:0},add=!inst,old=S.equip[slot],s0=stats();let s1;if(add)S.items.push(tmp);S.equip[slot]=tmp.u;
    try{s1=stats()}finally{if(old==null)delete S.equip[slot];else S.equip[slot]=old;if(add)S.items.pop()}
    const pc=(x,y)=>x>0?(y/x-1)*100:0,f=v=>`${v>=0?"+":""}${v.toFixed(1).replace(".",",")} %`,d=pc(s0.dps,s1.dps),hp=pc(s0.maxHp,s1.maxHp);
    h+=`<div class="tt">Si vous l'équipez${inst?"":" (commune, +0)"} : dégâts/s <b class="${d>=0?"ts":"tn"}">${f(d)}</b> · vie <b class="${hp>=0?"ts":"tn"}">${f(hp)}</b></div>`}
  return h}
function tipItem(it,inst){
  const r=inst?rarOf(inst):null,st=inst?itemStats(inst):it.stats,lvlOk=S.lvl>=it.lvl,eqs=new Set(Object.values(S.equip)),worn=inst&&eqs.has(inst.u);
  let h=`<h4 style="color:${r?r.c:"var(--fg)"}">${it.name}${inst&&inst.e?` +${inst.e}`:""}</h4><div class="tt">${inst?r.n+" · ":""}${it.kind||EQ[it.slot]?.n||""}${worn?" · porté":""}</div><div class="${lvlOk?"tt":"tn"}">Niveau requis : ${it.lvl}</div><div class="tsep"></div>`;
  h+=Object.entries(st).map(([k,v])=>`<div class="${v<0?"tn":"ts"}">${k==="crit"?`+${v} % critique`:`${v<0?"":"+"}${fmt(v)} ${STAT_LBL[k]}`}</div>`).join("");
  if(!worn&&EQ&&Object.keys(EQ).some(k=>EQ[k].t===it.slot))h+=tipCompare(it,inst,st);
  if(!it.noSet&&it.set&&SETS[it.set]){const T=SETS[it.set],sc=setCounts()[it.set]||0,nx=setSteps(it.set).find(n=>n>sc),cb=setClsBonus(it.set),act=setClsActive(it.set);
    h+=`<div class="tsep"></div><div class="tg">Panoplie ${T.name} · ${Math.min(T.n,sc)}/${T.n} portées</div><div class="tt">${T.boss?"Panoplie de boss · toutes classes":`Panoplie de classe : ${CLASSES[T.cls].name}`}</div><div class="tt">À farmer : ${MON[T.mon].name}</div>${cb?`<div class="${sc>=4&&act?"ts":"tt"}">${sc>=4&&act?"★":"☆"} Bonus ${CLASSES[T.cls].name} (4 p.) : ${statsTxt(cb)}${act?"":" (inactif pour votre classe)"}</div>`:""}${nx?`<div class="tt">À ${nx} pièces : ${statsTxt(SETB(it.set)[nx])}</div>`:`<div class="tt">Tous les paliers sont actifs</div>`}`}
  if(typeof VIS_SLOTS!=="undefined"&&VIS_SLOTS.includes(it.slot)&&it.set)h+=`<div class="${S.skins&&S.skins[it.id]?"ts":"tt"}">${S.skins&&S.skins[it.id]?"✦ Apparence débloquée (Garde-robe)":"◇ Apparence débloquée à l'obtention"}</div>`;
  if(!inst&&it.recipe.length)h+=`<div class="tsep"></div><div class="tt">Recette : ${it.recipe.map(([x,q])=>`${craftQ(q)}× ${RES[x].name} (${fmt(S.res[x]||0)})`).join(", ")}</div><div class="tt">Rareté obtenue au mini-jeu de forge</div>`;
  h+=`<div class="tsep"></div><div class="tt">Revente : ${fmt(Math.round(it.price*(inst?(1+.2*(inst.e||0))*r.m:1)*sellMult()))} écus</div>`;
  return h}
function tipRes(k){const r=RES[k],uses=Object.values(ITEMS).filter(i=>i.recipe.some(([x])=>x===k)).map(i=>i.name).concat(POTIONS.filter(p=>p[3].some(([x])=>x===k)).map(p=>p[1]));
  return`<h4>${r.name}</h4><div class="tt">${kindLabel(r)}</div>${r.txt?`<div class="ts">${r.txt}</div>`:""}${r.bk?`<div class="ts">Nécessaire pour défier ce boss (en plus des ${BOSS_KILLS} victoires) ; utilisée au début du combat.</div><div class="tt">Fabrication : ${r.recipe.map(([x,q])=>`${q}× ${RES[x].name} (${fmt(S.res[x]||0)})`).join(", ")}</div><div class="tt">Ou très rare sur les monstres de la zone (0,001 %)</div>`:""}<div class="tsep"></div><div>En stock : <b>${fmt(S.res[k]||0)}</b></div><div>Prix : <b>${priceOf(k)}</b> écus${r.kind!=="k"?` <span class="tt">(cours ×${mkOf(k).toFixed(2)} ${trend(k)})</span>`:""}</div>${uses.length?`<div class="tsep"></div><div class="tt">Sert à : ${uses.slice(0,5).join(", ")}${uses.length>5?` et ${uses.length-5} autres`:""}</div>`:""}`}
const STAT_INFO={vit:"Chaque point donne 2 points de vie.",sagesse:"Chaque point donne +1 % d'expérience.",agi:"Augmente la vitesse d'attaque et la chance d'esquive.",
  feu:"Chaque point donne +1 % de dégâts quand vous attaquez en Feu.",eau:"Chaque point donne +1 % de dégâts quand vous attaquez en Eau.",terre:"Chaque point donne +1 % de dégâts quand vous attaquez en Terre.",air:"Chaque point donne +1 % de dégâts quand vous attaquez en Air.",
  hp:"Quand ils tombent à 0, vous êtes K.O. pendant 5 secondes.",dmg:"Dégâts d'une attaque automatique, avant critique et résistances.",crit:"Chance qu'un coup soit critique, et multiplicateur appliqué. Au-delà de 100 %, le surplus (jusqu'à 200 %) donne des super critiques : dégâts critiques ×2.",
  dodge:"Chance d'éviter complètement une attaque de monstre.",prospection:"Augmente le butin, les écus et les chances de trophée. 100 = normal.",xp:"Expérience supplémentaire gagnée à chaque victoire.",dps:"Moyenne de vos dégâts par seconde, critiques compris (sans les compagnons)."};
const TL=(t,body)=>`<h4>${t}</h4>${body}`;
/* Texte d'un effet de sort (tous les types : coup, DoT, soin, bonus, invocation, rafale, écho, purge) */
function spFxTxt(f,st,C){const sm=st.spellMult||C.spellMult||1,x=v=>"×"+String(v).replace(".",","),D=DOTS[f.k];
  if(f.t==="hit")return`Dégâts : <b>~${fmt(st.hit*f.m*sm)}</b>`;
  if(f.t==="dot"&&D)return`${D.n} : <b>+${f.n}</b> charge${f.n>1?"s":""} (<b>~${fmt((st.dotPer&&st.dotPer[f.k]||0)*f.n)}</b>/s)`;
  if(f.t==="dot")return`Dégâts sur la durée : <b>~${fmt(st.hit*(f.m||0)*sm)}</b>/s pendant ${f.d||0} s`;
  if(f.t==="heal")return`Soin : <b>${fmt(st.maxHp*f.p)}</b> PV`;
  if(f.t==="summon")return`Invoque <b>${f.n}</b> esprit${f.n>1?"s":""} pendant ${f.d} s : <b>~${fmt(st.hit*f.m*sm*spiritF())}</b>/s chacun${spiritF()<1?` (esprits à ${Math.round(spiritF()*100)} % de leur force : 100 % au niveau ${CLASSES[S.cls].spiritRamp[1]+1})`:""}`;
  if(f.t==="multi")return`<b>${f.n}</b> frappes de <b>~${fmt(st.hit*f.m*sm)}</b>`;
  if(f.t==="echo")return`Renvoie les dégâts infligés ces <b>${f.s}</b> dernières secondes`;
  if(f.t==="combo")return`Combo : <b>+${f.n}</b> points, jusqu'à <b>${f.cap}</b> (au-delà, il faut cliquer)`;
  if(f.t==="tempo")return`Le combo ne retombe pas pendant <b>${f.d}</b> s`;
  if(f.t==="loot")return`Vole <b>~${fmt(farmGold(f.s)*lootMult())}</b> écus`;
  if(f.t==="seal")return`Explosion au bout de ${f.d} s : <b>~${fmt(st.hit*f.m*sm)}</b>`;
  if(f.t==="obel")return`Obélisque : <b>~${fmt(st.hit*f.m*sm)}</b>/s pendant ${f.d} s (${f.max} au plus, actuellement ${(S.obel||[]).filter(x=>x.until>S.time).length})`;
  if(f.t==="quake")return`Dégâts : <b>~${fmt(st.hit*f.m*sm*Math.max(.5,(S.obel||[]).filter(x=>x.until>S.time).length))}</b> avec vos obélisques actuels`;
  if(f.t==="heist")return`Le prochain monstre vaincu rapporte <b>×${f.m}</b> écus`;
  if(f.t==="final")return`Dégâts : <b>~${fmt(st.hit*(f.m+f.per*Math.floor(S.combo||0))*sm)}</b> avec votre combo actuel (${Math.floor(S.combo||0)})`;
  if(f.t==="brew")return`Boit gratuitement un élixir possédé pas encore actif, sinon soin de <b>${fmt(st.maxHp*(f.p||.25))}</b> PV`;
  if(f.t==="purge")return`Déclenche d'un coup tous les DoT du monstre, à <b>${Math.round(f.m*100)} %</b> de leurs dégâts restants`;
  if(f.t==="buff"){const L={dmg:"Dégâts",spd:"Vitesse d'attaque",def:"Dégâts subis",crit:"Critique",dot:"Dégâts des DoT",ally:"Dégâts des compagnons",cdr:"Temps de recharge",pros:"Prospection",xp:"Expérience",ecus:"Écus des monstres"};
    if(f.k==="dodge")return`Esquive <b>100 %</b> pendant ${f.d} s`;
    if(f.k==="turret")return`Obélisques <b>×${f.v}</b> plus rapides pendant ${f.d} s`;
    if(f.k==="rune")return`Bonus des enchantements <b>×${f.v}</b> pendant ${f.d} s (actuellement +${fmtPct((CLASSES[S.cls].runeK||0)*runeE()*100)} %)`;
    return`${L[f.k]||"Bonus"} ${f.k==="crit"?"+"+f.v+" %":x(f.v)} pendant ${f.d} s`}
  return""}
/* Attaque du monstre telle que le héros la subit : défense de classe, résistance (Terre) et buffs, cadence ralentie par la gelure */
function monAtkTip(m,st){const dmg=Math.max(1,Math.round(m.atk*st.def)),g=S.mdot&&S.mdot.gelure?Math.min(DOTS.gelure.max,S.mdot.gelure.n)*DOTS.gelure.slow:0,iv=String(+(2*(1+g)).toFixed(1)).replace(".",","),hits=Math.ceil(st.maxHp/dmg),dp=Math.round((1-st.def)*100);
  return`<div>Attaque : <b>${fmt(dmg)}</b> toutes les ${iv} s${g?` <span class="muted">(gelure)</span>`:""}</div><div class="ts">${dp?`${fmt(m.atk)} avant votre défense (${dp>0?"−":"+"}${Math.abs(dp)} %) · `:""}K.O. en ${hits} coup${hits>1?"s":""}${st.dodge>=.01?` · esquive ${Math.round(st.dodge*100)} %`:""}</div>`}
function tipFor(el){
  const v=el.dataset.v||el.dataset.tip;
  if(el.dataset.s&&!v){const u=S.equip[el.dataset.s],inst=u&&S.items.find(i=>i.u===u);return inst?tipItem(ITEMS[inst.id],inst):`<h4>${EQ[el.dataset.s].n}</h4><div class="tt">Emplacement vide</div>`}
  if(!v)return"";const c=v.indexOf(":"),t=v.slice(0,c),id=v.slice(c+1),st=stats(),sep='<div class="tsep"></div>';
  if(t==="u"){const inst=S.items.find(i=>i.u===+id);return inst?tipItem(ITEMS[inst.id],inst):""}
  if(t==="i")return ITEMS[id]?tipItem(ITEMS[id],null):"";
  if(t==="r")return RES[id]?tipRes(id):"";
  if(t==="s"&&id==="xp"){const n=omegaN(),bx=S.buffs.filter(b=>b.k==="xp").reduce((a,b)=>a*b.v,1);
    return TL("Bonus d'expérience",`<div class="tt">Expérience supplémentaire gagnée à chaque victoire. Les bonus se multiplient entre eux.</div>${sep}<div>Sagesse : <b>+${fmt(st.sagesse)} %</b></div><div>Équipement, panoplies, Poissonnédia : <b>+${fmt(st.pctXp)} %</b></div><div>Oméga ${n} : <b>×${(1+.1*n).toFixed(1).replace(".",",")}</b> (+10 % par Oméga)</div>${bx!==1?`<div>Boosts actifs : <b>×${bx.toFixed(2).replace(".",",")}</b></div>`:""}${evOn("nuit")?`<div>Nuit : <b>×1,5</b></div>`:""}<div class="tg">Total : +${fmt(Math.round((st.xpM-1)*100))} %</div>`)}
  if(t==="s"){const B=statBreak()[id],L={hp:"Points de vie",dmg:"Dégâts par coup",agi:"Agilité",crit:"Coups critiques",dodge:"Esquive",prospection:"Prospection",xp:"Bonus d'expérience",dps:"Dégâts par seconde"}[id]||STAT_LBL[id]||id;
    return TL(L,`<div class="tt">${STAT_INFO[id]||""}</div>${SEC[id]?`<div class="ts">Tous les ${SEC_STEP} points : ${SEC[id].asymp?`${SEC[id].f(secPct(1,SEC[id].max))} au 1er palier, puis rendement décroissant (${SEC[id].cap?`plafond ${SEC[id].cap} %`:`asymptote < ${SEC[id].max||SEC_ASYMP} %`})`:SEC[id].f(1)}</div><div>Bonus actuel : <b>${secTxt(id,st[id])}</b></div><div class="tt">Prochain palier à ${(Math.floor((st[id]||0)/SEC_STEP)+1)*SEC_STEP} points</div>`:""}${B?sep+`<div>Classe : <b>${fmt(B.base)}</b></div><div>Points investis : <b>${fmt(B.pts)}</b></div><div>Équipement : <b>${fmt(B.eq)}</b></div><div>Panoplies : <b>${fmt(B.set)}</b></div><div class="tg">Total : ${fmt(B.base+B.pts+B.eq+B.set)}</div>`:""}`)}
  /* Élément du monstre affiché à côté de son nom : faiblesse et résistances. */
  if(t==="mel"){const d=MON[id];if(!d)return"";const e=ELEMS[d.el];return TL(d.name,`<div>Élément : <b style="color:${e.c}">${e.n}</b></div><div>Faible : <b>${ELEMS[weakTo(d.el)].n}</b></div><div>Résiste : <b>${e.n}, ${ELEMS[BEATS[d.el]].n}</b></div>`)}
  if(t==="el"){const e=ELEMS[id];if(id==="neutre")return TL("Neutre",`<div class="tt">Aucun élément : ni bonus ni malus. Investissez des points en Feu, Eau, Terre ou Air pour choisir votre élément.</div>`);
    const w=weakTo(id),beat=BEATS[id];return TL(`<span style="color:${e.c}">${e.n}</span>`,`<div>Fort contre : <b>${ELEMS[beat].n}</b> (+${-RES_WEAK} % de dégâts)</div><div>Faible contre : <b>${ELEMS[w].n}</b></div>${sep}<div class="tt">Monstres ${e.n} : ${Object.values(MON).filter(m=>m.el===id&&!m.boss).map(m=>m.name).join(", ")}</div>`)}
  if(t==="sp"){const sp=CLASSES[S.cls].spells.find(x=>x.id===id),C=CLASSES[S.cls];if(!sp)return"";const fx=sp.fx.map(f=>spFxTxt(f,st,C)).map(x=>`<div class="ts">${x}</div>`).join("");
    const rem=Math.max(0,(S.cds[sp.id]||0)-S.time);return TL(sp.name,`<div class="tt">Niveau ${sp.lvl} · recharge ${(+spCd(sp).toFixed(1))} s${rem?` · prêt dans ${Math.ceil(rem)} s`:""}</div>${sep}${fx}<div class="tt">Touche ${CLASSES[S.cls].spells.indexOf(sp)+1}</div>`)}
  if(t==="z"){const z=ZONES[+id],lock=S.lvl<z.lvl[0];return TL(z.name,`<div class="tt">Niveaux ${z.lvl[0]} à ${z.lvl[1]}${lock?` · <span class="tn">verrouillée</span>`:""}</div>${sep}${z.mons.map(m=>`<div>${m.name} · <span style="color:${ELEMS[m.el].c}">${ELEMS[m.el].n}</span> <span class="tt">(${(LOOT[m.id]||[]).filter(l=>!l.item).map(l=>seen(l.id)?l.n:"???").join(", ")})</span></div>`).join("")}${sep}<div>Boss : <b>${MON["boss_"+z.i].name}</b> · ${S.zk[z.i]||0}/${BOSS_KILLS}</div><div class="tt">8 panoplies de classe + 1 panoplie de boss · élément ${ELEMS[z.el].n}</div>`)}
  if(t==="b"){const z=ZONES[+id],b=MON["boss_"+id],ms=monsterStats(z.lvl[1]),hp=Math.round(ms.hp*12),res=monRes(b.el,st.el),ef=st.dps*(1-res/100)+allyDps(),tk=hp/Math.max(1,ef);
    return TL(b.name,`<div class="tt">Boss de ${z.name} · niveau ${z.lvl[1]}</div>${sep}<div>PV : <b>${fmt(hp)}</b> · attaque <b>${fmt(ms.atk*1.3)}</b></div><div>Élément : <span style="color:${ELEMS[b.el].c}">${ELEMS[b.el].n}</span> · contre vous : <b>${res>0?"résiste "+res+" %":res<0?"faible ("+(-res)+" %)":"neutre"}</b></div><div class="${tk<=bossTime()?"ts":"tn"}">Temps estimé : ${tk<600?Math.ceil(tk)+" s":"trop long"} (chrono ${bossTime()} s)</div>${sep}<div class="tt">Récompenses : clé du donjon, 10× l'XP, 15× les écus, 25 % de chance d'un trophée de boss.</div>`)}
  if(t==="dg"){const z=ZONES[+id],L=z.lvl[1]+2,ms=monsterStats(L);return TL(DUNGEONS[+id],`<div class="tt">Niveau ${L} · ${DG_WAVES-1} vagues puis le boss</div>${sep}<div>Monstres : <b>${fmt(ms.hp*2)}</b> PV</div><div>Boss : <b>${fmt(ms.hp*8)}</b> PV</div><div>Clés : <b>${S.res["cle_"+id]||0}</b></div>${sep}<div class="tt">Coffre final : ~${fmt(farmGold(600))} écus, 5 à 10 butins de chaque monstre, 40 % de chance d'un trophée de boss. Un K.O. fait perdre la clé.</div>`)}
  if(t==="tw"){const f=towerStart(),n=S.tower.best+1;return TL("Tour infinie",`<div>Record : <b>étage ${S.tower.best}</b></div><div class="ts">Bonus permanent : +${towerPct(S.tower.best).toFixed(1)} % de dégâts</div>${sep}<div>Départ : étage ${f}</div><div>Étage ${n} : monstre niveau <b>${towerLvl(n)}</b>, ~${fmt(monsterStats(towerLvl(n)).hp*(n%10?2.5:8))} PV${n%10?"":" (boss)"}</div><div class="tt">Nouveau record : +${fmt(towerRec(n))} écus</div><div class="tt">Le bonus de dégâts ralentit après l'étage 20.</div>`)}
  if(t==="al"){const i=+id,[aid,n,base,cost]=ALLIES[i],l=S.allies[aid]||0,d=allyDpsOf(i,l),tot=allyDps(),nx=(Math.floor(l/25)+1)*25,nxMult=nx%100===0?"×3":"×2";let c10=0;for(let k=0;k<10;k++)c10+=allyCost(i,l+k);
    return TL(n,`<div class="tt">Niveau ${l}</div>${sep}<div>Dégâts : <b>${fmt(d)}</b>/s${tot?` (${Math.round(d/tot*100)} % du groupe)`:""}</div><div>Base : ${fmt(base*.4)}/s par niveau × ${fmt(allyMult())}</div><div class="ts">Niveau ${nx} : dégâts ${nxMult}</div>${sep}<div>Prochain niveau : <b>${fmt(allyCost(i,l))}</b> écus</div><div>+10 niveaux : <b>${fmt(c10)}</b> écus</div>`)}
  if(t==="up"){const u=UPGS.find(x=>x[0]===id),own=up(id),c=shopCost(u[3]);return TL(u[1],`<div class="ts">${u[2]}</div>${sep}<div>${own?'<span class="tg">Déjà acheté</span>':`Prix : <b>${fmt(c)}</b> écus${S.ecus<c?` <span class="tn">(il manque ${fmt(c-S.ecus)})</span>`:""}`}</div><div class="tt">Achat définitif, perdu au passage Oméga.</div>`)}
  if(t==="ach"){const a=ACH.find(x=>x.id===id),d=!!S.ach[id];return TL(a.n,`<div class="tt">${a.txt}</div>${sep}<div>${d?'<span class="tg">Débloqué</span>':`Progression : <b>${fmt(Math.min(a.v,a.get()))} / ${fmt(a.v)}</b>`}</div><div class="ts">Récompense : +1 % de dégâts et d'écus</div>`)}
  if(t==="m"){const m=MON[id],k=S.best[id]||0,known=k>0;if(!known)return TL("???",`<div class="tt">Créature jamais vaincue. Elle vit dans ${ZONES[m.zone].name}.</div>${sep}${lootHTML(id)}`);const tr=bestTier(id),nx=BEST_T[tr];
    return TL(m.name,`<div class="tt">${ZONES[m.zone].name}${m.boss?" · boss":""}</div><div>Élément : <span style="color:${ELEMS[m.el].c}">${ELEMS[m.el].n}</span> · faible à ${ELEMS[weakTo(m.el)].n}</div>${sep}${lootHTML(id)}${sep}<div>Victoires : <b>${fmt(k)}</b>${nx?` · palier suivant à ${fmt(nx)}`:""}</div><div class="ts">Bonus actuel : +${tr*5} % de dégâts, +${tr*10} % de butin</div>`)}
  if(t==="q"){const q=S.q&&S.q.list[+id];if(!q)return"";return TL(q.txt,`<div>Progression : <b>${fmt(q.have)} / ${fmt(q.need)}</b></div>${sep}<div class="ts">+${fmt(q.ecus)} écus${q.xp?` · +${fmt(q.xp)} XP`:""}</div><div class="tt">Les trois quêtes du jour donnent en plus 1 éclat d'âme.</div>`)}
  if(t==="cl"){const c=CLASSES[id];return TL(c.name,`<div class="ts">${c.desc}</div>${sep}<div class="tt">Sorts : ${c.spells.map(x=>x.name).join(", ")}</div>${CLS_P2[id]?`<div class="tt">Passif au niveau ${P2_LVL} : ${CLS_P2[id].name}</div>`:""}`)}
  if(t==="lk")return TL("Onglet verrouillé",`<div>Se débloque au <b>niveau ${TAB_LOCK[id]}</b>${id==="prest"?" (ou après une renaissance)":""}.</div><div class="tt">Vous êtes niveau ${S.lvl}.</div>`);
  if(t==="hd"){if(id==="xp"){const need=xpNeed(S.lvl);return TL(`Niveau ${S.lvl}`,`<div>${S.lvl>=lvlMax()?"Niveau maximum":`<b>${fmt(S.xp)}</b> / ${fmt(need)} XP (${Math.floor(S.xp/need*100)} %)`}</div><div class="tt">Bonus d'XP : ×${st.xpM.toFixed(2)}</div><div class="tt">+${PTS_PER_LVL} points de caractéristiques par niveau</div>`)}
    return TL("Écus",`<div><b>${fmt(S.ecus)}</b> en poche</div><div class="tt">Gagnés au total : ${fmt(S.st.ecus||0)}</div>${sep}<div class="tt">Victoires, objets cliquables, ventes, quêtes et coffres de donjon.</div>`)}
  if(t==="cur"){const m=S.mon;if(!m)return"";const d=MON[m.id],res=monRes(d.el,st.el);return TL(d.name,`<div class="tt">Niveau ${m.lvl} · cliquez pour frapper (Espace)</div>${sep}<div>PV : <b>${fmt(Math.max(0,m.hp))} / ${fmt(m.max)}</b></div>${monAtkTip(m,st)}<div>Contre votre élément : <b>${res>0?"résiste "+res+" %":res<0?"faible, "+(-res)+" % de dégâts en plus":"neutre"}</b></div>${sep}<div class="ts">Récompense : ${fmt(m.xp*st.xpM)} XP · ~${fmt(m.ecus)} écus</div>${sep}${lootHTML(m.id)}`)}
  return""}
let tipEl=null;
/* taille de la bulle mesurée une fois par contenu, pas à chaque mouvement de souris */
function tipSet(h){const t=$("tip");if(t._h===h&&!t.hidden)return;t._h=h;t.innerHTML=h;t.hidden=false;t._w=0}
function tipPos(e){const t=$("tip");if(!t._w){t._w=t.offsetWidth;t._hh=t.offsetHeight}const w=t._w,h=t._hh;let x=e.clientX+18,y=e.clientY+18;if(x+w>innerWidth-8)x=e.clientX-w-14;if(y+h>innerHeight-8)y=Math.max(8,innerHeight-h-8);t.style.left=Math.max(8,x)+"px";t.style.top=y+"px"}
document.addEventListener("pointermove",e=>{if(e.pointerType==="touch"||!S||!S.cls)return;const el=e.target.closest&&e.target.closest('.tile[data-v],.eslot[data-s],[data-tip]');const t=$("tip");
  if(!el){if(tipEl){tipEl=null;t.hidden=true}return}
  if(el!==tipEl){tipEl=el;const h=tipFor(el);if(!h){t.hidden=true;return}tipSet(h)}tipPos(e)});
document.addEventListener("pointerdown",()=>{tipEl=null;const t=$("tip");if(!t.hidden)t.hidden=true},true);
setInterval(()=>{if(tipEl&&!$("tip").hidden){if(!tipEl.isConnected){tipEl=null;$("tip").hidden=true;return}const h=tipFor(tipEl);if(h)tipSet(h)}},500);

