/* Peintre des décors de monde, hors du fil principal du jeu (Web Worker) : il exécute les mêmes fonctions de décor
   (js/biomes/*.js) sur des OffscreenCanvas et renvoie les plans sous forme d'images (ImageBitmap), sans figer le jeu.
   Utilisé par js/monde.js quand le navigateur le permet ; sinon le décor est peint dans la page comme avant. */
self.window=self;self.S=null;
self.document={createElement:()=>new OffscreenCanvas(1,1)};
importScripts("pixel.js","pixel-objets.js","biomes/outils.js","biomes/prairie.js","biomes/bois.js","biomes/marais.js","biomes/mines.js","biomes/dunes.js","biomes/givre.js",
  "biomes/falaises.js","biomes/jungle.js","biomes/recifs.js","biomes/volcan.js","biomes/ruines.js","biomes/abime.js");
self.onmessage=e=>{const id=e.data;try{const L=(MK.BIOME[id]||MK.BIOME.prairie)(id),tr=[];
    const conv=v=>{if(v instanceof OffscreenCanvas){const b=v.transferToImageBitmap();tr.push(b);return b}if(Array.isArray(v))return v.map(conv);
      if(v&&typeof v==="object"&&!ArrayBuffer.isView(v)){const o={};for(const k in v)o[k]=conv(v[k]);return o}return v};
    const out=conv(L);self.postMessage({id,L:out},tr)}
  catch(err){self.postMessage({id,err:String(err&&err.stack||err)})}};
