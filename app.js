/* Pokédex du Ryuziix Safari (30/11/2026 ; « façon jeu » le 12/12/2026).
 * especes.json : les 1025 Pokémon [n°, nom, types, légendaire, rare] ; pokedex.json : les captures de chaque
 * dresseur (et sa couleur du chat), la cagnotte, les biomes et les dernières rencontres, écrit par le PC du Safari
 * (outils/publier_pokedex.py) pendant les lives.
 * Adresses : ?d=<pseudo> la carte d'un dresseur, ?p=<n°> la fiche d'un Pokémon, #classement le classement.
 * Images et cris : PokeAPI (rien n'est copié ici).
 * (12/12 au soir, « Tout ») : dans la fiche, où le trouver au Safari et ses évolutions (lues chez PokeAPI par le
 * navigateur du visiteur, à l'ouverture de la fiche) ; la carte de dresseur en image à partager (dessinée dans le
 * navigateur) ; ce qui est nouveau depuis ta dernière visite (gardé dans ce navigateur seulement, rien n'est
 * envoyé) ; le défi du chat de la semaine (pokedex.json : defi).
 * (21/12) le compagnon de chaque dresseur (co) ; le choisir copie la commande à coller dans le chat : c'est Twitch qui
 * prouve qui parle, le site ne change jamais rien lui-même. */
