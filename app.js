/* Pokédex du Ryuziix Safari (30/11/2026 ; « façon jeu » le 12/12/2026).
 * especes.json : les 1025 Pokémon [n°, nom, types, légendaire, rare] ; pokedex.json : les captures de chaque
 * dresseur (et sa couleur du chat), la cagnotte, les biomes et les dernières rencontres, écrit par le PC du Safari
 * (outils/publier_pokedex.py) pendant les lives.
 * Adresses : ?d=<pseudo> la carte d'un dresseur, ?p=<n°> la fiche d'un Pokémon, #classement le classement.
 * Images et cris : PokeAPI (rien n'est copié ici). */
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

  const $ = (s) => document.querySelector(s);
  const etat = {
    vue: 'pokedex', filtre: 'tous', gen: 0, type: '', special: '', tri: 'num', texte: '', dresseur: null,
    maj: null, jour: null, pot: null, biomes: null, dernieres: []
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
  const nf = (n) => Number(n || 0).toLocaleString('fr-FR');
  const pluriel = (n, un, plusieurs) => `${nf(n)} ${n > 1 ? plusieurs : un}`;
  const listeFr = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l.join(''));
  const echapper = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const morceau = (classe, texte) => Object.assign(document.createElement('span'), { className: classe, textContent: texte });
  const lireReglage = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
  const ecrireReglage = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* navigation privée */ } };
  const drapeau = (c, bit) => (Number(c[3]) & bit) !== 0;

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
      captures: d.c.length,
      shiny: d.c.filter((c) => c[1]).length,
      leg: d.c.some((c) => especes[c[0] - 1] && especes[c[0] - 1].leg),
      duJour: d.c.some((c) => drapeau(c, DU_JOUR)),
      gens: GENS.map(([a, b]) => [...ids].filter((id) => id >= a && id <= b).length),
      depuis: quand[0] || '',
      premier,
      semaine: d.c.filter((c) => c[2] && String(c[2]) >= debut),
      prise: plusBelle(d.c)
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
        if (!e) parEspece.set(id, (e = { captures: [], shiny: 0, derniere: '' }));
        e.captures.push({ l: d.l, n: d.n, k: d.k, s: c[1] ? 1 : 0, d: String(c[2] || ''), j: drapeau(c, DU_JOUR), p: drapeau(c, PREMIER) });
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
    for (const [id, s, q] of etat.dresseur.c) {
      const x = m.get(id) || { fois: 0, shiny: 0, derniere: '' };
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
  }

  // --- La grille ----------------------------------------------------------------------------
  function caseDe(p, x, j) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'case ' + (x ? 'attrape' : 'manque') + (j && j.id === p.id ? ' jour' : '');
    b.dataset.id = p.id;
    b.setAttribute('aria-label', `${p.nom}, ${x ? (x.fois > 1 ? `attrapé ${x.fois} fois` : 'attrapé') : 'pas encore attrapé'}${x && x.shiny ? ', chromatique' : ''}`);
    const img = image(p.id, false, '', !x);
    img.classList.add('sprite');
    b.append(morceau('num', numero(p.id)), img, morceau('nom', p.nom));
    if (x) b.insertAdjacentHTML('beforeend', `<span class="pris">${x.fois > 1 ? '×' + x.fois : ''}${BALL}</span>`);
    if (x && x.shiny) b.insertAdjacentHTML('beforeend', ETOILE);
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
    c.style.setProperty('--k', d.k || '#c8331d');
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
          <button type="button" class="bouton petit" data-action="copier"><span>Copier le lien</span></button>
          <button type="button" class="bouton petit clair" data-action="chat"><span>Tout le chat</span></button>
        </div>
      </div>
      <div class="carte-stats">
        <div class="stat"><b>${nf(s.especes)}</b><span>espèce${s.especes > 1 ? 's' : ''} sur 1 025</span><div class="barre"><i style="width:${(100 * s.especes / TOTAL).toFixed(2)}%"></i></div></div>
        <div class="stat"><b>${nf(s.shiny)}</b><span>chromatique${s.shiny > 1 ? 's' : ''}</span></div>
        <div class="stat" title="Espèces que ce dresseur a été le tout premier du chat à attraper"><b>${nf(s.premier)}</b><span>fois le 1er du chat</span></div>
        <div class="stat prise" id="carte-prise"></div>
      </div>
      <h4 class="titre-bloc">Par génération</h4>
      <div class="carte-gens">${GENS.map(([a, b], i) => `<div class="gen"><b>${i + 1}G</b><div class="barre"><i style="width:${(100 * s.gens[i] / (b - a + 1)).toFixed(1)}%"></i></div><span>${s.gens[i]} / ${b - a + 1}</span></div>`).join('')}</div>
      <h4 class="titre-bloc">Badges (${gagnes} / ${BADGES.length})</h4>
      <ul class="badges">${BADGES.map((g) => {
        const ok = g.ok(s);
        return `<li class="badge${ok ? '' : ' non'}" title="${echapper(g.quoi)}${ok ? '' : ' (pas encore)'}"><span class="medaille" style="--c:${g.c}">${g.svg || g.txt}</span><span class="badge-nom">${g.nom}</span></li>`;
      }).join('')}</ul>`;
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

  // --- Le classement ------------------------------------------------------------------------
  function afficherClassement() {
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
    if (p.rare) marques.push('<span class="marque" style="--c:#2f86dc" title="Starter, pseudo-légendaire ou vedette : plus rare à croiser">Rare au Safari</span>');
    const j = jourActuel();
    if (j && j.id === id) marques.push('<span class="marque" style="--c:#b55a00" title="Il sort plus souvent aujourd’hui et rapporte 3 fois plus de points">Pokémon du jour</span>');
    $('#fiche-types').innerHTML = marques.join('');
    $('#fiche-bascule').hidden = !(e && e.shiny);
    $('#fiche-cri').hidden = !sonPossible;
    $('#fiche-lien-texte').textContent = 'Lien';
    montrerImage(id, false, Boolean(e));
    const liste = $('#fiche-captures');
    liste.replaceChildren();
    const rien = $('#fiche-rien');
    if (e) {
      $('#fiche-titre-captures').textContent = `Attrapé ${e.captures.length > 1 ? e.captures.length + ' fois' : 'une fois'}`;
      e.captures.forEach((c) => {
        const li = document.createElement('li');
        if (etat.dresseur && c.l === etat.dresseur.l) li.className = 'toi';
        const qui = Object.assign(document.createElement('button'), { type: 'button', className: 'qui', textContent: c.n, title: `Voir la carte de ${c.n}` });
        if (c.k) qui.style.setProperty('--k', c.k);
        qui.addEventListener('click', () => { $('#fiche').close(); voirCarte(c.l); });
        li.append(qui);
        if (c.s) li.insertAdjacentHTML('beforeend', ETOILE);
        if (c.j) li.insertAdjacentHTML('beforeend', '<span class="pastille du-jour-p" title="Attrapé le jour où c’était le Pokémon du jour (points ×3)">du jour</span>');
        if (c.p) li.insertAdjacentHTML('beforeend', '<span class="pastille" title="Le tout premier du chat à l’avoir attrapé">1er</span>');
        li.append(morceau('quand', dateFr(c.d)));
        liste.append(li);
      });
      rien.hidden = !etat.dresseur || Boolean(vusIci);
      rien.textContent = etat.dresseur && !vusIci ? `${etat.dresseur.n} ne l’a pas encore.` : '';
    } else {
      rien.hidden = false;
      rien.textContent = 'Personne ne l’a encore attrapé. Il apparaîtra peut-être pendant un live !';
    }
    $('#fiche-titre-captures').hidden = !e;
    const d = $('#fiche');
    if (!d.open) d.showModal();
    majAdresse();
    if (avecCri && sonActif) crier(id);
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
      etat.jour = d.jour && Number(d.jour.id) ? { id: Number(d.jour.id), date: String(d.jour.date || '') } : null;
      etat.pot = Array.isArray(d.pot) && Number(d.pot[1]) > 0 ? [Math.max(0, Number(d.pot[0]) || 0), Number(d.pot[1])] : null;
      etat.biomes = d.biomes && Array.isArray(d.biomes.vus) ? { vus: d.biomes.vus.map(String), dernier: String(d.biomes.dernier || '') } : null;
      etat.dernieres = Array.isArray(d.dernieres) ? d.dernieres.filter((x) => Array.isArray(x) && x.length >= 4 && Array.isArray(x[3])) : [];
      indexer();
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
  $('#carte').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-action]');
    if (!b || !etat.dresseur) return;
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

  demarrer();
})();
