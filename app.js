/* Pokédex du Ryuziix Safari (30/11/2026).
 * especes.json : les 1025 Pokémon [n°, nom, types, légendaire] ; pokedex.json : les captures de chaque
 * dresseur, écrit par le PC du Safari (outils/publier_pokedex.py) pendant les lives.
 * ?d=<pseudo> ouvre le Pokédex d'un dresseur. Images : PokeAPI (rien n'est copié ici). */
(() => {
  'use strict';

  const TOTAL = 1025;
  const ART = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
  const GENS = [[1, 151], [152, 251], [252, 386], [387, 493], [494, 649], [650, 721], [722, 809], [810, 905], [906, 1025]];
  const TYPES = {
    normal: ['Normal', '#9fa19f', '#16130c'], fire: ['Feu', '#e62829'], water: ['Eau', '#2980ef'],
    electric: ['Électrik', '#fac000', '#1c1500'], grass: ['Plante', '#3fa129'], ice: ['Glace', '#3dcef3', '#06222b'],
    fighting: ['Combat', '#ff8000', '#1f0f00'], poison: ['Poison', '#9141cb'], ground: ['Sol', '#915121'],
    flying: ['Vol', '#81b9ef', '#0c1a2a'], psychic: ['Psy', '#ef4179'], bug: ['Insecte', '#91a119'],
    rock: ['Roche', '#afa981', '#17150b'], ghost: ['Spectre', '#704170'], dragon: ['Dragon', '#5060e1'],
    dark: ['Ténèbres', '#624d4e'], steel: ['Acier', '#60a1b8'], fairy: ['Fée', '#ef70ef', '#2a0c2a']
  };
  const BALL = '<svg class="vide-ball" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#a3c0b2" stroke-width="6"/><path d="M8 50h28M64 50h28" stroke="#a3c0b2" stroke-width="6"/><circle cx="50" cy="50" r="13" fill="none" stroke="#a3c0b2" stroke-width="6"/></svg>';

  const $ = (s) => document.querySelector(s);
  const etat = { filtre: 'tous', gen: 0, texte: '', dresseur: null, maj: null, jour: null };
  let especes = [];            // [{ id, nom, types, leg, cle }]
  let dresseurs = [];          // [{ l, n, c: [[n°, chromatique, date, du jour?]] }]
  let parEspece = new Map();   // n° -> { captures: [{ l, n, s, d, j }], shiny }
  let parLogin = new Map();
  let ficheId = 0;

  const sansAccents = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const numero = (id) => '#' + String(id).padStart(4, '0').replace(/^0(?=\d{3})/, '');
  const genDe = (id) => GENS.findIndex(([a, b]) => id >= a && id <= b) + 1;
  const art = (id, shiny) => `${ART}other/official-artwork/${shiny ? 'shiny/' : ''}${id}.png`;
  const pluriel = (n, un, plusieurs) => `${n.toLocaleString('fr-FR')} ${n > 1 ? plusieurs : un}`;
  const dateFr = (d) => {
    if (!d) return '';
    const x = new Date(d + 'T12:00:00');
    return isNaN(x) ? '' : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  // Le Pokémon du jour change à minuit, heure de Paris (celle du PC du live).
  const aujourdhui = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  };
  const jourActuel = () => (etat.jour && etat.jour.date === aujourdhui() && especes[etat.jour.id - 1] ? etat.jour : null);

  function image(id, shiny, alt) {
    const img = document.createElement('img');
    img.alt = alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = art(id, shiny);
    img.onerror = () => {   // pas d'artwork : le petit sprite, puis rien
      img.onerror = () => { img.onerror = null; img.removeAttribute('src'); img.style.visibility = 'hidden'; };
      img.style.imageRendering = 'pixelated';
      img.src = `${ART}${shiny ? 'shiny/' : ''}${id}.png`;
    };
    return img;
  }

  function indexer() {
    parEspece = new Map();
    parLogin = new Map();
    for (const d of dresseurs) {
      parLogin.set(d.l.toLowerCase(), d);
      for (const [id, s, date, j] of d.c) {
        let e = parEspece.get(id);
        if (!e) parEspece.set(id, (e = { captures: [], shiny: 0 }));
        e.captures.push({ l: d.l, n: d.n, s, d: date, j: j ? 1 : 0 });
        if (s) e.shiny += 1;
      }
    }
    for (const e of parEspece.values()) e.captures.sort((a, b) => (a.d || '9').localeCompare(b.d || '9'));
    const liste = $('#liste-dresseurs');
    liste.replaceChildren(...[...dresseurs].sort((a, b) => a.n.localeCompare(b.n, 'fr'))
      .map((d) => Object.assign(document.createElement('option'), { value: d.n })));
  }

  // Ce qu'on montre : le chat entier, ou un dresseur
  function attrapes() {
    if (!etat.dresseur) return new Map([...parEspece].map(([id, e]) => [id, { fois: e.captures.length, shiny: e.shiny }]));
    const m = new Map();
    for (const [id, s] of etat.dresseur.c) {
      const x = m.get(id) || { fois: 0, shiny: 0 };
      x.fois += 1;
      if (s) x.shiny += 1;
      m.set(id, x);
    }
    return m;
  }

  function bilan(vus) {
    let captures = 0, shiny = 0;
    for (const x of vus.values()) { captures += x.fois; shiny += x.shiny; }
    $('#nb-especes').textContent = vus.size.toLocaleString('fr-FR');
    $('#jauge').style.width = (100 * vus.size / TOTAL).toFixed(2) + '%';
    const morceaux = [`<b>${pluriel(captures, 'capture', 'captures')}</b>`, pluriel(shiny, 'chromatique', 'chromatiques')];
    if (!etat.dresseur) morceaux.push(pluriel(dresseurs.length, 'dresseur', 'dresseurs'));
    if (etat.maj) morceaux.push(depuis(etat.maj));
    $('#details').innerHTML = morceaux.join(' · ');
    // Pendant un jour de live : le Pokémon du jour (il sort plus souvent et rapporte 3 fois plus de points)
    const j = jourActuel();
    const b = $('#du-jour');
    b.hidden = !j;
    if (j && b.dataset.id !== String(j.id)) {
      b.dataset.id = j.id;
      const etiquette = Object.assign(document.createElement('span'), { className: 'etiquette', textContent: 'Pokémon du jour' });
      const nom = Object.assign(document.createElement('b'), { textContent: especes[j.id - 1].nom });
      const plus = Object.assign(document.createElement('span'), { className: 'plus', textContent: 'points ×3 pendant le live' });
      b.replaceChildren(image(j.id, false, ''), etiquette, nom, plus);
      b.setAttribute('aria-label', `Pokémon du jour : ${especes[j.id - 1].nom}, points ×3 pendant le live`);
    }
  }

  function depuis(t) {
    const min = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (min < 1) return 'mis à jour à l’instant';
    if (min < 60) return `mis à jour il y a ${min} min`;
    const h = Math.round(min / 60);
    if (h < 48) return `mis à jour il y a ${h} h`;
    return `mis à jour le ${new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`;
  }

  function afficher() {
    const vus = attrapes();
    bilan(vus);
    const texte = sansAccents(etat.texte.replace(/^#/, ''));
    const nombre = /^\d+$/.test(texte) ? Number(texte) : 0;
    const j = jourActuel();
    const frag = document.createDocumentFragment();
    let n = 0;
    for (const p of especes) {
      const x = vus.get(p.id);
      if (etat.filtre === 'attrapes' && !x) continue;
      if (etat.filtre === 'manquants' && x) continue;
      if (etat.gen && genDe(p.id) !== etat.gen) continue;
      if (texte && !(nombre ? p.id === nombre : p.cle.includes(texte))) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'carte ' + (x ? 'attrape' : 'manque') + (j && j.id === p.id ? ' jour' : '');
      b.dataset.id = p.id;
      b.setAttribute('aria-label', `${p.nom}, ${x ? 'attrapé' : 'pas encore attrapé'}`);
      const num = document.createElement('span');
      num.className = 'num';
      num.textContent = numero(p.id);
      b.append(num);
      if (x) b.append(image(p.id, false, p.nom));
      else b.insertAdjacentHTML('beforeend', BALL);
      const nom = document.createElement('span');
      nom.className = 'nom';
      nom.textContent = p.nom;
      b.append(nom);
      if (x && x.shiny) b.insertAdjacentHTML('beforeend', '<span class="etoile" title="Chromatique attrapé">✦</span>');
      if (x && x.fois > 1) b.insertAdjacentHTML('beforeend', `<span class="fois" title="Attrapé ${x.fois} fois">×${x.fois}</span>`);
      frag.append(b);
      n += 1;
    }
    $('#grille').replaceChildren(frag);
    $('#vide').hidden = n > 0;
  }

  // --- Fiche d'un Pokémon -----------------------------------------------------------------
  function ouvrirFiche(id) {
    const p = especes[id - 1];
    if (!p) return;
    ficheId = id;
    const e = parEspece.get(id);
    const vusIci = attrapes().get(id);
    const g = genDe(id);
    $('#fiche-num').textContent = `${numero(id)} · ${g === 1 ? '1re' : g + 'e'} génération`;
    $('#fiche-nom').textContent = p.nom;
    const types = p.types.map((t) => {
      const [nom, c, txt] = TYPES[t] || [t, '#555'];
      return `<span class="type" style="--c:${c};--t:${txt || '#fff'}">${nom}</span>`;
    });
    if (p.leg) types.push('<span class="marque-leg">Légendaire</span>');
    const j = jourActuel();
    if (j && j.id === id) types.push('<span class="marque-jour" title="Il sort plus souvent aujourd’hui et rapporte 3 fois plus de points">Pokémon du jour</span>');
    $('#fiche-types').innerHTML = types.join('');
    const aDesShiny = Boolean(e && e.shiny);
    $('#fiche-bascule').hidden = !aDesShiny;
    montrerImage(id, false, Boolean(e));
    const liste = $('#fiche-captures');
    liste.replaceChildren();
    const rien = $('#fiche-rien');
    if (e) {
      $('#fiche-titre-captures').textContent = `Attrapé ${e.captures.length > 1 ? e.captures.length + ' fois' : 'une fois'}`;
      e.captures.forEach((c, i) => {
        const li = document.createElement('li');
        if (etat.dresseur && c.l === etat.dresseur.l) li.className = 'toi';
        const qui = document.createElement('button');
        qui.type = 'button';
        qui.className = 'qui';
        qui.textContent = c.n;
        qui.title = `Voir le Pokédex de ${c.n}`;
        qui.addEventListener('click', () => { $('#fiche').close(); choisirDresseur(c.l); });
        li.append(qui);
        if (c.s) li.insertAdjacentHTML('beforeend', '<span class="etoile" title="Chromatique">✦</span>');
        if (c.j) li.insertAdjacentHTML('beforeend', '<span class="jour" title="Attrapé le jour où c’était le Pokémon du jour (points ×3)">du jour</span>');
        if (i === 0) li.insertAdjacentHTML('beforeend', '<span class="premier" title="Le premier à l’avoir attrapé">1er</span>');
        const quand = document.createElement('span');
        quand.className = 'quand';
        quand.textContent = dateFr(c.d);
        li.append(quand);
        liste.append(li);
      });
      rien.hidden = !etat.dresseur || Boolean(vusIci);
      rien.textContent = etat.dresseur && !vusIci ? `${etat.dresseur.n} ne l’a pas encore.` : '';
    } else {
      $('#fiche-titre-captures').textContent = 'Attrapé par';
      rien.hidden = false;
      rien.textContent = 'Personne ne l’a encore attrapé. Il apparaîtra peut-être pendant un live !';
    }
    $('#fiche-titre-captures').hidden = !e;
    const d = $('#fiche');
    if (!d.open) d.showModal();
  }

  function montrerImage(id, shiny, connu) {
    const img = $('#fiche-image');
    const neuf = image(id, shiny, especes[id - 1].nom);
    neuf.id = 'fiche-image';
    neuf.loading = 'eager';
    neuf.classList.toggle('silhouette', !connu);
    img.replaceWith(neuf);
    document.querySelectorAll('#fiche-bascule button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.shiny === (shiny ? '1' : '0'))));
  }

  // --- Dresseur ---------------------------------------------------------------------------
  function trouver(texte) {
    const t = sansAccents(texte).replace(/^@/, '');
    if (!t) return null;
    return parLogin.get(t) || dresseurs.find((d) => sansAccents(d.n) === t) || null;
  }

  function reglerFiltre(f) {
    etat.filtre = f;
    document.querySelectorAll('.filtres button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.filtre === f)));
  }

  function choisirDresseur(login) {
    const d = login ? trouver(login) : null;
    if (Boolean(d) !== Boolean(etat.dresseur)) reglerFiltre(d ? 'attrapes' : 'tous');   // ses captures d'abord
    etat.dresseur = d;
    $('#bandeau-dresseur').hidden = !d;
    $('#titre').textContent = d ? `Pokédex de ${d.n}` : 'Pokédex du chat';
    $('#nom-dresseur').textContent = d ? d.n : '';
    $('#pseudo').value = d ? d.n : '';
    $('#aide-pseudo').hidden = true;
    document.title = d ? `Pokédex de ${d.n} · Ryuziix Safari` : 'Pokédex du Safari · Ryuziix';
    const url = new URL(location.href);
    if (d) url.searchParams.set('d', d.l); else url.searchParams.delete('d');
    url.hash = '';
    history.replaceState(null, '', url);
    afficher();
    if (d) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- Données ----------------------------------------------------------------------------
  async function charger(premiere) {
    try {
      const r = await fetch('pokedex.json?v=' + Math.floor(Date.now() / 60000), { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      if (!premiere && d.maj === etat.maj) { bilan(attrapes()); return; }
      dresseurs = Array.isArray(d.dresseurs) ? d.dresseurs : [];
      etat.maj = d.maj || null;
      etat.jour = d.jour && Number(d.jour.id) ? { id: Number(d.jour.id), date: String(d.jour.date || '') } : null;
      indexer();
      if (etat.dresseur) etat.dresseur = parLogin.get(etat.dresseur.l.toLowerCase()) || null;
    } catch (err) {
      if (premiere) $('#details').textContent = 'Les captures n’ont pas pu être chargées. Réessaie dans un instant.';
    }
    if (premiere) {
      const q = new URL(location.href).searchParams.get('d') || (location.hash.match(/^#d=(.+)$/) || [])[1];
      if (q) {
        const d = trouver(decodeURIComponent(q));
        if (d) choisirDresseur(d.l);
        else { afficher(); aide(`Pas encore de capture pour « ${decodeURIComponent(q)} ».`); }
        return;
      }
    }
    afficher();
    if ($('#fiche').open && ficheId) ouvrirFiche(ficheId);
  }

  function aide(texte) {
    const a = $('#aide-pseudo');
    a.textContent = texte;
    a.hidden = false;
  }

  async function demarrer() {
    $('#gens').innerHTML = '<button type="button" data-gen="0" aria-pressed="true">Toutes</button>' +
      GENS.map((_, i) => `<button type="button" data-gen="${i + 1}" aria-pressed="false" aria-label="Génération ${i + 1}">${i + 1}G</button>`).join('');
    try {
      const r = await fetch('especes.json', { cache: 'force-cache' });
      especes = (await r.json()).map(([id, nom, types, leg]) => ({ id, nom, types, leg, cle: sansAccents(nom) }));
    } catch (err) {
      $('#details').textContent = 'Le Pokédex n’a pas pu être chargé. Réessaie dans un instant.';
      return;
    }
    await charger(true);
    setInterval(() => charger(false), 120000);           // pendant un live, les captures arrivent
    setInterval(() => bilan(attrapes()), 30000);
  }

  // --- Commandes --------------------------------------------------------------------------
  $('#grille').addEventListener('click', (ev) => {
    const b = ev.target.closest('.carte');
    if (b) ouvrirFiche(Number(b.dataset.id));
  });
  $('#du-jour').addEventListener('click', () => { const j = jourActuel(); if (j) ouvrirFiche(j.id); });
  $('#fermer').addEventListener('click', () => $('#fiche').close());
  $('#fiche').addEventListener('click', (ev) => { if (ev.target === $('#fiche')) $('#fiche').close(); });
  $('#fiche-bascule').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (b && ficheId) montrerImage(ficheId, b.dataset.shiny === '1', true);
  });
  $('#form-dresseur').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const texte = $('#pseudo').value;
    if (!texte.trim()) { choisirDresseur(null); return; }
    const d = trouver(texte);
    if (d) choisirDresseur(d.l);
    else aide(`Pas encore de capture pour « ${texte.trim()} ». Écris !capture pendant un live !`);
  });
  $('#pseudo').addEventListener('change', () => {
    const d = trouver($('#pseudo').value);
    if (d && d !== etat.dresseur) choisirDresseur(d.l);
  });
  $('#retour-chat').addEventListener('click', () => choisirDresseur(null));
  $('#recherche').addEventListener('input', (ev) => { etat.texte = ev.target.value; afficher(); });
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

  demarrer();
})();