(() => {
  'use strict';

  const TOTAL = 1025;
  const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  const CRIS = 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/';
  const GENS = [[1, 151], [152, 251], [252, 386], [387, 493], [494, 649], [650, 721], [722, 809], [810, 905], [906, 1025]];
  const TYPES = {
    normal: ['Normal', '#9fa19f'], fire: ['Feu', '#e62829'], water: ['Eau', '#2980ef'], electric: ['Électrik', '#e0ad00'],
    grass: ['Plante', '#3fa129'], ice: ['Glace', '#3dc7ef'], fighting: ['Combat', '#ff8000'], poison: ['Poison', '#9141cb'],
    ground: ['Sol', '#915121'], flying: ['Vol', '#81b9ef'], psychic: ['Psy', '#ef4179'], bug: ['Insecte', '#91a119'],
    rock: ['Roche', '#afa981'], ghost: ['Spectre', '#704170'], dragon: ['Dragon', '#5060e1'], dark: ['Ténèbres', '#624d4e'],
    steel: ['Acier', '#60a1b8'], fairy: ['Fée', '#ef70ef']
  };
  // Les biomes du Safari, aux couleurs de sa page façon jeu : [nom, ciel, sol, plateau, bord]
  const BIOMES = {
    meadow: ['Prairie', '#eaf3d9', '#d6e8b9', '#a4d07e', '#5f9445'],
    forest: ['Forêt', '#e1eedb', '#c9dfba', '#86b56c', '#4d7a3a'],
    ocean: ['Océan', '#e0eef7', '#c4def0', '#93c3e6', '#4f86b6'],
    volcano: ['Volcan', '#f8e4d6', '#eecab2', '#cf8f68', '#8a4a2c'],
    cave: ['Grotte', '#ebe5da', '#d9cebd', '#ad9c80', '#6e5f4a'],
    tundra: ['Toundra', '#ebf5f8', '#d6e9f0', '#b6d9e7', '#78a8bc'],
    storm: ['Orage', '#e8e7f1', '#d3d1e4', '#a9a6c7', '#6b6794'],
    haunted: ['Bois hanté', '#ece4f1', '#d9cbe4', '#a98ec2', '#6b4f89'],
    swamp: ['Marais', '#e8ecd9', '#d2d9b8', '#9da972', '#636e3e'],
    dojo: ['Dojo', '#f5ead8', '#e9d5b5', '#cba878', '#8c6a3d'],
    cosmic: ['Cosmos', '#e5e5f3', '#cdcfea', '#9397cb', '#565a95']
  };
  // Le biome où le Safari fait vivre chaque type (le décor de la fiche prend celui du premier type)
  const LIEU_DU_TYPE = {
    normal: 'meadow', fairy: 'meadow', grass: 'forest', bug: 'forest', water: 'ocean', fire: 'volcano', rock: 'cave',
    ground: 'cave', steel: 'cave', ice: 'tundra', electric: 'storm', flying: 'storm', dragon: 'storm', ghost: 'haunted',
    dark: 'haunted', poison: 'swamp', fighting: 'dojo', psychic: 'cosmic'
  };
  const BALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#fffcf5" stroke="#5a2410" stroke-width="2.4"/><path d="M2.6 12a9.4 9.4 0 0 1 18.8 0z" fill="#c8331d"/><path d="M2 12h20" stroke="#5a2410" stroke-width="2.4"/><circle cx="12" cy="12" r="3.6" fill="#fffcf5" stroke="#5a2410" stroke-width="2.2"/></svg>';
  const ETOILE = '<svg class="etoile" viewBox="0 0 24 24" role="img" aria-label="chromatique"><path d="M12 1.5l2.6 7.1 7.4.4-5.8 4.6 2 7.3L12 16.8 5.8 20.9l2-7.3L2 9l7.4-.4z" fill="currentColor" stroke="#5a2410" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const ETOILE_BADGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 7.1 7.4.4-5.8 4.6 2 7.3L12 16.8 5.8 20.9l2-7.3L2 9l7.4-.4z" fill="#fff" stroke="#2b1a10" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const COURONNE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18.5h18l1.2-11.3-5.7 4.6L12 4.2l-4.5 7.6-5.7-4.6z" fill="#fff" stroke="#2b1a10" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  // Les badges de la carte de dresseur (dessins du site, pas ceux des jeux)
  const BADGES = [
    { nom: 'Premier pas', quoi: 'Attraper un premier Pokémon', c: '#5cb654', txt: '1', ok: (s) => s.especes >= 1 },
    { nom: '10 espèces', quoi: 'Attraper 10 espèces', c: '#2f86dc', txt: '10', ok: (s) => s.especes >= 10 },
    { nom: '25 espèces', quoi: 'Attraper 25 espèces', c: '#9141cb', txt: '25', ok: (s) => s.especes >= 25 },
    { nom: '50 espèces', quoi: 'Attraper 50 espèces', c: '#e0503a', txt: '50', ok: (s) => s.especes >= 50 },
    { nom: '100 espèces', quoi: 'Attraper 100 espèces', c: '#c98f12', txt: '100', ok: (s) => s.especes >= 100 },
    { nom: 'Chromatique', quoi: 'Attraper un Pokémon chromatique', c: '#e86fc9', svg: ETOILE_BADGE, ok: (s) => s.shiny >= 1 },
    { nom: 'Légende', quoi: 'Attraper un légendaire ou un fabuleux', c: '#f6bf34', svg: COURONNE, ok: (s) => s.leg },
    { nom: 'Pionnier', quoi: 'Être le tout premier du chat à attraper une espèce', c: '#3fa129', txt: '1er', ok: (s) => s.premier >= 1 },
    { nom: 'Explorateur', quoi: 'Attraper une espèce de chacune des 9 générations', c: '#60a1b8', txt: '9G', ok: (s) => s.gens.every((n) => n > 0) },
    { nom: 'Du jour', quoi: 'Attraper le Pokémon du jour (points ×3)', c: '#ff8000', txt: '×3', ok: (s) => s.duJour }
  ];
  const AIDE = 'Ou tape <code>!pokedex</code> dans le chat pendant un live : tu reçois le lien de ta carte.';
  const DU_JOUR = 1, PREMIER = 2;   // la 4e case d'une capture
  // (12/12 au soir) Les évolutions viennent de PokeAPI ; le nom français des objets et des capacités aussi, sauf les
  // pierres, écrites ici (ce sont les plus courantes).
  const POKEAPI = 'https://pokeapi.co/api/v2/';
  const PIERRES = {
    'fire-stone': 'Pierre Feu', 'water-stone': 'Pierre Eau', 'thunder-stone': 'Pierre Foudre', 'leaf-stone': 'Pierre Plante',
    'moon-stone': 'Pierre Lune', 'sun-stone': 'Pierre Soleil', 'shiny-stone': 'Pierre Éclat', 'dusk-stone': 'Pierre Nuit',
    'dawn-stone': 'Pierre Aube', 'ice-stone': 'Pierre Glace'
  };
  const AUTRES_EVO = {
    shed: 'avec une place libre dans l’équipe', spin: 'en tournant sur soi-même', 'tower-of-darkness': 'Tour des Ténèbres',
    'tower-of-waters': 'Tour de l’Eau', 'three-critical-hits': '3 coups critiques en un combat', 'take-damage': 'après avoir perdu des PV',
    'agile-style-move': 'en style Rapide', 'strong-style-move': 'en style Puissant', 'recoil-damage': 'après des dégâts de recul'
  };
  const FLECHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // Les badges dessinés sur la carte en image (mêmes formes que dans la page)
  const FORME_ETOILE = 'M12 1.5l2.6 7.1 7.4.4-5.8 4.6 2 7.3L12 16.8 5.8 20.9l2-7.3L2 9l7.4-.4z';
  const FORME_COURONNE = 'M3 18.5h18l1.2-11.3-5.7 4.6L12 4.2l-4.5 7.6-5.7-4.6z';
  const CLE_VISITE = 'pokedex-visite';

  const $ = (s) => document.querySelector(s);
  const etat = {
    vue: 'pokedex', filtre: 'tous', gen: 0, type: '', special: '', tri: 'num', texte: '', dresseur: null,
    maj: null, jour: null, pot: null, biomes: null, dernieres: [], defi: null,
    nouveaux: new Set(),   // espèces attrapées par le chat depuis ta dernière visite
    compagnons: false,     // (21/12) le Safari a des compagnons
    echanges: false,       // (21/12 au soir) et des échanges
    visite: null           // { t: quand, premiere, captures: combien depuis }
  };
  let especes = [];            // [{ id, nom, types, leg, rare, cle }]
  let dresseurs = [];          // [{ l, n, k, c: [[n°, chromatique, jour, drapeaux?]], s: ses chiffres, rang }]
  let parEspece = new Map();   // n° -> { captures: [{ l, n, k, s, d, j, p }], shiny, derniere }
  let parLogin = new Map();
  let classement = [];
  let ficheId = 0;

  // --- Petits outils ------------------------------------------------------------------------
  const sansAccents = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const numero = (id) => String(id).padStart(3, '0');
  const genDe = (id) => GENS.findIndex(([a, b]) => id >= a && id <= b) + 1;
  const art = (id, shiny) => `${SPRITES}other/official-artwork/${shiny ? 'shiny/' : ''}${id}.png`;
  const petit = (id, shiny) => `${SPRITES}${shiny ? 'shiny/' : ''}${id}.png`;
  // (12/12 au soir) l'espace fine des milliers se voyait à peine avec Outfit (« 25000 ») : espace normale insécable
  const nf = (n) => Number(n || 0).toLocaleString('fr-FR').replace(/[  ]/g, ' ');
  const pluriel = (n, un, plusieurs) => `${nf(n)} ${n > 1 ? plusieurs : un}`;
  const listeFr = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l.join(''));
  const echapper = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const morceau = (classe, texte) => Object.assign(document.createElement('span'), { className: classe, textContent: texte });
  const lireReglage = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
  const ecrireReglage = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* navigation privée */ } };
  const drapeau = (c, bit) => (Number(c[3]) & bit) !== 0;
  const PARTI = 4, RECU = 8;   // (21/12 au soir) donné dans un échange (il reste enregistré), reçu dans un échange

  // Le jour, heure de Paris (celle du PC du live) : le Pokémon du jour change à minuit
  const jourParis = (t = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(t).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  };
  const aujourdhui = () => jourParis();
  const ilYa = (jours) => jourParis(new Date(Date.now() - jours * 86400000));
  const dateFr = (j) => {
    const x = new Date(String(j || '').slice(0, 10) + 'T12:00:00');
    return isNaN(x) ? '' : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  function depuisQuand(t) {
    const min = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (min < 1) return 'à l’instant';
    if (min < 60) return `il y a ${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return `il y a ${h} h`;
    const j = Math.round(h / 24);
    if (j < 7) return `il y a ${j} jour${j > 1 ? 's' : ''}`;
    return 'le ' + new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  }
  const jourActuel = () => (etat.jour && etat.jour.date === aujourdhui() && especes[etat.jour.id - 1] ? etat.jour : null);
  // (12/12 au soir) Le défi du chat va du lundi au dimanche (heure de Paris, comme le PC du live)
  const lundiDe = (j) => {
    const x = new Date(j + 'T12:00:00Z');
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
    return x.toISOString().slice(0, 10);
  };
  const defiEnCours = () => (etat.defi && etat.defi.semaine === lundiDe(aujourdhui()) ? etat.defi : null);
  // (12/12 au soir) Qui a le plus aidé à un défi : [[login, captures], ...] ; un jour AAAA-MM-JJ ; « 14 décembre » ;
  // « dès le premier jour », « en 3 jours »
  const aidesDefi = (x) => (Array.isArray(x) ? x : [])
    .filter((a) => Array.isArray(a) && typeof a[0] === 'string' && Number(a[1]) > 0).slice(0, 5).map((a) => [a[0], Number(a[1])]);
  const unJour = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(String(x || '')) ? String(x) : '');
  const dateLongue = (j) => new Date(j + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const enCombien = (semaine, faitLe) => {
    const n = Math.round((Date.parse(faitLe + 'T12:00:00Z') - Date.parse(semaine + 'T12:00:00Z')) / 86400000) + 1;
    return n <= 1 ? 'dès le premier jour' : `en ${n} jours`;
  };
  const lireStock = (local, cle) => { try { return JSON.parse((local ? localStorage : sessionStorage).getItem(cle)); } catch (e) { return null; } };
  const ecrireStock = (local, cle, v) => { try { (local ? localStorage : sessionStorage).setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };

  // La couleur du chat Twitch d'un dresseur, foncée si elle se lit mal sur le crème
  function lisible(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return '';
    let [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const lum = () => 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    for (let i = 0; i < 14 && lum() > 0.16; i++) { r *= 0.85; g *= 0.85; b *= 0.85; }
    return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  }

  // Une image de Pokémon : l'artwork officiel (le petit sprite des jeux s'il manque), ou le sprite seul pour les
  // silhouettes (léger : il y en a 1025).
  function image(id, shiny, alt, sprite = false) {
    const img = document.createElement('img');
    img.alt = alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    const urls = sprite ? [petit(id, shiny), art(id, shiny)] : [art(id, shiny), petit(id, shiny)];
    let i = 0;
    const essayer = () => { img.classList.toggle('pix', urls[i] === petit(id, shiny)); img.src = urls[i]; };
    img.onerror = () => {
      i += 1;
      if (i < urls.length) essayer();
      else { img.onerror = null; img.removeAttribute('src'); img.classList.add('sans-image'); }
    };
    essayer();
    return img;
  }

  // --- Les cris -----------------------------------------------------------------------------
  const sonPossible = (() => { try { return Boolean(document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"')); } catch (e) { return false; } })();
  let sonActif = sonPossible && lireReglage('pokedex-cris') !== '0';
  let audio = null;
  function crier(id) {
    if (!sonPossible) return;
    try {
      if (audio) audio.pause();
      audio = new Audio(`${CRIS}${id}.ogg`);
      audio.volume = 0.4;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* pas de son : tant pis */ }
  }
  function reglerSon(actif) {
    sonActif = actif;
    ecrireReglage('pokedex-cris', actif ? '1' : '0');
    const b = $('#son');
    b.setAttribute('aria-pressed', String(actif));
    b.title = actif ? 'Cris des Pokémon : oui (touche pour couper)' : 'Cris des Pokémon : non (touche pour les remettre)';
    $('#son-texte').textContent = actif ? 'Cris : oui' : 'Cris : non';
  }

  // --- Les chiffres -------------------------------------------------------------------------
  const valeur = (c) => { const p = especes[c[0] - 1] || {}; return (c[1] ? 1000 : 0) + (p.leg ? 300 : 0) + (p.rare ? 100 : 0) + (drapeau(c, DU_JOUR) ? 20 : 0); };
  function plusBelle(liste) {
    let m = null;
    for (const c of liste) if (!m || valeur(c) > valeur(m) || (valeur(c) === valeur(m) && String(c[2] || '') > String(m[2] || ''))) m = c;
    return m;
  }
  function raison(c) {
    const p = especes[c[0] - 1] || {};
    if (c[1]) return 'Chromatique';
    if (p.leg) return 'Légendaire';
    if (p.rare) return 'Rare au Safari';
    if (drapeau(c, DU_JOUR)) return 'Pokémon du jour';
    return '';
  }
  function chiffresDe(d, premier) {
    const ids = new Set(d.c.map((c) => c[0]));
    const quand = d.c.map((c) => String(c[2] || '')).filter(Boolean).sort();
    const debut = ilYa(6);
    return {
      especes: ids.size,
      captures: d.c.filter((c) => !drapeau(c, RECU)).length,
      shiny: d.c.filter((c) => c[1] && !drapeau(c, PARTI)).length,
      leg: d.c.some((c) => especes[c[0] - 1] && especes[c[0] - 1].leg),
      duJour: d.c.some((c) => drapeau(c, DU_JOUR)),
      gens: GENS.map(([a, b]) => [...ids].filter((id) => id >= a && id <= b).length),
      depuis: quand[0] || '',
      premier,
      semaine: d.c.filter((c) => c[2] && String(c[2]) >= debut && !drapeau(c, RECU)),
      prise: plusBelle(d.c.filter((c) => !drapeau(c, PARTI)))
    };
  }

  function indexer() {
    parEspece = new Map();
    parLogin = new Map();
    // Le « 1er » vient du PC du live (à la seconde près) ; avec d'anciennes données, c'est la plus ancienne capture
    const avecPremiers = dresseurs.some((d) => d.c.some((c) => drapeau(c, PREMIER)));
    for (const d of dresseurs) {
      d.k = lisible(d.k);
      parLogin.set(d.l.toLowerCase(), d);
      for (const c of d.c) {
        const id = c[0];
        let e = parEspece.get(id);
        if (!e) parEspece.set(id, (e = { captures: [], recus: [], shiny: 0, derniere: '' }));
        if (drapeau(c, RECU)) { e.recus.push({ l: d.l, n: d.n, k: d.k, s: c[1] ? 1 : 0, d: String(c[2] || ''), x: drapeau(c, PARTI) }); continue; }   // pas une capture
        e.captures.push({ l: d.l, n: d.n, k: d.k, s: c[1] ? 1 : 0, d: String(c[2] || ''), j: drapeau(c, DU_JOUR), p: drapeau(c, PREMIER), x: drapeau(c, PARTI) });
        if (c[1]) e.shiny += 1;
      }
    }
    const premiers = new Map();
    for (const e of parEspece.values()) {
      e.captures.sort((a, b) => (b.p - a.p) || (a.d || '9').localeCompare(b.d || '9'));
      if (!avecPremiers) e.captures[0].p = true;
      e.derniere = e.captures.reduce((m, c) => (c.d > m ? c.d : m), '');
      for (const l of new Set(e.captures.filter((c) => c.p).map((c) => c.l))) premiers.set(l, (premiers.get(l) || 0) + 1);
    }
    for (const d of dresseurs) d.s = chiffresDe(d, premiers.get(d.l) || 0);
    classement = [...dresseurs].sort((a, b) => b.s.especes - a.s.especes || b.s.shiny - a.s.shiny || b.s.premier - a.s.premier || a.n.localeCompare(b.n, 'fr'));
    classement.forEach((d, i) => {
      const p = classement[i - 1];
      d.rang = p && p.s.especes === d.s.especes && p.s.shiny === d.s.shiny && p.s.premier === d.s.premier ? p.rang : i + 1;
    });
    $('#liste-dresseurs').replaceChildren(...[...dresseurs].sort((a, b) => a.n.localeCompare(b.n, 'fr'))
      .map((d) => Object.assign(document.createElement('option'), { value: d.n })));
  }

  // Ce qu'on montre dans la grille : le chat entier, ou un dresseur
  function attrapes() {
    if (!etat.dresseur) return new Map([...parEspece].map(([id, e]) => [id, { fois: e.captures.length, shiny: e.shiny, derniere: e.derniere }]));
    const m = new Map();
    for (const c of etat.dresseur.c) {
      const [id, s, q] = c;
      const x = m.get(id) || { fois: 0, shiny: 0, derniere: '', parti: true };
      if (!drapeau(c, PARTI)) x.parti = false;   // (21/12 au soir) il en a encore un
      x.fois += 1;
      if (s) x.shiny += 1;
      if (String(q || '') > x.derniere) x.derniere = String(q || '');
      m.set(id, x);
    }
    return m;
  }

  // --- Les nouvelles du Safari --------------------------------------------------------------
  function nouvelles() {
    let captures = 0, shiny = 0;
    for (const e of parEspece.values()) { captures += e.captures.length; shiny += e.shiny; }
    $('#nb-especes').textContent = nf(parEspece.size);
    $('#jauge').style.width = (100 * parEspece.size / TOTAL).toFixed(2) + '%';
    const morceaux = [`<b>${pluriel(captures, 'capture', 'captures')}</b>`, pluriel(shiny, 'chromatique', 'chromatiques'), pluriel(dresseurs.length, 'dresseur', 'dresseurs')];
    if (etat.maj) morceaux.push('mis à jour ' + depuisQuand(etat.maj));
    $('#details').innerHTML = morceaux.join(' · ');

    const pot = etat.pot;
    $('#cagnotte').hidden = !pot;
    if (pot) {
      const [m, o] = pot;
      $('#pot-montant').textContent = nf(m);
      $('#pot-objectif').textContent = nf(o);
      $('#pot-jauge').style.width = Math.min(100, (100 * m) / o).toFixed(2) + '%';
      $('#pot-texte').textContent = m >= o ? 'Pleine : le légendaire peut venir en live !' : `Encore ${nf(o - m)} points de chaîne avant le légendaire.`;
    }

    // (12/12 au soir) Le défi du chat de la semaine : touché, il montre les Pokémon de son type
    const df = defiEnCours();
    const boite = $('#defi');
    boite.hidden = !df;
    if (df) {
      const [nomT, c] = TYPES[df.type];
      const fait = df.fait || df.compte >= df.objectif;
      boite.classList.toggle('fait', fait);
      boite.title = `Voir les Pokémon ${nomT}`;
      boite.innerHTML = `<h2 class="etiquette">Défi de la semaine</h2>
        <p class="grand"><b>${nf(Math.min(df.compte, df.objectif))}</b><span> / ${nf(df.objectif)} Pokémon</span><span class="type" style="--c:${c}">${echapper(nomT)}</span></p>
        <div class="barre"><i style="width:${Math.min(100, (100 * df.compte) / df.objectif).toFixed(1)}%"></i></div>
        <p class="details">${fait
          ? `Relevé ! <b>${nf(df.bonus)} points</b> sont allés dans la cagnotte légendaire.`
          : `Le chat doit en attraper ${nf(df.objectif)} d’ici dimanche : <b>${nf(df.bonus)} points</b> pour la cagnotte légendaire.`}</p>${ligneAides(df.par, 3, false)}`;
      boite.setAttribute('aria-label', `Défi de la semaine : ${nf(Math.min(df.compte, df.objectif))} sur ${nf(df.objectif)} Pokémon ${nomT}${fait ? ', relevé' : ''}. Voir les Pokémon ${nomT}.`);
    }

    const j = jourActuel();
    const b = $('#du-jour');
    b.hidden = !j;
    if (j && b.dataset.id !== String(j.id)) {
      b.dataset.id = j.id;
      const nom = especes[j.id - 1].nom;
      b.replaceChildren(morceau('etiquette', 'Pokémon du jour'), image(j.id, false, ''), Object.assign(document.createElement('b'), { textContent: nom }),
        morceau('plus', 'Il sort plus souvent et rapporte 3 fois plus de points pendant le live.'));
      b.setAttribute('aria-label', `Pokémon du jour : ${nom}, points ×3 pendant le live`);
      // Sur téléphone, les nouvelles glissent sur le côté et le Pokémon du jour passe en premier : le navigateur
      // garderait la carte d'avant à l'écran, on revient donc au début du bandeau.
      requestAnimationFrame(() => b.parentElement.scrollTo({ left: 0 }));
    }

    // Le biome où est le Safari (celui des prochaines rencontres) et ceux d'avant : le Safari n'en garde que 5
    const bio = etat.biomes;
    const actuel = bio ? (BIOMES[bio.dernier] ? bio.dernier : bio.vus.find((k) => BIOMES[k]) || '') : '';
    $('#biomes').hidden = !actuel;
    if (actuel) {
      const box = $('#biomes');
      box.style.setProperty('--ciel', BIOMES[actuel][1]);
      box.style.setProperty('--sol', BIOMES[actuel][2]);
      $('#biome-nom').textContent = BIOMES[actuel][0];
      const types = Object.keys(LIEU_DU_TYPE).filter((t) => LIEU_DU_TYPE[t] === actuel).map((t) => TYPES[t][0]);
      $('#biome-types').textContent = types.length ? 'Pokémon ' + listeFr(types) : '';
      const avant = bio.vus.filter((k) => k !== actuel && BIOMES[k]);
      $('#biomes-avant').hidden = !avant.length;
      $('#liste-biomes').replaceChildren(...avant.map((k) => {
        const li = document.createElement('li');
        li.textContent = BIOMES[k][0];
        li.style.setProperty('--plateau', BIOMES[k][3]);
        li.style.setProperty('--bord', BIOMES[k][4]);
        return li;
      }));
    }

    // Les dernières rencontres réussies : qui a attrapé quoi (dans l'ordre où ils l'ont attrapé)
    const fil = etat.dernieres.filter((x) => especes[x[0] - 1]);
    $('#dernieres').hidden = !fil.length;
    $('#fil').replaceChildren(...fil.map(([id, s, q, logins]) => {
      const qui = logins.slice().reverse().map((l) => parLogin.get(String(l).toLowerCase())).filter(Boolean);
      const p = especes[id - 1];
      const li = document.createElement('li');
      const bt = document.createElement('button');
      bt.type = 'button';
      bt.className = 'fil-case';
      bt.dataset.id = id;
      const nom = morceau('fil-nom', p.nom);
      if (s) nom.insertAdjacentHTML('beforeend', ' ' + ETOILE);
      const premier = morceau('fil-qui', qui.length ? 'par ' + qui[0].n : '');
      if (qui[0] && qui[0].k) premier.style.setProperty('--k', qui[0].k);
      let suite = morceau('fil-plus', '');
      if (qui.length === 2) {
        suite = morceau('fil-qui', 'et ' + qui[1].n);
        if (qui[1].k) suite.style.setProperty('--k', qui[1].k);
      } else if (qui.length > 2) {
        suite.textContent = `et ${qui.length - 1} autres`;
      }
      const t = Date.parse(q);
      bt.append(image(id, Boolean(s), ''), nom, premier, suite, morceau('fil-quand', isNaN(t) ? '' : depuisQuand(t)));
      const noms = listeFr(qui.map((d) => d.n));
      bt.title = noms ? `Attrapé par ${noms}` : '';
      bt.setAttribute('aria-label', `${p.nom}${s ? ' chromatique' : ''}${noms ? ', attrapé par ' + noms : ''}`);
      li.append(bt);
      return li;
    }));
    afficherVisite();
  }

  // --- Nouveau depuis ta dernière visite -----------------------------------------------------
  // (12/12 au soir) Ce navigateur garde ce que le chat avait attrapé à ta dernière visite (rien n'est envoyé nulle part).
  // Le point de départ reste le même tant que l'onglet est ouvert, même rechargé : pendant un live, les nouvelles
  // espèces s'ajoutent aux autres.
  function noterVisite() {
    let captures = 0;
    for (const e of parEspece.values()) captures += e.captures.length;
    const vus = [...parEspece.keys()].sort((a, b) => a - b);
    const ici = { t: Date.now(), n: captures, vus };
    let depart = lireStock(false, CLE_VISITE);
    if (!depart || !Array.isArray(depart.vus)) {
      const avant = lireStock(true, CLE_VISITE);
      depart = avant && Array.isArray(avant.vus) ? avant : { t: ici.t, n: captures, vus, premiere: true };
      ecrireStock(false, CLE_VISITE, depart);
    }
    ecrireStock(true, CLE_VISITE, ici);
    const deja = new Set(depart.vus.map(Number));
    etat.nouveaux = new Set(vus.filter((id) => !deja.has(id)));
    etat.visite = { t: Number(depart.t) || 0, premiere: Boolean(depart.premiere), captures: Math.max(0, captures - (Number(depart.n) || 0)) };
  }

  function afficherVisite() {
    const v = etat.visite;
    const n = etat.nouveaux.size;
    const filtre = $('#filtre-nouveaux');
    filtre.hidden = !n;
    filtre.textContent = n ? `Nouveaux (${nf(n)})` : 'Nouveaux';
    if (!n && etat.filtre === 'nouveaux') reglerFiltre(etat.dresseur ? 'attrapes' : 'tous');
    const box = $('#visite');
    box.hidden = !v || lireStock(false, 'pokedex-visite-masque') === 1 || (!n && (v.premiere || !v.captures));
    if (box.hidden) return;
    const titre = $('#visite-titre');
    titre.textContent = v.premiere ? 'Depuis ton arrivée' : 'Depuis ta dernière visite';
    titre.append(morceau('visite-quand', depuisQuand(v.t)));
    const nouvellesEspeces = n > 1 ? `${nf(n)} nouvelles espèces` : 'Une nouvelle espèce';
    $('#visite-texte').innerHTML = n
      ? `<b>${nouvellesEspeces}</b> pour le chat${v.captures > n ? `, sur ${pluriel(v.captures, 'capture', 'captures')}` : ''}.`
      : `${pluriel(v.captures, 'capture', 'captures')}, mais pas de nouvelle espèce pour le chat.`;
    $('#visite-voir').hidden = !n;
    const ids = [...etat.nouveaux].sort((a, b) => (parEspece.get(b).derniere || '').localeCompare(parEspece.get(a).derniere || '') || a - b);
    const montres = ids.slice(0, 12);
    const items = montres.map((id) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'visite-case';
      b.dataset.id = id;
      b.title = especes[id - 1].nom;
      b.setAttribute('aria-label', `${especes[id - 1].nom} : voir sa fiche`);
      const img = image(id, false, '', true);
      img.classList.add('sprite');
      b.append(img);
      li.append(b);
      return li;
    });
    if (ids.length > montres.length) items.push(Object.assign(document.createElement('li'), { className: 'visite-plus', textContent: `+${nf(ids.length - montres.length)}` }));
    $('#visite-sprites').replaceChildren(...items);
  }

  // --- La grille ----------------------------------------------------------------------------
  function caseDe(p, x, j) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'case ' + (x ? 'attrape' : 'manque') + (j && j.id === p.id ? ' jour' : '');
    b.dataset.id = p.id;
    const neuf = Boolean(x) && etat.nouveaux.has(p.id);   // (12/12 au soir) attrapé par le chat depuis ta dernière visite
    b.setAttribute('aria-label', `${p.nom}, ${x ? (x.fois > 1 ? `attrapé ${x.fois} fois` : 'attrapé') : 'pas encore attrapé'}${x && x.shiny ? ', chromatique' : ''}${neuf ? ', nouveau depuis ta dernière visite' : ''}`);
    const img = image(p.id, false, '', !x);
    img.classList.add('sprite');
    b.append(morceau('num', numero(p.id)), img, morceau('nom', p.nom));
    if (x) b.insertAdjacentHTML('beforeend', `<span class="pris">${x.fois > 1 ? '×' + x.fois : ''}${BALL}</span>`);
    if (x && x.shiny) b.insertAdjacentHTML('beforeend', ETOILE);
    if (neuf) b.append(morceau('neuf', 'Nouveau'));
    if (x && x.parti) { b.append(morceau('troc', 'Échangé')); b.setAttribute('aria-label', b.getAttribute('aria-label') + ', échangé'); }
    return b;
  }

  function afficher() {
    const vus = attrapes();
    const texte = sansAccents(etat.texte).replace(/^(#|n°\s*|no\s*)/, '');
    const nombre = /^\d+$/.test(texte) ? Number(texte) : 0;
    const j = jourActuel();
    const ps = especes.filter((p) => {
      const x = vus.get(p.id);
      if (etat.filtre === 'attrapes' && !x) return false;
      if (etat.filtre === 'manquants' && x) return false;
      if (etat.filtre === 'autres' && (x || !parEspece.has(p.id))) return false;
      if (etat.filtre === 'nouveaux' && !etat.nouveaux.has(p.id)) return false;
      if (etat.gen && genDe(p.id) !== etat.gen) return false;
      if (etat.type && !p.types.includes(etat.type)) return false;
      if (etat.special === 'leg' && !p.leg) return false;
      if (etat.special === 'rare' && !p.rare) return false;
      if (etat.special === 'shiny' && !(x && x.shiny)) return false;
      if (texte && !(nombre ? p.id === nombre : p.cle.includes(texte))) return false;
      return true;
    });
    if (etat.tri === 'fois') {
      const f = (p) => (parEspece.get(p.id) || { captures: [] }).captures.length;
      ps.sort((a, b) => f(b) - f(a) || a.id - b.id);
    } else if (etat.tri === 'recent') {
      const r = (p) => (vus.get(p.id) || {}).derniere || '';
      ps.sort((a, b) => r(b).localeCompare(r(a)) || a.id - b.id);
    } else if (etat.tri === 'nom') {
      ps.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    }
    const frag = document.createDocumentFragment();
    for (const p of ps) frag.append(caseDe(p, vus.get(p.id), j));
    $('#grille').replaceChildren(frag);
    $('#vide').hidden = ps.length > 0;
    $('#resultat').textContent = ps.length === especes.length ? `${nf(ps.length)} Pokémon` : `${nf(ps.length)} Pokémon sur ${nf(especes.length)}`;
  }

  // --- Les échanges (21/12 au soir) -----------------------------------------------------------
  // Le site prépare la commande ; l'échange se fait dans le chat (Twitch prouve qui parle) et le Safari vérifie tout.
  const cleTroc = (c) => c[0] + (c[1] ? 's' : '');
  function aDonner(d) {   // ce qu'il a encore, sauf son compagnon s'il n'en a qu'un
    const m = new Map();
    for (const c of d.c) if (!drapeau(c, PARTI)) m.set(cleTroc(c), (m.get(cleTroc(c)) || 0) + 1);
    const co = Array.isArray(d.co) ? (Number(d.co[4]) || d.co[0]) + (d.co[1] ? 's' : '') : '';
    if (co && m.get(co) === 1) m.delete(co);
    return [...m.keys()].map((k) => ({ id: parseInt(k, 10), s: k.endsWith('s') ? 1 : 0 }));
  }
  const connait = (d, x) => d.c.some((c) => c[0] === x.id && (!x.s || c[1]));
  const nomTroc = (x) => especes[x.id - 1].nom + (x.s ? ' shiny' : '');
  // Les échanges possibles pour avoir ce Pokémon : [{ avec, veut, donne: [...] }]
  function trocsPour(moi, id) {
    const leg = Boolean(especes[id - 1].leg);
    const miens = aDonner(moi).filter((x) => Boolean(especes[x.id - 1].leg) === leg);
    const l = [];
    for (const d of dresseurs) {
      if (d === moi) continue;
      for (const veut of aDonner(d).filter((x) => x.id === id && !connait(moi, x))) {
        const donne = miens.filter((x) => x.s === veut.s && !connait(d, x)).sort((a, b) => especes[a.id - 1].nom.localeCompare(especes[b.id - 1].nom, 'fr'));
        if (donne.length) l.push({ avec: d, veut, donne });
      }
    }
    return l.sort((a, b) => a.veut.s - b.veut.s || a.avec.n.localeCompare(b.avec.n, 'fr'));
  }
  let trocs = [];
  function blocEchange() {
    const bloc = $('#fiche-echange');
    const moi = etat.dresseur;
    trocs = etat.echanges && moi ? trocsPour(moi, ficheId) : [];
    bloc.hidden = !trocs.length;
    if (!trocs.length) return;
    $('#troc-avec').replaceChildren(...trocs.map((t, i) => new Option(t.avec.n + (t.veut.s ? ' (shiny)' : ''), i)));
    choisirTroc();
  }
  function choisirTroc() {
    const t = trocs[Number($('#troc-avec').value) || 0];
    const avant = $('#troc-donne').value;
    $('#troc-donne').replaceChildren(...t.donne.map((x) => new Option(nomTroc(x), nomTroc(x))));
    if (t.donne.some((x) => nomTroc(x) === avant)) $('#troc-donne').value = avant;
    $('#troc-aide').textContent = 'Copie la commande, à coller dans le chat pendant un live. Ce que tu donnes reste dans ton Pokédex, mais tu ne l’as plus. Un échange par jour.';
  }

  // --- Le compagnon (21/12) ------------------------------------------------------------------
  function leCompagnon(d) {
    const c = etat.compagnons && d && Array.isArray(d.co) ? d.co : null;
    const p = c && especes[c[0] - 1];
    return p ? { id: p.id, nom: p.nom, shiny: Boolean(c[1]), niveau: Number(c[2]) || 5, reste: Number(c[3]) || 0 } : null;
  }

  // (21/12 soir) Le décor du biome où il vit, comme dans sa fiche
  function decorDe(id) {
    const b = BIOMES[LIEU_DU_TYPE[especes[id - 1]?.types?.[0]]];
    return b ? ` style="--ciel:${b[1]};--sol:${b[2]};--plateau:${b[3]};--bord:${b[4]}"` : '';
  }
  // Un pseudo noir ou presque blanc rendait la carte grise ou illisible : elle prend alors le rouge du Safari
  function couleurCarte(k) {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(k || '');
    if (!m) return '#c8331d';
    const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16));
    const clarte = (.299 * r + .587 * g + .114 * b) / 255;
    return clarte < .12 || clarte > .8 ? '#c8331d' : k;
  }

  function blocCompagnon(d) {
    if (!etat.compagnons) return '';
    const c = leCompagnon(d);
    if (!c) {
      return `<h4 class="titre-bloc">Compagnon</h4>
      <p class="compagnon compagnon-vide">Pas encore de compagnon. Ouvre un Pokémon attrapé, puis « Prendre comme compagnon ».</p>`;
    }
    const [de, a] = c.niveau < 20 ? [5, 20] : [20, 38];
    const plein = c.reste ? Math.max(3, Math.min(100, 100 * (c.niveau - de) / (a - de))) : 100;
    return `<h4 class="titre-bloc">Compagnon</h4>
      <button type="button" class="compagnon" id="carte-compagnon" title="Voir la fiche de ${echapper(c.nom)}"${decorDe(c.id)}>
        <span class="compagnon-image"><i class="compagnon-socle"></i></span>
        <span class="compagnon-texte">
          <span class="compagnon-nom">${echapper(c.nom)}${c.shiny ? ETOILE : ''}<b>Niveau ${c.niveau}</b></span>
          <span class="barre"><i style="width:${plein.toFixed(1)}%"></i></span>
          <span class="compagnon-reste">${c.reste ? `Évolution dans ${pluriel(c.reste, 'capture', 'captures')}` : 'Il a fini d’évoluer.'}</span>
        </span>
      </button>`;
  }

  // --- La carte de dresseur -----------------------------------------------------------------
  function carte() {
    const d = etat.dresseur;
    const c = $('#carte');
    c.hidden = !d;
    if (!d) { c.replaceChildren(); return; }
    const s = d.s;
    const prise = s.prise;
    const r = prise ? raison(prise) : '';
    const rang = d.rang === 1 ? '1er' : d.rang + 'e';
    const gagnes = BADGES.filter((g) => g.ok(s)).length;
    c.style.setProperty('--k', couleurCarte(d.k));
    c.innerHTML = `
      <h2 class="etiquette">Carte de dresseur</h2>
      <div class="carte-tete">
        <div class="carte-avatar" id="carte-avatar"></div>
        <div class="carte-qui">
          <p class="carte-sur">Dresseur du Safari</p>
          <h3 class="carte-nom" id="carte-nom">${echapper(d.n)}</h3>
          <p class="carte-info"><b>${rang}</b> du classement sur ${nf(dresseurs.length)}${s.depuis ? ` · dresseur depuis le ${dateFr(s.depuis)}` : ''}</p>
        </div>
        <div class="carte-actions">
          <button type="button" class="bouton petit" data-action="image"><span>Partager en image</span></button>
          <button type="button" class="bouton petit clair" data-action="copier"><span>Copier le lien</span></button>
          <button type="button" class="bouton petit clair" data-action="chat"><span>Tout le chat</span></button>
        </div>
      </div>
      <div class="carte-stats">
        <div class="stat"><b>${nf(s.especes)}</b><span>espèce${s.especes > 1 ? 's' : ''} sur 1 025</span><div class="barre"><i style="width:${(100 * s.especes / TOTAL).toFixed(2)}%"></i></div></div>
        <div class="stat"><b>${nf(s.shiny)}</b><span>chromatique${s.shiny > 1 ? 's' : ''}</span></div>
        <div class="stat" title="Espèces que ce dresseur a été le tout premier du chat à attraper"><b>${nf(s.premier)}</b><span>fois le 1er du chat</span></div>
        <div class="stat prise" id="carte-prise"></div>
      </div>
      ${blocCompagnon(d)}
      <h4 class="titre-bloc">Par génération</h4>
      <div class="carte-gens">${GENS.map(([a, b], i) => `<div class="gen"><b>${i + 1}G</b><div class="barre"><i style="width:${(100 * s.gens[i] / (b - a + 1)).toFixed(1)}%"></i></div><span>${s.gens[i]} / ${b - a + 1}</span></div>`).join('')}</div>
      <h4 class="titre-bloc">Badges (${gagnes} / ${BADGES.length})</h4>
      <ul class="badges">${BADGES.map((g) => {
        const ok = g.ok(s);
        return `<li class="badge${ok ? '' : ' non'}" title="${echapper(g.quoi)}${ok ? '' : ' (pas encore)'}"><span class="medaille" style="--c:${g.c}">${g.svg || g.txt}</span><span class="badge-nom">${g.nom}</span></li>`;
      }).join('')}</ul>`;
    const co = leCompagnon(d);
    if (co) {
      const boite = $('#carte-compagnon');
      boite.querySelector('.compagnon-image').append(image(co.id, co.shiny, ''));
      boite.addEventListener('click', () => ouvrirFiche(co.id));
    }
    if (prise) {
      const p = especes[prise[0] - 1];
      $('#carte-avatar').append(image(prise[0], Boolean(prise[1]), ''));
      const box = $('#carte-prise');
      box.append(image(prise[0], Boolean(prise[1]), ''), morceau('', r ? 'Plus belle prise' : 'Dernière prise'), morceau('quoi', p ? p.nom : ''), morceau('', r || dateFr(prise[2])));
      box.title = p ? `Voir la fiche de ${p.nom}` : '';
      box.style.cursor = 'pointer';
      box.addEventListener('click', () => ouvrirFiche(prise[0]));
    }
  }

  // --- La carte de dresseur en image ---------------------------------------------------------
  // (12/12 au soir) Dessinée dans le navigateur (1200 × 675, le format des images de Discord et de X) : rien n'est
  // envoyé, l'image ne part que si le visiteur la partage lui-même.
  function chargerImage(url) {
    return new Promise((ok) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';   // PokeAPI (GitHub) le permet : l'image reste exportable
      img.onload = () => ok(img);
      img.onerror = () => ok(null);
      img.src = url;
    });
  }
  function rectangle(g, x, y, l, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + l, y, x + l, y + h, r);
    g.arcTo(x + l, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + l, y, r);
    g.closePath();
  }
  const police = (graisse, taille) => `${graisse} ${taille}px Outfit, "Segoe UI", system-ui, sans-serif`;
  // Écrit un texte sans dépasser `max` pixels : la taille baisse jusqu'à `mini`, puis le texte est coupé
  function ecrireDans(g, texte, x, y, max, graisse, taille, mini = taille) {
    let t = taille;
    g.font = police(graisse, t);
    while (t > mini && g.measureText(texte).width > max) { t -= 2; g.font = police(graisse, t); }
    let s = texte;
    while (s.length > 1 && g.measureText(s).width > max) s = s.slice(0, -1);
    g.fillText(s === texte ? s : s.slice(0, -1).trimEnd() + '…', x, y);
  }
  function lettres(g, texte, x, y, espace) {   // petites capitales espacées (les étiquettes du site)
    for (const c of texte) { g.fillText(c, x, y); x += g.measureText(c).width + espace; }
    return x;
  }

  async function dessinerCarte(d) {
    const L = 1200, H = 675;
    const cv = document.createElement('canvas');
    cv.width = L;
    cv.height = H;
    const g = cv.getContext('2d');
    try { await Promise.all([600, 700, 800].map((w) => document.fonts.load(police(w, 40)))); } catch (e) { /* police du système */ }
    const s = d.s;
    const prise = s.prise;
    let img = prise ? await chargerImage(art(prise[0], Boolean(prise[1]))) : null;
    let pixel = false;
    if (prise && !img) { img = await chargerImage(petit(prise[0], Boolean(prise[1]))); pixel = Boolean(img); }

    // La coque rouge et la lentille du Pokédex
    const fond = g.createLinearGradient(0, 0, 0, H);
    fond.addColorStop(0, '#d23a22');
    fond.addColorStop(1, '#ad2a18');
    g.fillStyle = fond;
    g.fillRect(0, 0, L, H);
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(70, 56, 31, 0, 7); g.fill();
    const verre = g.createRadialGradient(62, 48, 3, 70, 56, 25);
    verre.addColorStop(0, '#c4e8ff');
    verre.addColorStop(0.45, '#3f9de9');
    verre.addColorStop(1, '#1b5aa6');
    g.fillStyle = verre;
    g.beginPath(); g.arc(70, 56, 24, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.beginPath(); g.arc(62, 47, 6.5, 0, 7); g.fill();
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#ffd5c8';
    g.font = police(700, 15);
    lettres(g, 'RYUZIIX SAFARI', 120, 45, 2);
    g.fillStyle = '#fff';
    g.font = police(800, 32);
    g.fillText('Pokédex du chat', 120, 82);
    g.textAlign = 'right';
    g.font = police(700, 20);
    g.fillText('twitch.tv/ryuziix', L - 44, 68);
    g.textAlign = 'left';

    // L'écran crème
    rectangle(g, 28, 108, L - 56, H - 136, 26);
    g.fillStyle = '#fffdf8';
    g.fill();

    // À gauche : qui, son rang, ses chiffres, ses badges
    const k = d.k || '#3f1a10';
    g.fillStyle = '#c8331d';
    g.beginPath(); g.arc(69, 156, 5, 0, 7); g.fill();
    g.font = police(800, 15);
    lettres(g, 'CARTE DE DRESSEUR', 84, 161, 1.6);
    g.fillStyle = k;
    ecrireDans(g, d.n, 62, 228, 640, 800, 66, 40);
    const rang = d.rang === 1 ? '1er' : d.rang + 'e';
    g.fillStyle = '#8a6a55';
    ecrireDans(g, `${rang} du classement sur ${nf(dresseurs.length)}${s.depuis ? ` · dresseur depuis le ${dateFr(s.depuis)}` : ''}`, 64, 266, 640, 600, 21, 16);
    const boites = [
      [64, 252, nf(s.especes), `espèce${s.especes > 1 ? 's' : ''} sur 1 025`, s.especes / TOTAL],
      [332, 178, nf(s.shiny), `chromatique${s.shiny > 1 ? 's' : ''}`, -1],
      [526, 178, nf(s.premier), 'fois le 1er du chat', -1]
    ];
    for (const [x, l, nombre, legende, part] of boites) {
      rectangle(g, x, 294, l, 132, 18);
      g.fillStyle = '#fff';
      g.fill();
      g.strokeStyle = '#efe1c9';
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = '#3f1a10';
      ecrireDans(g, nombre, x + 20, 360, l - 40, 800, 54, 36);
      g.fillStyle = '#8a6a55';
      ecrireDans(g, legende, x + 20, 392, l - 36, 600, 18, 14);
      if (part >= 0) {
        rectangle(g, x + 20, 404, l - 40, 10, 5);
        g.fillStyle = '#eadcc2';
        g.fill();
        if (part > 0) {
          rectangle(g, x + 20, 404, Math.max(10, (l - 40) * Math.min(1, part)), 10, 5);
          g.fillStyle = '#4db848';
          g.fill();
        }
      }
    }
    const gagnes = BADGES.filter((b) => b.ok(s)).length;
    g.fillStyle = '#8a6a55';
    g.font = police(800, 15);
    lettres(g, `BADGES · ${gagnes} / ${BADGES.length}`, 64, 470, 1.6);
    BADGES.forEach((b, i) => {
      const ok = b.ok(s);
      const x = 89 + i * 62, y = 518;
      g.fillStyle = ok ? b.c : '#efe6d6';
      g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill();
      g.strokeStyle = ok ? 'rgba(43,26,16,.28)' : '#e2d3b8';
      g.lineWidth = 2;
      g.stroke();
      if (b.svg) {
        g.save();
        g.translate(x - 13.2, y - 13.2);
        g.scale(1.1, 1.1);
        const forme = new Path2D(b.svg === COURONNE ? FORME_COURONNE : FORME_ETOILE);
        g.fillStyle = ok ? '#fff' : '#d8c8ad';
        g.fill(forme);
        if (ok) { g.strokeStyle = '#2b1a10'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke(forme); }
        g.restore();
      } else {
        g.textAlign = 'center';
        g.font = police(800, b.txt.length > 2 ? 15 : 18);
        g.fillStyle = ok ? '#fff' : '#cdbb9d';
        if (ok) { g.shadowColor = 'rgba(43,26,16,.45)'; g.shadowBlur = 2; g.shadowOffsetY = 1; }
        g.fillText(b.txt, x, y + 6);
        g.shadowColor = 'transparent';
        g.textAlign = 'left';
      }
    });

    // À droite : sa plus belle prise, dans le décor du biome de son type
    const sx = 732, sy = 132, sl = 388, sh = 456;
    g.save();
    rectangle(g, sx, sy, sl, sh, 22);
    g.clip();
    const p = prise ? especes[prise[0] - 1] : null;
    const lieu = BIOMES[(p && LIEU_DU_TYPE[p.types[0]]) || 'meadow'];
    g.fillStyle = lieu[1];
    g.fillRect(sx, sy, sl, sh);
    g.fillStyle = lieu[2];
    g.fillRect(sx, sy + sh * 0.62, sl, sh * 0.38);
    const cx = sx + sl / 2;
    g.fillStyle = lieu[4];
    g.beginPath(); g.ellipse(cx, 546, 150, 36, 0, 0, 7); g.fill();
    g.fillStyle = lieu[3];
    g.beginPath(); g.ellipse(cx, 538, 150, 32, 0, 0, 7); g.fill();
    if (img) {
      const t = 300;
      g.imageSmoothingEnabled = !pixel;
      g.shadowColor = 'rgba(0,0,0,.16)';
      g.shadowBlur = 10;
      g.shadowOffsetY = 8;
      g.drawImage(img, cx - t / 2, 548 - t, t, t);
      g.shadowColor = 'transparent';
      g.imageSmoothingEnabled = true;
    }
    g.restore();
    if (p) {
      const r = raison(prise);
      g.fillStyle = '#8a6a55';
      g.font = police(800, 14);
      lettres(g, r ? 'PLUS BELLE PRISE' : 'DERNIÈRE PRISE', sx + 24, sy + 36, 1.6);
      g.fillStyle = '#3f1a10';
      ecrireDans(g, p.nom, sx + 22, sy + 74, sl - 44, 800, 32, 22);
      if (r) {
        const couleur = { Chromatique: '#d4429c', Légendaire: '#b07a0a', 'Rare au Safari': '#2f86dc', 'Pokémon du jour': '#b55a00' }[r] || '#8a6a55';
        g.font = police(800, 14);
        const lr = g.measureText(r).width + 24;
        rectangle(g, sx + 22, sy + 88, lr, 28, 14);
        g.fillStyle = couleur;
        g.fill();
        g.fillStyle = '#fff';
        g.fillText(r, sx + 34, sy + 107);
      }
    }

    // En bas : l'adresse du site et comment jouer
    g.fillStyle = '#c8331d';
    g.font = police(700, 19);
    g.fillText('ryuziix-fr.github.io/pokedex', 64, 618);
    g.fillStyle = '#8a6a55';
    g.font = police(600, 19);
    g.textAlign = 'right';
    g.fillText('!capture pendant les lives', sx + sl, 618);
    g.textAlign = 'left';
    return cv;
  }

  let partageUrl = '';
  let partageFichier = null;
  async function partagerCarte() {
    const d = etat.dresseur;
    if (!d) return;
    const dlg = $('#partage');
    const attente = $('#partage-attente');
    $('#partage-image').hidden = true;
    attente.hidden = false;
    attente.textContent = 'Préparation de l’image…';
    ['#partage-partager', '#partage-copier', '#partage-telecharger'].forEach((x) => { $(x).hidden = true; });
    if (!dlg.open) dlg.showModal();
    try {
      const cv = await dessinerCarte(d);
      const blob = await new Promise((ok, non) => cv.toBlob((b) => (b ? ok(b) : non(new Error('image'))), 'image/png'));
      if (etat.dresseur !== d || !dlg.open) return;
      if (partageUrl) URL.revokeObjectURL(partageUrl);
      partageUrl = URL.createObjectURL(blob);
      const nom = `carte-${d.l.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'dresseur'}.png`;
      partageFichier = new File([blob], nom, { type: 'image/png' });
      const img = $('#partage-image');
      img.src = partageUrl;
      img.alt = `Carte de dresseur de ${d.n}`;
      img.hidden = false;
      attente.hidden = true;
      const a = $('#partage-telecharger');
      a.href = partageUrl;
      a.download = nom;
      a.hidden = false;
      let peutPartager = false;
      try { peutPartager = Boolean(navigator.canShare && navigator.canShare({ files: [partageFichier] })); } catch (e) { /* non */ }
      $('#partage-partager').hidden = !peutPartager;
      $('#partage-copier').hidden = !(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
    } catch (e) {
      attente.textContent = 'L’image n’a pas pu être préparée. Réessaie dans un instant.';
    }
  }

  // (12/12 au soir) « Ont le plus aidé : A (4), B (2) et C (1) » ; `boutons` : chaque nom ouvre la carte du dresseur
  function ligneAides(par, nb, boutons) {
    const l = (par || []).map(([login, n]) => [parLogin.get(login.toLowerCase()), n]).filter(([d]) => d).slice(0, nb);
    if (!l.length) return '';
    const noms = l.map(([d, n]) => {
      const k = d.k ? ` style="--k:${echapper(d.k)}"` : '';
      return (boutons
        ? `<button type="button" class="qui" data-login="${echapper(d.l)}"${k} title="Voir la carte de ${echapper(d.n)}">${echapper(d.n)}</button>`
        : `<b class="qui"${k}>${echapper(d.n)}</b>`) + ` (${nf(n)})`;
    });
    const liste = noms.length > 1 ? `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}` : noms[0];
    return `<p class="aides">${noms.length > 1 ? 'Ont le plus aidé' : 'A le plus aidé'} : ${liste}</p>`;
  }

  // (12/12 au soir) Les défis du chat : celui de la semaine, puis les défis passés
  function afficherDefis() {
    const df = defiEnCours();
    const liste = (df ? [Object.assign({ enCours: true }, df)] : []).concat(etat.defisPasses.filter((x) => !df || x.semaine !== df.semaine));
    $('#defis').hidden = !liste.length;
    $('#liste-defis').innerHTML = liste.map((x) => {
      const [nomT, c] = TYPES[x.type];
      const fait = x.fait || x.compte >= x.objectif;
      const res = fait ? `Relevé${x.faitLe ? ' ' + enCombien(x.semaine, x.faitLe) : ''} !`
        : `${x.enCours ? 'En cours' : 'Pas relevé'} : ${nf(Math.min(x.compte, x.objectif))} / ${nf(x.objectif)}`;
      return `<li class="${fait ? 'fait' : (x.enCours ? 'en-cours' : 'rate')}"><span class="type" style="--c:${c}">${echapper(nomT)}</span>`
        + `<div><p class="quoi"><b>${nf(x.objectif)} Pokémon ${echapper(nomT)}</b> · semaine du ${dateLongue(x.semaine)}</p>`
        + `<p class="res-defi">${res}</p>${ligneAides(x.par, 3, true)}</div></li>`;
    }).join('');
  }

  // --- Le classement ------------------------------------------------------------------------
  function afficherClassement() {
    afficherDefis();   // (12/12 au soir)
    const sem = $('#semaine');
    const meilleurs = dresseurs.filter((d) => d.s.semaine.length > 0)
      .sort((a, b) => b.s.semaine.length - a.s.semaine.length || b.s.especes - a.s.especes || a.n.localeCompare(b.n, 'fr'));
    const w = meilleurs[0];
    sem.innerHTML = '<h2 class="etiquette">Dresseur de la semaine</h2>';
    if (w) {
      const pw = plusBelle(w.s.semaine);
      sem.append(image(pw[0], Boolean(pw[1]), ''));
      const div = document.createElement('div');
      const nom = Object.assign(document.createElement('button'), { type: 'button', className: 'qui', textContent: w.n, title: `Voir la carte de ${w.n}` });
      if (w.k) nom.style.setProperty('--k', w.k);
      nom.addEventListener('click', () => voirCarte(w.l));
      const p = document.createElement('p');
      p.innerHTML = `<b>${pluriel(w.s.semaine.length, 'capture', 'captures')}</b> ces 7 derniers jours, dont ${echapper(especes[pw[0] - 1].nom)}.`;
      div.append(nom, p);
      sem.append(div);
    } else {
      sem.insertAdjacentHTML('beforeend', '<span></span><p>Personne n’a attrapé de Pokémon ces 7 derniers jours : le prochain live décidera !</p>');
    }
    $('#classement').replaceChildren(...classement.map((d) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ligne' + (etat.dresseur === d ? ' toi' : '');
      b.dataset.rang = d.rang;
      b.innerHTML = `<span class="rang">${d.rang}</span><span class="nom-dresseur"><i></i><span></span><em class="petit-texte">${nf(d.s.premier)} fois 1er · ${pluriel(d.s.shiny, 'chromatique', 'chromatiques')}</em></span><span class="chiffre">${nf(d.s.especes)}</span><span class="chiffre doux">${nf(d.s.shiny)}</span><span class="chiffre doux">${nf(d.s.premier)}</span>`;
      b.querySelector('.nom-dresseur span').textContent = d.n;
      b.setAttribute('aria-label', `${d.rang === 1 ? '1er' : d.rang + 'e'} : ${d.n}, ${pluriel(d.s.especes, 'espèce', 'espèces')}`);
      if (d.k) b.style.setProperty('--k', d.k);
      b.addEventListener('click', () => voirCarte(d.l));
      li.append(b);
      return li;
    }));
  }

  // --- La fiche d'un Pokémon ----------------------------------------------------------------
  function ouvrirFiche(id, avecCri = true) {
    const p = especes[id - 1];
    if (!p) return;
    ficheId = id;
    const e = parEspece.get(id);
    const vusIci = attrapes().get(id);
    const g = genDe(id);
    $('#fiche-num').textContent = 'N° ' + numero(id);
    $('#fiche-nom').textContent = p.nom;
    $('#fiche-gen').textContent = `${g === 1 ? '1re' : g + 'e'} génération`;
    const lieu = BIOMES[LIEU_DU_TYPE[p.types[0]] || 'meadow'];
    const scene = $('#fiche-scene');
    ['--ciel', '--sol', '--plateau', '--bord'].forEach((v, i) => scene.style.setProperty(v, lieu[i + 1]));
    const marques = p.types.map((t) => {
      const [nom, c] = TYPES[t] || [t, '#777'];
      return `<span class="type" style="--c:${c}">${echapper(nom)}</span>`;
    });
    if (p.leg) marques.push('<span class="marque" style="--c:#c98f12">Légendaire</span>');
    if (p.rare) marques.push('<span class="marque" style="--c:#2f86dc" title="Starter, pseudo-légendaire ou vedette : il ne sort qu’en rencontre rare, deux fois moins souvent que les autres">Rare au Safari</span>');
    const j = jourActuel();
    if (j && j.id === id) marques.push('<span class="marque" style="--c:#b55a00" title="Il sort plus souvent aujourd’hui et rapporte 3 fois plus de points">Pokémon du jour</span>');
    $('#fiche-types').innerHTML = marques.join('');
    ouLeTrouver(p, e);
    $('#fiche-bascule').hidden = !(e && e.shiny);
    $('#fiche-cri').hidden = !sonPossible;
    $('#fiche-lien-texte').textContent = 'Lien';
    montrerImage(id, false, Boolean(e));
    const mien = etat.dresseur && etat.dresseur.c.some((c) => c[0] === id && !drapeau(c, PARTI));   // (21/12) seulement un Pokémon qu'il a
    const co = leCompagnon(etat.dresseur);
    const deja = Boolean(co && co.id === id);
    $('#fiche-compagnon').hidden = !etat.compagnons || !(mien || deja);
    $('#fiche-prendre').hidden = deja;
    $('#fiche-compagnon-aide').textContent = deja ? `Compagnon de ${etat.dresseur.n}, niveau ${co.niveau}.` : 'Copie la commande, à coller dans le chat pendant un live.';
    blocEchange();
    const liste = $('#fiche-captures');
    liste.replaceChildren();
    const rien = $('#fiche-rien');
    if (e) {
      $('#fiche-titre-captures').textContent = `Attrapé ${e.captures.length > 1 ? e.captures.length + ' fois' : 'une fois'}`;
      [...e.captures, ...e.recus].forEach((c, i) => {
        const li = document.createElement('li');
        if (etat.dresseur && c.l === etat.dresseur.l) li.className = 'toi';
        const qui = Object.assign(document.createElement('button'), { type: 'button', className: 'qui', textContent: c.n, title: `Voir la carte de ${c.n}` });
        if (c.k) qui.style.setProperty('--k', c.k);
        qui.addEventListener('click', () => { $('#fiche').close(); voirCarte(c.l); });
        li.append(qui);
        if (c.s) li.insertAdjacentHTML('beforeend', ETOILE);
        if (c.j) li.insertAdjacentHTML('beforeend', '<span class="pastille du-jour-p" title="Attrapé le jour où c’était le Pokémon du jour (points ×3)">du jour</span>');
        if (c.p) li.insertAdjacentHTML('beforeend', '<span class="pastille" title="Le tout premier du chat à l’avoir attrapé">1er</span>');
        if (i >= e.captures.length) li.insertAdjacentHTML('beforeend', '<span class="pastille troc-p" title="Reçu d’un autre dresseur">reçu</span>');
        if (c.x) li.insertAdjacentHTML('beforeend', '<span class="pastille troc-p" title="Donné dans un échange : il reste dans son Pokédex">échangé</span>');
        li.append(morceau('quand', dateFr(c.d)));
        liste.append(li);
      });
      rien.hidden = !etat.dresseur || Boolean(vusIci);
      rien.textContent = etat.dresseur && !vusIci ? `${etat.dresseur.n} ne l’a pas encore.` : '';
    } else {
      rien.hidden = true;            // (12/12 au soir) « Où le trouver » le dit déjà
      rien.textContent = '';
    }
    $('#fiche-titre-captures').hidden = !e;
    const d = $('#fiche');
    if (!d.open) d.showModal();
    majAdresse();
    if (avecCri && sonActif) crier(id);
    evolutions(id);
  }

  // (12/12 au soir) Où le croiser au Safari : les biomes de ses types (comme le jeu), et ce qu'il faut savoir
  function ouLeTrouver(p, e) {
    const lieux = [...new Set(p.types.map((t) => LIEU_DU_TYPE[t]).filter((k) => BIOMES[k]))];
    $('#ou-biomes').replaceChildren(...lieux.map((k) => {
      const li = document.createElement('li');
      li.className = 'ou-biome';
      ['--ciel', '--sol', '--plateau', '--bord'].forEach((v, i) => li.style.setProperty(v, BIOMES[k][i + 1]));
      const types = p.types.filter((t) => LIEU_DU_TYPE[t] === k).map((t) => TYPES[t][0]);
      li.append(morceau('ou-nom', BIOMES[k][0]), morceau('ou-types', 'Pokémon ' + listeFr(types)));
      return li;
    }));
    const ce = lieux.length > 1 ? 'ces biomes' : 'ce biome';
    const lignes = [];
    if (p.leg) lignes.push(['', `Légendaire : environ 1 rencontre sur 50 est légendaire dans ${ce}, et la cagnotte légendaire en fait venir un, de n’importe quel biome.`]);
    else if (p.rare) lignes.push(['', `Il ne sort qu’en rencontre rare, deux fois moins souvent que les autres Pokémon de ${ce} : plus dur à attraper, mais il rapporte plus de points.`]);
    else lignes.push(['', 'Il sort en rencontre commune ou peu commune : les plus faciles à attraper.']);
    const j = jourActuel();
    if (j && j.id === p.id) lignes.push(['l-jour', 'Pokémon du jour : il sort à peu près une rencontre sur 8 dans ses biomes, et rapporte 3 fois plus de points.']);
    const df = defiEnCours();
    if (df && !df.fait && df.compte < df.objectif && p.types.includes(df.type)) {
      lignes.push(['l-defi', `Il compte pour le défi de la semaine : ${nf(df.compte)} / ${nf(df.objectif)} Pokémon ${TYPES[df.type][0]}.`]);
    }
    if (!e) lignes.push(['l-manque', 'Personne ne l’a encore attrapé : sois le premier du chat !']);
    $('#ou-lignes').replaceChildren(...lignes.map(([c, t]) => Object.assign(document.createElement('li'), { className: c, textContent: t })));
  }

  // --- Les évolutions -------------------------------------------------------------------------
  // (12/12 au soir) Lues chez PokeAPI par le navigateur du visiteur, à l'ouverture de la fiche, puis gardées le temps
  // de la visite. Si PokeAPI ne répond pas, le bloc ne s'affiche pas.
  const idDe = (url) => { const m = /\/(\d+)\/?$/.exec(String(url || '')); return m ? Number(m[1]) : 0; };
  const familles = new Map();   // n° -> promesse des étapes de sa famille (null si PokeAPI ne répond pas)
  const nomsFr = new Map();     // « item/kings-rock » -> promesse du nom français
  async function lireApi(chemin) {
    const r = await fetch(/^https:/.test(chemin) ? chemin : POKEAPI + chemin);
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  function nomApi(sorte, nom) {
    const cle = sorte + '/' + nom;
    if (!nomsFr.has(cle)) {
      nomsFr.set(cle, lireApi(`${sorte}/${encodeURIComponent(nom)}/`)
        .then((x) => ((x.names || []).find((n) => n.language && n.language.name === 'fr') || {}).name || '')
        .catch(() => ''));
    }
    return nomsFr.get(cle);
  }
  const objetFr = async (o) => (o ? PIERRES[o.name] || (await nomApi('item', o.name)) : '');

  // Comment il évolue : l'échange s'il en faut un (la façon connue de tous, même si Légendes Arceus a son Fil de
  // Liaison), sinon la façon la plus récente (PokeAPI garde aussi celles des anciens jeux, souvent un lieu précis)
  async function condition(details) {
    if (!details.length) return '';
    const sansLieu = details.filter((x) => !x.location);
    const d = details.find((x) => x.trigger && x.trigger.name === 'trade')
      || (sansLieu.length ? sansLieu[sansLieu.length - 1] : details[details.length - 1]);
    const t = d.trigger ? d.trigger.name : '';
    const m = [];
    if (t === 'level-up' && d.min_level) m.push(`Niv. ${d.min_level}`);
    if (t === 'use-item') m.push((await objetFr(d.item)) || 'avec un objet');
    if (AUTRES_EVO[t]) m.push(AUTRES_EVO[t]);
    if (d.held_item) m.push('en tenant ' + ((await objetFr(d.held_item)) || 'un objet'));
    if (d.trade_species) { const s = especes[idDe(d.trade_species.url) - 1]; m.push('contre ' + (s ? s.nom : 'un autre Pokémon')); }
    if (d.min_happiness) m.push('Amitié');
    if (d.min_affection) m.push('Affection');
    if (d.min_beauty) m.push('Beauté');
    if (d.known_move) { const n = await nomApi('move', d.known_move.name); m.push(n ? 'avec ' + n : 'avec une capacité précise'); }
    if (d.known_move_type && TYPES[d.known_move_type.name]) m.push('avec une capacité ' + TYPES[d.known_move_type.name][0]);
    if (d.party_species) { const s = especes[idDe(d.party_species.url) - 1]; m.push(s ? `avec ${s.nom} dans l’équipe` : 'avec un Pokémon précis dans l’équipe'); }
    if (d.party_type && TYPES[d.party_type.name]) m.push(`avec un Pokémon ${TYPES[d.party_type.name][0]} dans l’équipe`);
    if (d.relative_physical_stats === 1) m.push('Attaque > Défense');
    if (d.relative_physical_stats === 0) m.push('Attaque = Défense');
    if (d.relative_physical_stats === -1) m.push('Attaque < Défense');
    if (d.time_of_day === 'day') m.push('de jour');
    if (d.time_of_day === 'night') m.push('de nuit');
    if (d.time_of_day === 'dusk') m.push('au crépuscule');
    if (d.gender === 1) m.push('femelle');
    if (d.gender === 2) m.push('mâle');
    if (d.needs_overworld_rain) m.push('sous la pluie');
    if (d.turn_upside_down) m.push('console retournée');
    if (d.location && !m.length) m.push('à un endroit précis');
    const texte = t === 'trade' ? ['Échange'].concat(m).join(' ') : m.join(', ');
    return texte ? texte.charAt(0).toUpperCase() + texte.slice(1) : 'Condition spéciale';
  }

  const pretes = new Map();     // n° -> étapes de sa famille, une fois lues
  function familleDe(id) {
    if (!familles.has(id)) {
      familles.set(id, (async () => {
        const sp = await lireApi(`pokemon-species/${id}/`);
        const ch = await lireApi(sp.evolution_chain.url);
        const etapes = [];
        (function visiter(n, prof) {
          const nid = idDe(n.species && n.species.url);
          if (nid >= 1 && nid <= TOTAL && especes[nid - 1]) (etapes[prof] = etapes[prof] || []).push({ id: nid, details: n.evolution_details || [] });
          for (const s of n.evolves_to || []) visiter(s, prof + 1);
        })(ch.chain, 0);
        const tous = etapes.flat();
        const conds = await Promise.all(tous.map((x) => condition(x.details)));
        tous.forEach((x, i) => { x.cond = conds[i]; });
        for (const x of tous) pretes.set(x.id, etapes);   // toute la famille est prête d'un coup
        pretes.set(id, etapes);
        return etapes;
      })().catch(() => { familles.delete(id); return null; }));
    }
    return familles.get(id);
  }

  async function evolutions(id) {
    const bloc = $('#fiche-evo');
    const zone = $('#evos');
    let etapes = pretes.get(id);
    if (!etapes) {
      zone.replaceChildren(morceau('evo-attente', 'Chargement des évolutions…'));
      bloc.hidden = false;
      etapes = await familleDe(id);
      if (ficheId !== id || !$('#fiche').open) return;
    }
    if (!etapes || !etapes.length) { bloc.hidden = true; return; }
    bloc.hidden = false;
    if (etapes.length < 2) { zone.replaceChildren(morceau('evo-seul', 'Ce Pokémon n’évolue pas.')); return; }
    const vus = attrapes();
    const qui = etat.dresseur ? ' par ' + etat.dresseur.n : ' par le chat';
    const frag = document.createDocumentFragment();
    etapes.forEach((liste, i) => {
      if (i) frag.append(Object.assign(document.createElement('span'), { className: 'evo-fleche', innerHTML: FLECHE }));
      const col = document.createElement('div');
      col.className = 'evo-etape' + (liste.length > 2 ? ' large' : '');
      for (const x of liste) {
        const p = especes[x.id - 1];
        const pris = vus.get(x.id);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'evo' + (pris ? ' attrape' : ' manque') + (x.id === id ? ' ici' : '');
        b.dataset.id = x.id;
        const img = image(x.id, false, '', true);
        img.classList.add('sprite');
        b.append(img, morceau('evo-nom', p.nom));
        if (i && x.cond) b.append(morceau('evo-cond', x.cond));
        if (pris) b.insertAdjacentHTML('beforeend', `<span class="pris">${BALL}</span>`);
        b.setAttribute('aria-label', `${p.nom}${i && x.cond ? ' (' + x.cond + ')' : ''}, ${pris ? 'attrapé' : 'pas encore attrapé'}${qui}`);
        if (x.id === id) b.setAttribute('aria-current', 'true');
        col.append(b);
      }
      frag.append(col);
    });
    zone.replaceChildren(frag);
  }

  function montrerImage(id, shiny, connu) {
    const neuf = image(id, shiny, especes[id - 1].nom);
    neuf.loading = 'eager';
    neuf.id = 'fiche-image';
    neuf.classList.toggle('silhouette', !connu);
    $('#fiche-image').replaceWith(neuf);
    document.querySelectorAll('#fiche-bascule button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.shiny === (shiny ? '1' : '0'))));
  }

  // --- Dresseur, onglets, adresse -----------------------------------------------------------
  function trouver(texte) {
    const t = sansAccents(texte).replace(/^@/, '');
    if (!t) return null;
    return parLogin.get(t) || dresseurs.find((d) => sansAccents(d.n) === t) || null;
  }

  function reglerFiltre(f) {
    etat.filtre = f;
    document.querySelectorAll('.filtres button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.filtre === f)));
  }

  function aide(html) { $('#aide-pseudo').innerHTML = html; }

  function choisirDresseur(login, defiler = true) {
    const d = login ? trouver(login) : null;
    if (Boolean(d) !== Boolean(etat.dresseur)) reglerFiltre(d ? 'attrapes' : 'tous');   // ses captures d'abord
    etat.dresseur = d;
    $('#filtre-autres').hidden = !d;
    if (!d && etat.filtre === 'autres') reglerFiltre('tous');
    $('#pseudo').value = d ? d.n : '';
    aide(AIDE);
    document.title = d ? `Carte de ${d.n} · Pokédex du chat` : 'Pokédex du chat · Ryuziix Safari';
    carte();
    afficher();
    if (etat.vue === 'classement') afficherClassement();
    majAdresse();
    if (d && defiler) $('#carte').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function voirCarte(login) {
    montrerVue('pokedex');
    choisirDresseur(login);
  }

  function montrerVue(v) {
    etat.vue = v === 'classement' ? 'classement' : 'pokedex';
    document.querySelectorAll('.onglets button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.vue === etat.vue)));
    $('#vue-pokedex').hidden = etat.vue !== 'pokedex';
    $('#vue-classement').hidden = etat.vue !== 'classement';
    if (etat.vue === 'classement') afficherClassement();
    majAdresse();
  }

  function majAdresse() {
    const url = new URL(location.href);
    if (etat.dresseur) url.searchParams.set('d', etat.dresseur.l); else url.searchParams.delete('d');
    if ($('#fiche').open && ficheId) url.searchParams.set('p', ficheId); else url.searchParams.delete('p');
    url.hash = etat.vue === 'classement' ? 'classement' : '';
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  async function copier(texte, zone) {
    const avant = zone.textContent;
    try {
      await navigator.clipboard.writeText(texte);
      zone.textContent = 'Lien copié !';
    } catch (e) {
      zone.textContent = 'Copie impossible';
    }
    setTimeout(() => { zone.textContent = avant; }, 2000);
  }

  // --- Données ------------------------------------------------------------------------------
  async function charger(premiere) {
    try {
      const r = await fetch('pokedex.json?v=' + Math.floor(Date.now() / 60000), { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      if (!premiere && d.maj === etat.maj) { nouvelles(); return; }
      dresseurs = (Array.isArray(d.dresseurs) ? d.dresseurs : []).filter((x) => x && x.l && Array.isArray(x.c));
      etat.maj = d.maj || null;
      etat.compagnons = d.compagnons === true;
      etat.echanges = d.echanges === true;
      etat.jour = d.jour && Number(d.jour.id) ? { id: Number(d.jour.id), date: String(d.jour.date || '') } : null;
      etat.pot = Array.isArray(d.pot) && Number(d.pot[1]) > 0 ? [Math.max(0, Number(d.pot[0]) || 0), Number(d.pot[1])] : null;
      etat.biomes = d.biomes && Array.isArray(d.biomes.vus) ? { vus: d.biomes.vus.map(String), dernier: String(d.biomes.dernier || '') } : null;
      etat.dernieres = Array.isArray(d.dernieres) ? d.dernieres.filter((x) => Array.isArray(x) && x.length >= 4 && Array.isArray(x[3])) : [];
      const df = d.defi;   // (12/12 au soir) le défi du chat de la semaine
      etat.defi = df && TYPES[df.type] && Number(df.objectif) > 0 && /^\d{4}-\d{2}-\d{2}$/.test(String(df.semaine || ''))
        ? { semaine: df.semaine, type: df.type, objectif: Number(df.objectif), compte: Math.max(0, Number(df.compte) || 0), fait: Boolean(df.fait), bonus: Math.max(0, Number(df.bonus) || 0), par: aidesDefi(df.par), faitLe: unJour(df.faitLe) }
        : null;
      // (12/12 au soir) les défis passés, le plus récent d'abord
      etat.defisPasses = (Array.isArray(d.defisPasses) ? d.defisPasses : [])
        .filter((x) => x && TYPES[x.type] && Number(x.objectif) > 0 && unJour(x.semaine))
        .slice(0, 26)
        .map((x) => ({ semaine: x.semaine, type: x.type, objectif: Number(x.objectif), compte: Math.max(0, Number(x.compte) || 0), fait: Boolean(x.fait), faitLe: unJour(x.faitLe), par: aidesDefi(x.par) }));
      indexer();
      noterVisite();
      if (etat.dresseur) etat.dresseur = parLogin.get(etat.dresseur.l.toLowerCase()) || null;
    } catch (err) {
      if (premiere) $('#details').textContent = 'Les captures n’ont pas pu être chargées. Réessaie dans un instant.';
      else return;
    }
    nouvelles();
    if (premiere) {
      const q = new URL(location.href).searchParams;
      let login = q.get('d');
      if (!login) { const h = location.hash.match(/^#d=(.+)$/); if (h) { try { login = decodeURIComponent(h[1]); } catch (e) { login = h[1]; } } }
      if (location.hash === '#classement') montrerVue('classement');
      if (login) {
        const d = trouver(login);
        if (d) choisirDresseur(d.l, false);
        else { afficher(); aide(`Pas encore de capture pour « ${echapper(login)} ». Écris <code>!capture</code> pendant un live !`); }
      } else {
        afficher();
      }
      const p = Number(q.get('p'));
      if (p >= 1 && p <= TOTAL) ouvrirFiche(p, false);
      return;
    }
    carte();
    afficher();
    if (etat.vue === 'classement') afficherClassement();
    if ($('#fiche').open && ficheId) ouvrirFiche(ficheId, false);
  }

  async function demarrer() {
    $('#gens').innerHTML = '<button type="button" data-gen="0" aria-pressed="true">Toutes</button>' +
      GENS.map((_, i) => `<button type="button" data-gen="${i + 1}" aria-pressed="false" aria-label="Génération ${i + 1}">${i + 1}G</button>`).join('');
    $('#type').append(...Object.entries(TYPES).sort((a, b) => a[1][0].localeCompare(b[1][0], 'fr'))
      .map(([cle, [nom]]) => Object.assign(document.createElement('option'), { value: cle, textContent: nom })));
    if (sonPossible) { $('#son').hidden = false; reglerSon(sonActif); }
    try {
      const r = await fetch('especes.json?v=2026-12-12', { cache: 'no-cache' });
      especes = (await r.json()).map(([id, nom, types, leg, rare]) => ({ id, nom, types, leg: Boolean(leg), rare: Boolean(rare), cle: sansAccents(nom) }));
    } catch (err) {
      $('#details').textContent = 'Le Pokédex n’a pas pu être chargé. Réessaie dans un instant.';
      return;
    }
    await charger(true);
    setInterval(() => charger(false), 120000);           // pendant un live, les captures arrivent
    setInterval(() => nouvelles(), 60000);
  }

  // --- Commandes ----------------------------------------------------------------------------
  $('#grille').addEventListener('click', (ev) => { const b = ev.target.closest('.case'); if (b) ouvrirFiche(Number(b.dataset.id)); });
  $('#fil').addEventListener('click', (ev) => { const b = ev.target.closest('.fil-case'); if (b) ouvrirFiche(Number(b.dataset.id)); });
  $('#du-jour').addEventListener('click', () => { const j = jourActuel(); if (j) ouvrirFiche(j.id); });
  $('#fermer').addEventListener('click', () => $('#fiche').close());
  $('#fiche').addEventListener('click', (ev) => { if (ev.target === $('#fiche')) $('#fiche').close(); });
  $('#fiche').addEventListener('close', () => { if (audio) audio.pause(); majAdresse(); });
  $('#fiche-bascule').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (b && ficheId) montrerImage(ficheId, b.dataset.shiny === '1', true);
  });
  $('#fiche-cri').addEventListener('click', () => { if (ficheId) crier(ficheId); });
  $('#fiche-lien').addEventListener('click', () => {
    const url = new URL(location.href);
    url.hash = '';
    url.searchParams.set('p', ficheId);
    copier(url.href, $('#fiche-lien-texte'));
  });
  $('#troc-avec').addEventListener('change', choisirTroc);
  $('#troc-donne').addEventListener('change', () => choisirTroc());
  $('#troc-copier').addEventListener('click', async () => {   // (21/12 au soir)
    const t = trocs[Number($('#troc-avec').value) || 0];
    if (!t) return;
    const commande = `!echange @${t.avec.l} ${$('#troc-donne').value} contre ${nomTroc(t.veut)}`;
    let copie = 'Écris';
    try { await navigator.clipboard.writeText(commande); copie = '<b>Copié !</b> Colle'; } catch (e) { /* pas de presse-papiers */ }
    $('#troc-aide').innerHTML = `${copie} <code>${echapper(commande)}</code> dans le chat pendant un live. ${echapper(t.avec.n)} aura 2 minutes pour écrire <code>!accepte</code>.`;
  });
  $('#fiche-prendre').addEventListener('click', async () => {   // (21/12)
    const commande = `!compagnon ${especes[ficheId - 1].nom}`;
    const aide = $('#fiche-compagnon-aide');
    try {
      await navigator.clipboard.writeText(commande);
      aide.innerHTML = `<b>Copié !</b> Colle <code>${echapper(commande)}</code> dans le chat pendant un live.`;
    } catch (e) {
      aide.innerHTML = `Écris <code>${echapper(commande)}</code> dans le chat pendant un live.`;
    }
  });
  $('#carte').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-action]');
    if (!b || !etat.dresseur) return;
    if (b.dataset.action === 'image') partagerCarte();
    if (b.dataset.action === 'chat') choisirDresseur(null);
    if (b.dataset.action === 'copier') copier(`${location.origin}${location.pathname}?d=${encodeURIComponent(etat.dresseur.l)}`, b.querySelector('span'));
  });
  $('#form-dresseur').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const texte = $('#pseudo').value;
    if (!texte.trim()) { choisirDresseur(null); return; }
    const d = trouver(texte);
    if (d) choisirDresseur(d.l);
    else aide(`Pas encore de capture pour « ${echapper(texte.trim())} ». Écris <code>!capture</code> pendant un live !`);
  });
  $('#pseudo').addEventListener('change', () => {
    const d = trouver($('#pseudo').value);
    if (d && d !== etat.dresseur) choisirDresseur(d.l);
  });
  $('#recherche').addEventListener('input', (ev) => { etat.texte = ev.target.value; afficher(); });
  $('#type').addEventListener('change', (ev) => { etat.type = ev.target.value; afficher(); });
  $('#special').addEventListener('change', (ev) => { etat.special = ev.target.value; afficher(); });
  $('#tri').addEventListener('change', (ev) => { etat.tri = ev.target.value; afficher(); });
  document.querySelector('.filtres').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    reglerFiltre(b.dataset.filtre);
    afficher();
  });
  $('#gens').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    etat.gen = Number(b.dataset.gen);
    document.querySelectorAll('#gens button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    afficher();
  });
  document.querySelector('.onglets').addEventListener('click', (ev) => {
    const b = ev.target.closest('button[data-vue]');
    if (b) montrerVue(b.dataset.vue);
  });
  $('#son').addEventListener('click', () => reglerSon(!sonActif));

  // (12/12 au soir) Évolutions, défi de la semaine, nouveautés depuis ta visite, carte en image
  $('#evos').addEventListener('click', (ev) => {
    const b = ev.target.closest('.evo');
    if (!b || Number(b.dataset.id) === ficheId) return;
    ouvrirFiche(Number(b.dataset.id));
    $('#fiche .fiche').scrollTo({ top: 0, behavior: 'smooth' });
  });
  const allerAuxPokemon = () => {
    montrerVue('pokedex');
    afficher();
    document.querySelector('.outils').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#liste-defis').addEventListener('click', (ev) => {   // (12/12 au soir) un nom ouvre la carte du dresseur
    const b = ev.target.closest('.qui[data-login]');
    if (b) voirCarte(b.dataset.login);
  });
  $('#defi').addEventListener('click', () => {
    const df = defiEnCours();
    if (!df) return;
    etat.type = df.type;
    $('#type').value = df.type;
    allerAuxPokemon();
  });
  $('#visite-sprites').addEventListener('click', (ev) => { const b = ev.target.closest('.visite-case'); if (b) ouvrirFiche(Number(b.dataset.id)); });
  $('#visite-voir').addEventListener('click', () => { reglerFiltre('nouveaux'); allerAuxPokemon(); });
  $('#visite-fermer').addEventListener('click', () => { ecrireStock(false, 'pokedex-visite-masque', 1); $('#visite').hidden = true; });
  $('#partage-fermer').addEventListener('click', () => $('#partage').close());
  $('#partage').addEventListener('click', (ev) => { if (ev.target === $('#partage')) $('#partage').close(); });
  $('#partage-partager').addEventListener('click', async () => {
    const d = etat.dresseur;
    if (!partageFichier || !d) return;
    try {
      await navigator.share({ files: [partageFichier], title: `Carte de dresseur de ${d.n}`, text: `Carte de dresseur de ${d.n} · Pokédex du chat de Ryuziix` });
    } catch (e) { /* partage annulé */ }
  });
  $('#partage-copier').addEventListener('click', async (ev) => {
    const zone = ev.currentTarget.querySelector('span');
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': partageFichier })]);
      zone.textContent = 'Image copiée !';
    } catch (e) {
      zone.textContent = 'Copie impossible';
    }
    setTimeout(() => { zone.textContent = 'Copier l’image'; }, 2000);
  });

  demarrer();
})();
