/* Notes de mise à jour accessibles depuis le bouton parchemin. */
const UPDATE_LOGS=[
  {date:"1er décembre 2026",title:"Artisanat, aura de combo, comparaison des objets et équilibrage",items:[
    "Tour : quand vous dépassez de beaucoup le niveau de ses monstres, ils frappent plus fort (jusqu'à ×5). En fin de partie, les classes fragiles y meurent de nouveau vers les étages 265 à 290 (le Chronomancien vers 265-270), la défense compte enfin. Rien ne change tant que vous n'êtes pas au-dessus de leur niveau.",
    "Poison et brûlure en cliquant : ils s'empilent plus haut avec le combo, pour toutes les classes (à 150 de combo : 32 charges de poison au lieu de 10, 16 de brûlure au lieu de 5). Pour le Druide et l'Alchimiste, dont c'est l'arme principale, c'est deux fois plus (55 et 27 charges) : avant, leurs attaques automatiques remplissaient déjà les charges et leurs clics ne servaient presque à rien. Sans cliquer, rien ne change.",
    "Tour, pression de fin de partie : quand vous dépassez de beaucoup ses monstres, chaque coup reçu retire au moins 7 % de votre vie maximale et le vol de vie y rend au plus 1 % de la vie par seconde. Le Berserker n'y est plus immortel : il peut descendre sous la moitié de sa vie, comme le Guerrier.",
    "Vol de vie : il rend au plus 5 % de la vie maximale par seconde, quelle que soit la vitesse des coups. Le Berserker récupérait plus de la moitié de sa vie chaque seconde.",
    "Début de partie : les classes trop faibles reçoivent un bonus de dégâts qui s'efface avec les niveaux (Archer +46 %, Alchimiste +40 %, Pillard +35 %, Druide +30 %), les trop fortes un malus du même type (Berserker -35 %, Guerrier -15 %, Chronomancien -15 %, Géomancien -10 %). Il disparaît au niveau 800 (1 200 pour le Chronomancien, 1 500 pour le Pillard).",
    "Agilité : une fois la vitesse d'attaque maximale atteinte (un coup toutes les 0,3 s), vos points d'Agilité ne sont plus perdus. Ils donnent des coups de base en plus à chaque attaque, jusqu'à +150 % (+75 % avec 4 000 points). Les sorts n'en profitent pas.",
    "Lame-danseuse : sans combo, elle gagne +19 % de dégâts. Ce bonus s'efface peu à peu jusqu'à 50 de combo, donc rien ne change quand on clique. Elle passe d'environ 0,62 à 0,75 fois la classe du milieu sans cliquer (exception voulue : c'est une classe faite pour cliquer).",
    "Nouvel équilibre des classes en fin de partie : plus une classe est solide, moins elle tape fort, et inversement. Les dégâts changent progressivement jusqu'au niveau 1000, le début de partie ne change pas.",
    "Classes solides, beaucoup moins résistantes et un peu moins fortes : vie divisée par 3 en fin de partie pour le Gardien, le Guerrier, le Géomancien et le Berserker (elles étaient presque immortelles), avec des dégâts en baisse : Gardien -15 %, Guerrier -21 %, Berserker -32 %, Géomancien -7 %.",
    "Classes moyennes : -35 % de vie en fin de partie pour le Pillard, le Druide et l'Alchimiste. Dégâts : Druide -24 % (il était beaucoup trop fort), Alchimiste -3 %, Pillard -12 % (il est presque aussi solide qu'une classe de défense).",
    "Classes fragiles, dégâts en hausse : Archer +92 % (au lieu de +50 %), Invocateur +42 %, Mage +20 %, Ombre +16 %, Chronomancien +6 %. Le Runiste, déjà très fort, perd 3 %.",
    "Runiste : ses dégâts de base passent de 180 % à 137 %. Il dépassait toutes les autres classes de loin (environ 1,7 fois la classe du milieu). Il reste parmi les plus forts (environ 1,3), en contrepartie de sa fragilité.",
    "Atelier : bouton « ×N » à côté de Fabriquer pour forger jusqu'à 10 pièces d'un coup, sans mini-jeu (chances de base, forge rapide comprise). Un résumé donne les raretés obtenues, et la meilleure pièce est équipée si l'emplacement est libre.",
    "Atelier : un matériau qui manque est maintenant un bouton. Il indique le monstre et le monde qui le donnent et y emmène le héros (ou ouvre les Métiers pour les ressources de récolte).",
    "Inventaire : recyclage des pièces du sac. Il rend 25 % des matériaux de la recette en commun, 35 % en rare, 50 % en épique, 70 % en légendaire, plus la moitié des écus dépensés en enchantements. Les pièces portées, verrouillées, rangées dans une tenue et les trophées ne sont jamais recyclés.",
    "Inventaire : fusion de 3 pièces identiques de même rareté en 1 pièce de la rareté au-dessus, qui garde le meilleur enchantement des trois.",
    "Enchantement : avant de payer, un aperçu montre les statistiques de la pièce après l'enchantement et l'effet sur vos dégâts par seconde et votre vie.",
    "Info-bulles des objets : chaque statistique est comparée à la pièce portée (« 21 → 105 »), à la plus faible des deux pour les anneaux, avec l'effet réel sur vos dégâts par seconde et votre vie si vous l'équipiez. Fonctionne aussi dans l'Atelier.",
    "Combat : une aura entoure le héros et grandit avec le combo (paliers 20, 50, 100 et 150). Les chiffres de dégâts prennent la couleur de votre élément, avec ▲ sur les coups efficaces et ▼ sur les coups résistés.",
    "Fluidité : sur le site, le décor d'un nouveau monde est peint en arrière-plan, sans plus aucun gel. La carte du monde est dessinée en une seule image (environ 250 éléments en moins dans la page)."]},
  {date:"1er décembre 2026",title:"Un jeu plus fluide",items:[
    "Changer de monde ne fige plus le jeu : le décor du monde suivant et les images de ses monstres sont préparés pendant les moments calmes, les 4 derniers mondes visités restent en mémoire, et le passage se fait en marchant avec un fondu.",
    "Nouveau réglage Options › Affichage › Performances : Économie (30 images par seconde, décor plus calme, moins de particules), Normal (60 images par seconde au plus, même sur un écran 120 ou 144 Hz) ou Qualité. L'ancien réglage « 30 images par seconde » devient Économie.",
    "Si le jeu ralentit beaucoup en mode Normal, il passe une fois tout seul en Économie, avec un message (désactivable). Un compteur d'images par seconde peut aussi s'afficher en bas à gauche.",
    "Décor moins gourmand : le paysage est repeint 30 fois par seconde (à chaque image pendant la marche), le ciel moins souvent, les halos des champignons sont préparés une fois pour toutes. Héros et monstres restent à 60 images par seconde.",
    "Cliquer très vite (avec un auto-clic par exemple) ne fait plus geler le jeu. La limite reste de 20 clics comptés par seconde ; au-delà, le monstre ignore la souris jusqu'à la seconde suivante.",
    "Après un blocage de quelques secondes, le temps de jeu perdu est rattrapé en douceur au lieu d'un seul coup. Le journal de combat se met à jour au plus une fois par seconde, et la sauvegarde régulière attend un moment libre.",
    "Attaques au corps à corps plus vivantes : petit élan avant le coup, arrêt sur image à l'impact et recul du monstre. Les coups ordinaires très rapprochés s'additionnent dans un seul chiffre (« 12 k ×3 »), les critiques restent à part.",
    "Animations : petit saut du héros au passage de niveau, rugissement des boss à leur arrivée, éclats aux couleurs du monstre vaincu, rayon de lumière sur le butin rare (violet) et les trophées (orange), grand titre au début d'un événement météo et fin en fondu.",
    "Le tiroir des onglets s'ouvre sans recalculer toute la page (le combat glisse sur le côté), et les gros onglets (Collection, Atelier, Inventaire) se remettent à jour moins souvent pendant le combat.",
    "Tout respecte les options « Réduire les animations » et « Secousses de l'arène »."]},
  {date:"30 novembre 2026",title:"Deuxième passif pour chaque classe et critique au-delà de 200 %",items:[
    "Le critique au-delà de 200 % (100 % de critique + 100 % de super critique) n'est plus perdu : il augmente vos dégâts critiques, avec un rendement décroissant. Toutes les classes en profitent, surtout l'Archer, l'Ombre et la Lame-danseuse.",
    "Chaque classe gagne un deuxième passif au niveau 200 : Vétéran (Guerrier), Flèche double (Archer), Bouclier de mana (Mage), Représailles (Gardien), Terre fertile (Druide), Boucle temporelle (Chronomancien), Soif de sang (Berserker).",
    "Et aussi : Lien d'âme (Invocateur), Catalyseur (Alchimiste), Danse sans fin (Lame-danseuse), Coup de grâce (Ombre), Bourse pleine (Pillard), Runes dormantes (Runiste) et Cœur de pierre (Géomancien).",
    "Bourse pleine (Pillard) : +5 % de dégâts par palier d'écus que vous avez sur vous (+10 % dès 1 k, +25 % dès 1 T, +30 % dès 1 qu…), jusqu'à +50 %. Dépenser votre or baisse donc un peu vos dégâts.",
    "Le passif de chaque classe est décrit dans sa fiche (écran de départ et Personnage › Classe), avec la mention « Actif » une fois le niveau 200 atteint. Après un passage Oméga, il revient au niveau 200.",
    "La réduction des dégâts subis apportée par la Terre est maintenant plafonnée à 25 % (elle pouvait monter vers 80 %). Les classes en panoplie de Terre restent les plus solides, mais l'écart avec les autres est bien plus faible.",
    "Résistance : le Gardien a un peu moins de PV et une défense normale (environ −35 % de résistance, il reste le plus solide) ; le Mage, le Chronomancien et le Runiste, les plus fragiles, subissent 15 % de dégâts en moins.",
    "Classes agiles (Archer, Lame-danseuse, Ombre) : l'esquive au-delà du plafond de 60 % n'est plus perdue, à partir du niveau 200, elle accélère vos attaques au-delà de la vitesse maximale habituelle (jusqu'à +50 %). Un second plafond empêche de frapper plus d'une fois toutes les 0,15 s, élixirs compris.",
    "Lame-danseuse : chaque point de combo donne +0,5 % de dégâts (au lieu de +1 %), et +0,8 % avec son passif Danse sans fin au niveau 200. Avec un gros combo, elle dépassait largement les autres classes.",
    "Le bonus de vitesse des classes agiles monte progressivement : rien avant le niveau 200, plein effet au niveau 1000.",
    "Équilibrage des classes : Druide +35 % de dégâts sur la durée ; Alchimiste +33 % de dégâts sur la durée ; Pillard et Géomancien un peu plus de dégâts ; Berserker : son passif Soif de sang donne +1 % de vol de vie (au lieu de +5 %).",
    "Le critique récupéré au-delà de 200 % monte lui aussi progressivement, du niveau 200 au niveau 1000 : les classes agiles ne prennent plus une avance excessive vers le niveau 500.",
    "Druide : ses coups directs font 90 % des dégâts normaux au lieu de 75 %. Gardien : nouveau bonus « Jeune rempart », +30 % de dégâts au début de la partie, qui s'efface jusqu'au niveau 1000 (le temps que Bastion prenne le relais).",
    "Toutes les classes font 20 % de dégâts en plus (coups, sorts, dégâts sur la durée, esprits et obélisques), pour accélérer le rythme des combats.",
    "Inventaire : chaque tenue a maintenant un bouton « Supprimer » (un second clic confirme). Les objets restent dans le sac, mais ne sont plus protégés de la vente.",
    "Correction : un code cadeau utilisé restait marqué « déjà utilisé » quand on revenait à une sauvegarde d'avant son utilisation. Il suit maintenant la sauvegarde chargée.",
    "Correction : l'Écho du Chronomancien ne rejoue plus les Échos précédents. Avec des recharges très courtes, chaque Écho contenait le précédent et les dégâts grossissaient sans limite.",
    "Les dégâts sur la durée (poison, brûlure, gelure, saignement) ne font toujours pas de coup critique, mais profitent maintenant de 10 % du bonus moyen de vos critiques. Le Druide et l'Alchimiste ne décrochent plus quand votre équipement donne beaucoup de critique.",
    "Invocateur : ses dégâts de base passent de 100 % à 150 %. Alchimiste : dégâts sur la durée un peu plus forts.",
    "Équilibrage : avec un équipement légendaire enchanté à +10, les classes font maintenant entre 0,8 et 1,35 fois les dégâts de la classe du milieu, du niveau 1000 au niveau 5000 : les plus fortes en dégâts (Mage, Runiste, Lame-danseuse) sont aussi les plus fragiles, les plus faibles (Pillard, Géomancien) les plus solides."]},
  {date:"30 novembre 2026",title:"Nouvel écran de choix de classe",items:[
    "Le choix de classe au départ est plus lisible : une grille de portraits à gauche, et à droite la fiche de la classe choisie (grand portrait, description et ses 3 sorts).",
    "Chaque classe affiche sa façon de jouer (Mêlée, Distance, Poison, Compagnons…) et sa prise en main (facile, moyenne ou avancée). Les 6 nouvelles classes portent l'étiquette « Nouveau ».",
    "La même grille sert dans Personnage › Classe : cliquez sur une classe pour lire sa fiche, puis sur « Devenir… » pour en changer. Le prix ou la gratuité est indiqué sur le bouton, et votre classe actuelle est marquée.",
    "Sur téléphone, la fiche passe au-dessus de la grille, les portraits se rangent sur 3 colonnes, et la fiche revient à l'écran quand vous touchez une classe."]},
  {date:"30 novembre 2026",title:"Changer de classe plus facilement",items:[
    "Le changement de classe se fait maintenant dans l'onglet Personnage › Classe (il quitte l'onglet Oméga).",
    "Sans passage Oméga, changer de classe est gratuit et illimité avant le niveau 200. Entre les niveaux 200 et 500, vous avez droit à un seul changement gratuit. Ensuite (après le niveau 500 ou une fois ce changement utilisé), changer de classe coûte des éclats Oméga.",
    "Le prix en éclats ne change pas, avec ou sans passage Oméga : 5 éclats Oméga, puis 5 de plus à chaque changement.",
    "Nouveau code cadeau « Classe » : il offre 3 changements de classe gratuits, à n'importe quel niveau. Il est utilisable une seule fois.",
    "Les codes « Classe » et de bienvenue ne servent qu'une seule fois par sauvegarde : ils ne reviennent plus après un passage Oméga."]},
  {date:"30 novembre 2026",title:"Nouvelle classe : le Géomancien",items:[
    "Nouvelle classe jouable, le Géomancien : un maître de la pierre en capuche de roche et mante de lichen, avec un bâton-menhir dont le bloc de pierre flotte, et une pierre flottante dans l'autre main. Il dresse des obélisques qui frappent seuls et restent en place quand le monstre change. Il est solide et ses éclats de pierre font saigner.",
    "Ses sorts : Obélisque (dresse un obélisque qui frappe à 230 %/s pendant 60 s ; 3 au plus, le plus ancien s'effondre), Séisme (chaque obélisque frappe d'un coup à 400 %) et Faille (les obélisques frappent deux fois plus vite pendant 10 s).",
    "Une panoplie du Géomancien dans chacun des 12 mondes (capuche de pierre, mante de lichen, bâton-menhir, pierre flottante…), avec son bonus de classe : dégâts et réduction des dégâts subis.",
    "Ses obélisques font l'essentiel de ses dégâts : il joue très bien sans surveillance, mais il a été réglé pour rester dans la moyenne des autres classes, un peu en dessous en fin de partie.",
    "L'écran de choix de classe présente maintenant 14 classes."]},
  {date:"30 novembre 2026",title:"Nouvelle classe : le Runiste",items:[
    "Nouvelle classe jouable, le Runiste : un graveur de runes en manteau runique, armé d'un burin-sceptre et d'une tablette de pierre dont le glyphe luit. Chaque niveau d'enchantement porté sur ses 8 pièces d'équipement lui donne +0,75 % de dégâts, soit jusqu'à +60 % quand tout est enchanté à +10. Chacun de ses coups pose de la Gelure.",
    "Ses sorts : Rune de choc (frappe à 250 %), Surcharge (double le bonus des enchantements pendant 8 s) et Sceau (grave un sceau qui explose au bout de 3 s, à 600 %).",
    "Une panoplie du Runiste dans chacun des 12 mondes (diadème gravé, manteau runique, burin-sceptre, tablette de rune…), avec son bonus de classe : dégâts en plus.",
    "Ses dégâts de base sont élevés, pour qu'il tienne la comparaison même avec un équipement peu enchanté ; ses enchantements le rendent ensuite un peu plus fort que la moyenne en fin de partie. Son bonus est plafonné : il ne dépasse jamais +60 % (+120 % pendant Surcharge)."]},
  {date:"30 novembre 2026",title:"Nouvelle classe : le Pillard",items:[
    "Nouvelle classe jouable, le Pillard : un brigand en bandana puis en chapeau à larges bords, armé d'un coutelas et d'une bourse lestée. Il gagne +30 % d'écus sur chaque monstre vaincu, même hors ligne, et un peu de Prospection (+10, soit environ +10 % d'objets trouvés). Ses dégâts sont un peu plus faibles que ceux des autres classes.",
    "Ses sorts : Coup de bourse (frappe à 200 % et vole l'équivalent de 3 s de butin en écus), Racket (écus des monstres ×1,5 pendant 20 s) et Grand casse (frappe à 300 % ; le prochain monstre vaincu rapporte ×5 écus).",
    "Une panoplie du Pillard dans chacun des 12 mondes (chapeau de pillard, gilet de contrebande, coutelas, bourse lestée…), avec son bonus de classe : écus, un peu de critique et la Prospection d'un trophée de Prospection du même monde + 15 % (de +6 dans le premier monde à +582 dans le dernier).",
    "C'est la classe idéale pour faire grossir sa fortune : avec sa panoplie et ses sorts, il gagne environ deux à trois fois plus d'écus qu'une autre classe au même endroit."]},
  {date:"30 novembre 2026",title:"Nouvelle classe : l'Ombre",items:[
    "Nouvelle classe jouable, l'Ombre : une assassine encapuchonnée et masquée, armée d'une dague courbe et d'une main-gauche. Son premier coup sur chaque monstre est toujours critique, et elle fait ×3 dégâts aux monstres sous 25 % de leurs PV. Elle esquive bien et ses coups empoisonnent.",
    "Ses sorts : Embuscade (frappe à 300 %, ×3 sur un monstre presque vaincu), Voile (esquive tous les coups et +50 % de critique pendant 6 s) et Marque (+40 % de dégâts pendant 10 s).",
    "Une panoplie de l'Ombre dans chacun des 12 mondes (capuche d'ombre, cape de nuit, dague courbe, main-gauche…), avec son bonus de classe : critique et dégâts en plus.",
    "Correction : les sorts qui donnent deux effets à la fois gardent maintenant les deux. Avant, le second remplaçait le premier : Rage du Berserker perdait son bonus de dégâts, et Accélération du Chronomancien sa vitesse d'attaque."]},
  {date:"30 novembre 2026",title:"Nouvelle classe : la Lame-danseuse",items:[
    "Nouvelle classe jouable, la Lame-danseuse : elle combat avec deux lames recourbées et un éventail d'acier. Chaque point de combo lui donne +0,5 % de dégâts : plus vous cliquez vite, plus elle frappe fort. Elle esquive mieux que les autres et ses coups font saigner.",
    "Ses sorts : Pas de lame (3 coups rapides à 100 % qui ajoutent 6 points de combo, jusqu'à 80 ; au-delà, il faut cliquer soi-même), Tempo (le combo ne retombe pas pendant 10 s) et Final (frappe à 100 % + 10 % par point de combo, puis remet le combo à zéro).",
    "Une panoplie de la Lame-danseuse dans chacun des 12 mondes (bandeau de soie, écharpe de danse, lames jumelles, éventail d'acier…), avec son bonus de classe : vitesse d'attaque et saignement en plus.",
    "C'est une classe pour les joueurs actifs : avec un bon combo elle fait autant de dégâts que les autres classes ; si vous laissez le jeu tourner sans cliquer, elle est nettement plus faible."]},
  {date:"30 novembre 2026",title:"Nouvelle classe : l'Alchimiste",items:[
    "Nouvelle classe jouable, l'Alchimiste : maître des potions, il lance des fioles enflammées et chacun de ses coups pose de la Brûlure. Il porte un bonnet à lunettes, un tablier de laboratoire et un sceptre-alambic dont le liquide bouillonne.",
    "Ses potions sont plus efficaces : les élixirs durent deux fois plus longtemps et les potions de soin rendent 50 % de plus.",
    "Ses sorts : Fiole incendiaire (frappe à 200 % et ajoute 3 charges de brûlure), Distillation (boit gratuitement un de vos élixirs pas encore actif, sans le consommer ; sinon rend 25 % des PV) et Grand œuvre (fait exploser d'un coup toutes les charges du monstre, à 200 %).",
    "Une panoplie de l'Alchimiste dans chacun des 12 mondes (bonnet à lunettes, tablier, sceptre-alambic, grimoire des recettes…), avec son bonus de classe : dégâts sur la durée et Brûlure en plus.",
    "Son emblème (une fiole) apparaît dans le classement, et son filtre de classe aussi. Il a été équilibré pour faire autant de dégâts que les autres classes en milieu et fin de partie."]},
  {date:"30 novembre 2026",title:"Équilibrage des classes",items:[
    "Feu : les dégâts critiques qu'il donne suivent maintenant la même courbe que l'Agilité, la Sagesse et la Terre. Les premiers points rapportent le plus, puis l'effet ralentit et ne dépasse jamais +500 %. Auparavant il montait sans limite, ce qui rendait le Mage des centaines de fois plus fort que les autres classes à haut niveau.",
    "Gardien : son ensemble de classe donne maintenant de l'Agilité (il attaque bien plus vite et peut frapper deux fois), ses dégâts de base passent de 95 % à 115 %, et il gagne « Bastion » : plus il a de PV max, plus il frappe fort (environ ×1,4 vers 100 000 PV, ×2,3 vers 100 millions).",
    "Chronomancien : ses sorts font 90 % de dégâts au lieu de 120 % et son Écho rejoue les 3 dernières secondes au lieu de 5. Il garde ses recharges 30 % plus rapides et son Accélération.",
    "Invocateur : son ensemble donne de l'Agilité (13 % de sa Sagesse), ses dégâts de base passent de 70 % à 100 %, Esprit lié invoque 2 esprits à 400 %/s (au lieu d'un à 300 %) et l'Armée spectrale dure 15 s à 400 %/s. Ses esprits montent en puissance avec le niveau : 50 % de leur force au niveau 1, 100 % au niveau 601. En contrepartie, son bonus de compagnons passe de +50 % à +35 % et Pacte donne ×1,5 au lieu de ×2 ; le bonus de compagnons de son ensemble ne change pas (environ +120 % au dernier palier).",
    "Archer : nouveau bonus « Œil exercé », jusqu'à +50 % de dégâts gagnés progressivement en montant de niveau (plein effet au niveau 1001), pour qu'il ne décroche plus en fin de partie. Mage : ses sorts font +15 % de dégâts au lieu de +40 %.",
    "Compagnons (toutes les classes) : jusqu'au niveau 200 rien ne change (×2 tous les 25 niveaux, ×3 tous les 100). Au-delà, les paliers sont plus doux (×1,1 tous les 25 niveaux, ×1,25 tous les 100) : les compagnons restent un renfort important sans remplacer votre héros en fin de partie.",
    "Objectif : au niveau 2000, les classes font entre 0,8 et 2 fois les dégâts de la classe du milieu (le Gardien, plus résistant, vers le bas de la fourchette), le Mage, plus fragile, gardant un petit avantage (environ ×1,35 avec un équipement enchanté)."]},
  {date:"27 novembre 2026",title:"Icônes complètes et outils au juste prix",items:[
    "Icônes : les objets, ressources, plantes, poissons et clés qui dépassaient encore de leur case sont maintenant entiers, contour compris (haches, boucliers, coiffes, capes, fleurs, grands poissons…).",
    "Ouvriers pêcheurs : le flotteur de la canne ne sort plus du cadre quand l'ouvrier lance sa ligne.",
    "Outils des ouvriers : le prix en écus suit maintenant vos gains. Il vaut ce que rapportent environ 15 monstres de votre niveau pour le premier outil, et environ 1 200 pour le dernier. Les outils ne sont donc plus hors de prix en début de partie, ni gratuits en fin de partie.",
    "Le coût en ressources (la ressource que l'ouvrier récolte déjà) ne change pas ; après un passage Oméga, les outils redeviennent moins chers avec votre niveau."]},
  {date:"27 novembre 2026",title:"Classement enrichi",items:[
    "Nouvelles catégories : écus gagnés, monstres vaincus, succès, niveaux de métiers et temps de jeu. La Puissance compte maintenant vos dégâts par seconde (critiques, doubles coups et effets compris) au lieu du coup de base. Un menu permet de n'afficher qu'une classe.",
    "Onglet « Cette semaine » : niveaux, étages de tour et monstres gagnés depuis lundi. Chaque lundi, le top 3 de chaque catégorie entre au palmarès et débloque le cadre Laurier ; une étoile à côté du pseudo compte ces places.",
    "Onglet « Palmarès et records » : les gagnants des semaines passées et les records du serveur, qui gardent le nom du premier joueur à atteindre le niveau 100, l'étage 50, un passage Oméga…",
    "Cliquez sur un joueur pour ouvrir sa fiche (toutes ses valeurs, ses records, sa dernière activité). Un point vert signale les joueurs actifs ces dernières 24 h, une flèche montre si vous avez gagné ou perdu des places depuis votre dernière visite, et l'écart avec le joueur juste au-dessus est indiqué."]},
  {date:"27 novembre 2026",title:"Outils des ouvriers à acheter",items:[
    "Chaque ouvrier a désormais son propre outil, à améliorer depuis sa fiche dans l'onglet Métiers : l'outil suivant coûte des écus et des unités de la ressource que l'ouvrier sait déjà récolter (par exemple du Frêne pour la Hache de Châtaignier). Il faut aussi avoir débloqué la ressource suivante dans le métier.",
    "L'outil décide où l'ouvrier peut travailler : il ne récolte que les ressources jusqu'au palier de son outil. Les ressources trop rares apparaissent grisées avec la mention « outil requis ».",
    "Chaque palier d'outil rend l'ouvrier 10 % plus rapide ; le gain est indiqué à côté de son temps de récolte.",
    "Classement : votre ligne ne se mettait plus à jour (niveau, éclats, tour et puissance figés) quand vos dégâts devenaient trop grands. Elle se met de nouveau à jour à chaque sauvegarde en ligne ; la Puissance affichée est plafonnée à 1 000 000 milliards. En cas d'échec, un message l'indique maintenant dans l'onglet.",
    "Les ouvriers déjà embauchés gardent un outil du palier de la ressource qu'ils récoltaient : rien ne s'arrête. Les nouveaux ouvriers commencent avec l'outil de base."]},
  {date:"24 novembre 2026",title:"Touches affichées sur les boutons, affichage plus net",items:[
    "Un raccourci pour chaque onglet : Compagnons G, Boutique U, Quêtes Q, Marché M, Oméga R, Collection L, Métiers T et Classement K, en plus de Personnage C, Inventaire I, Aventure V, Atelier F et Options O. Chaque touche est rappelée dans l'encoche de son onglet ; la liste complète est dans Options › Clavier.",
    "Raccourcis clavier visibles : les boutons qui ont une touche (sorts 1, 2, 3, potion S, Défier le boss B, Pause P, onglets C, I, V, F, O, Échap pour fermer ou abandonner) l'affichent dans une encoche sombre à gauche, qui s'enfonce quand on appuie. La touche Espace s'affiche sous le monstre et E sous l'objet à ramasser. Réglage dans Options › Clavier ; masqué sur écran tactile ou si les raccourcis sont désactivés.",
    "Icônes : les objets, ressources, outils, poissons, plantes et coffres ne sont plus coupés au bord de leur case (queues de poisson, manches d'armes, cornes, fleurs…).",
    "Compagnons : les boutons Recruter, +10 et Max passent sous le nom, qui reste lisible sur une seule ligne avec ses dégâts et son effet (Poison, Gelure…).",
    "Options : les intitulés comme « Thème des panneaux » ou « Format des nombres » ne passent plus sous les boutons ; ils se placent au-dessus quand la place manque.",
    "Collection : les monstres du bestiaire ne recouvrent plus leur nom.",
    "Métiers et Inventaire : les noms des métiers et les cases de trophées tiennent dans leur bouton, même sur petit écran."]},
  {date:"20 novembre 2026",title:"Panoplies de classe, pixel art évolutif et garde-robe",items:[
    "Refonte des panoplies dans les 12 zones : chaque monde propose désormais 8 panoplies de classe complètes (8 pièces) et 1 panoplie de boss universelle (4 pièces). Combiner 4 pièces de votre classe et 4 pièces du boss forme le meilleur équipement de la zone.",
    "Bonus de classe à 4 pièces : toutes les panoplies restent équipables par n'importe quelle classe, mais leur bonus signature de 4 pièces ne s'active que si vous jouez la classe correspondante.",
    "Recettes de zone repensées : chaque monstre de la zone fournit le matériau principal d'une classe, complété par de petites quantités d'autres créatures et ressources de métiers. Les anciens équipements des sauvegardes existantes sont automatiquement convertis.",
    "Pixel art unique et évolutif : chaque classe et chaque boss possède son propre style d'armes, coiffes, capes, boucliers et accessoires (hache viking et casque à cornes du Berserker, robe à capuche et bâton d'âme de l'Invocateur, etc.), de plus en plus imposants jusqu'aux auras animées du Néant au niveau 1000.",
    "Apparence dynamique et Garde-robe : votre personnage affiche désormais en direct les 6 pièces visibles équipées (coiffe, cape, arme, bouclier, ceinture, bottes). Chaque pièce obtenue débloque définitivement son apparence (conservée après Oméga) pour personnaliser votre style depuis l'Inventaire.",
    "Apparence de départ modeste : sans équipement, chaque classe commence désormais avec une tenue usée et des armes de fortune (cuir abîmé pour l'Invocateur, tuniques rapiécées, tête nue, hache en pierre pour le Berserker, épée rouillée, bouclier en planches…) afin de mettre pleinement en valeur vos armures forgées.",
    "Correction : l'achat d'un Sort automatique (ou d'une amélioration de recharge) en boutique remplace désormais immédiatement le texte « Auto : boutique » par la case Auto, sans avoir besoin de rafraîchir la page.",
    "Retour AFK moins intrusif : la fenêtre « Pendant votre absence » ne s'affiche désormais qu'après au moins 5 minutes d'absence (les gains d'un changement d'onglet plus court restent crédités silencieusement).",
    "Métiers et matériaux repensés : chacune des 60 ressources de métier dispose désormais de sa propre scène de récolte pixel art animée en accord avec sa zone (sable, glace, volcan, récif, ruines, abîme… avec aperçu au survol et présence de votre héros), ainsi que d'une icône pixel art à la silhouette unique.",
    "Refonte des icônes de butins : les 144 butins de monstres et de boss arborent désormais chacun un dessin pixel art soigné, distinct et fidèle à leur nom (rouage, sablier figé, pince nacrée, trèfle, champignon, fiole de venin, rune gravée, cœur de braise, flammèche, glaçon, éclat stellaire, etc.) au lieu de formes génériques répétées.",
    "PNJ ouvriers et outils de métier évolutifs : 10 apparences d'artisans uniques pour vos ouvriers (bonnet de bûcheron, chapeau de paille, bandana à lunettes, couronne de feuilles, béret, salopette, toque fourrée, ciré marin, casquette, capuche ; cliquables pour changer de style) équipés d'un outil propre à leur métier (hache, pioche, faux, faucille, canne à pêche) qui change automatiquement selon leur affectation et évolue visuellement avec la dernière ressource débloquée."
  ]},
  {date:"19 novembre 2026",title:"Stockage AFK, équilibrage et sécurité",items:[
    "Stockage illimité en ligne : la capacité de stockage correspond désormais au nombre maximal de secondes où le jeu farm en AFK.",
    "Caractéristiques secondaires (Sagesse, Agilité, Terre) : retrait du plafond fixe, remplacé par une courbe à rendement décroissant asymptotique vers 90 % (60 % atteint à 8 000 points).",
    "Compagnons : croissance du coût réduite (×1,10 par niveau au lieu de ×1,15), dégâts doublés tous les 25 niveaux et triplés tous les multiples de 100.",
    "Arbre Oméga : le nœud « Double récolte » (+50 %) s'applique aussi aux ouvriers (en ligne et hors ligne) ; « Grand atelier » affiche directement les quantités réduites dans l'Atelier et les info-bulles.",
    "Tour automatique (Grimpeur) : se désactive automatiquement en cas de défaite ou d'abandon ; Colporteur vend périodiquement le surplus au-dessus du seuil gardé.",
    "Comptes et sauvegardes : code de secours à noter pour réinitialiser son mot de passe, signature d'intégrité des exports (V2) et protection serveur du classement.",
    "Création de personnage : le paysage animé de la Prairie s'affiche désormais en arrière-plan dès le choix de votre classe."
  ]},
  {date:"17 novembre 2026",title:"Nouvelle interface",items:[
    "Le monde occupe tout l'écran : les onglets sont à droite et s'ouvrent dans un panneau.",
    "Inventaire : la fiche de l'objet et le bouton « Équiper » s'affichent juste sous le sac.",
    "Journal et objectifs repliables ; dans Métiers, la récolte passe avant le chantier.",
    "Quêtes : récompenses et XP calées sur environ 50 monstres de leur zone.",
    "L’or des monstres suit désormais davantage leur difficulté et leur niveau.",
    "Le poids du sac ne limite plus que les gains hors ligne ; les ouvriers donnent de l'XP de métier.",
    "Clics manuels limités à 20 par seconde."
  ]},
  {date:"16 novembre 2026",title:"Rééquilibrage",items:[
    "Les zones s'étendent jusqu'au niveau 1000 et le niveau maximum est supprimé.",
    "Battez le boss d'une zone pour débloquer la suivante.",
    "Les monstres apparaissent autour de votre niveau ; l'XP de récolte est revue."
  ]},
  {date:"14 novembre 2026",title:"Tous les mondes",items:[
    "Les 12 mondes ont maintenant leur propre décor.",
    "Nouveau style pour le héros."
  ]},
  {date:"13 novembre 2026",title:"Grande mise à jour",items:[
    "3 nouvelles classes : Chronomancien, Berserker et Invocateur (le Médecin de la peste devient Druide).",
    "5 nouveaux monstres par zone, avec leurs panoplies de 2 à 6 pièces.",
    "Le combat se joue dans le paysage, avec la météo sur tout le décor.",
    "Super critiques au-delà de 100 % de critique ; grands nombres abrégés (k, M, B…).",
    "Familiers et montures visibles en combat ; élément et faiblesses des ennemis au survol."
  ]},
  {date:"12 novembre 2026",title:"Lancement",items:[
    "Première version de Vallorée.",
    "Métiers bien plus rapides à monter, forge plus fluide."
  ]}
];

/* pastille « non lu » : la dernière note lue est retenue dans le navigateur */
const UPD_KEY="vallore-maj-lue",updId=u=>u.date+"|"+u.title;
function updSync(){let seen=null;try{seen=localStorage.getItem(UPD_KEY)}catch(e){}const d=$("updatesDot");if(d)d.hidden=seen===updId(UPDATE_LOGS[0])}
function showUpdates(){
  try{localStorage.setItem(UPD_KEY,updId(UPDATE_LOGS[0]))}catch(e){}updSync();
  const o=$("ov");o.hidden=false;
  o.innerHTML=`<div class="ovc updatesPanel" role="dialog" aria-labelledby="updatesTitle">
    <div class="updatesHead"><div><h2 id="updatesTitle">Notes de mise à jour</h2><p class="muted">Les dernières évolutions de Vallorée.</p></div><button class="btn" data-a="closeOv" aria-label="Fermer">✕</button></div>
    <div class="updatesList">${UPDATE_LOGS.map(u=>`<article class="updateEntry"><div class="updateMeta"><b>${u.title}</b><span class="small muted">${u.date}</span></div><ul>${u.items.map(item=>`<li>${item}</li>`).join("")}</ul></article>`).join("")}</div>
  </div>`;
}

$("updatesIcon").innerHTML=glyph("parchemin");updSync();
