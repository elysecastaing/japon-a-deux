/* Interface : quatre onglets, fiches en panneau, import et export. */
(function () {
  'use strict';
  const C = window.Core, S = C.Store;
  const $ = (s, r) => (r || document).querySelector(s);
  const h = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ext = (href, label, cls) => `<a class="btn ${cls || ''}" href="${h(href)}" target="_blank" rel="noopener">${h(label)}</a>`;

  const LAB = {
    category: { temple: 'Temple ou sanctuaire', museum: 'Musée', garden: 'Jardin ou parc', district: 'Quartier', architecture: 'Architecture', walk: 'Promenade', restaurant: 'Restaurant', cafe: 'Café', bar: 'Bar', market: 'Marché', shopping: 'Shopping', transport: 'Transport', lodging: 'Hébergement', experience: 'Expérience' },
    priority: { must_see: 'Incontournable', recommended: 'Recommandé', optional: 'Facultatif' },
    dayStatus: { to_prepare: 'À préparer', proposed: 'Proposition', validated: 'Validée', done: 'Terminée' },
    restoStatus: { to_discuss: 'À discuter', validated: 'Validé', booked: 'Réservé', tested: 'Testé', rejected: 'Écarté' },
    level: { detour: 'Mérite un détour', on_route: 'Excellente adresse sur le parcours', practical: 'Option pratique à proximité' },
    meal: { breakfast: 'Petit-déjeuner', lunch: 'Déjeuner', snack: 'Pause', dinner: 'Dîner', drinks: 'Un verre' },
    kind: { restaurant: 'Restaurant', cafe: 'Café', bar: 'Bar', bakery: 'Boulangerie, pâtisserie', market: 'Marché', ice_cream: 'Glacier' },
    exp: { food: 'À goûter', drink: 'À boire', craft: 'Artisanat', view: 'Point de vue', tradition: 'Tradition', architecture: 'Architecture', culture: 'Culture', curiosity: 'Curiosité', local_life: 'Vie locale', art: 'Art', nature: 'Nature' },
    verif: { verified: 'Informations vérifiées', partially_verified: 'Informations partiellement vérifiées', unverified: 'Informations non vérifiées, à contrôler sur place' }
  };
  const ui = { voyageTab: 'programme', reorder: false, mapDay: null, mapShow: { visites: true, tables: true, hotel: true }, adrCity: 'all', adrIce: false, adrRejected: false, plan: null, sheet: null };
  let map = null;

  const dur = (m) => !m ? '' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '');
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const dShort = (d) => C.fmtDate(d, { day: 'numeric', month: 'short' });
  const pill = (text, cls) => `<span class="pill ${cls || ''}">${h(text)}</span>`;
  const menuBtn = '<button class="menu-btn" data-act="menu">Menu</button>';

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
  }
  async function copy(text, ok) {
    try { await navigator.clipboard.writeText(text); toast(ok || 'Copié'); }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      let done = false; try { done = document.execCommand('copy'); } catch (e2) { /* rien */ }
      ta.remove(); toast(done ? (ok || 'Copié') : 'Copie impossible : sélectionnez le texte à la main.');
    }
  }

  /* ---------- Journée ---------- */
  function stopMeta(s) {
    const bits = [];
    if (s.startTime) bits.push((s.fixedTime || s.booked ? 'à ' : 'vers ') + s.startTime.replace(':', ' h '));
    if (s.durationMinutes) bits.push(dur(s.durationMinutes));
    if (s.category) bits.push(LAB.category[s.category]);
    return bits.join(' · ');
  }
  function stopBadges(s) {
    let out = '';
    if (s.booked) out += pill('Réservé', 'p-booked');
    if (s.priority === 'must_see') out += pill('Incontournable', 'p-must');
    if (s.priority === 'optional') out += pill('Facultatif', 'p-opt');
    return out;
  }
  function expRow(e, withStop) {
    const done = !!S.state.exps[e.id];
    const st = withStop && e.stopId ? C.findStop(e.stopId) : null;
    return `<li class="check ${done ? 'is-done' : ''}">
      <button class="box" data-act="toggle-exp" data-id="${h(e.id)}" aria-pressed="${done}" aria-label="${done ? 'Décocher' : 'Cocher'} : ${h(e.title)}"></button>
      <div><p class="check-title">${h(e.title)}</p>
      ${e.description ? `<p class="small">${h(e.description)}</p>` : ''}
      <p class="tagline">${h([e.category && LAB.exp[e.category], st && st.stop.name].filter(Boolean).join(' · '))}</p></div></li>`;
  }
  function restoCard(r) {
    const st = C.restoStatus(r);
    const rt = r.ratings || {};
    const notes = [];
    if (rt.tabelog && rt.tabelog.score) notes.push('Tabelog ' + String(rt.tabelog.score).replace('.', ','));
    if (rt.google && rt.google.score) notes.push('Google ' + String(rt.google.score).replace('.', ','));
    const line = [r.cuisine || (r.kind && LAB.kind[r.kind]), r.area, r.budgetJPY ? r.budgetJPY + ' ¥' : ''].filter(Boolean).join(' · ');
    return `<button class="resto st-${st}" data-act="open-resto" data-id="${h(r.id)}">
      <span class="resto-top"><span class="resto-name">${h(r.name)}</span>${pill(LAB.restoStatus[st], 's-' + st)}</span>
      ${r.preferred && st === 'to_discuss' ? `<span class="badges">${pill('Premier choix', 'p-must')}</span>` : ''}
      ${line ? `<span class="small">${h(line)}</span>` : ''}
      ${(r.whyRecommended || r.why || r.description) ? `<span class="resto-why">${h(r.whyRecommended || r.why || r.description)}</span>` : ''}
      <span class="tagline">${h([r.level && LAB.level[r.level], notes.join(' · ')].filter(Boolean).join(' — '))}</span></button>`;
  }

  function renderDay(dayId, fromToday) {
    const day = C.dayById(dayId);
    if (!day) return `<header class="poster"><div class="poster-top"><span class="eyebrow">Journée introuvable</span>${menuBtn}</div><h1>Oups</h1><p class="poster-title">Cette journée n'existe pas dans le programme.</p></header>`;
    const today = C.todayJST(), days = C.sortedDays(), idx = days.findIndex((d) => d.id === day.id);
    const isToday = day.date === today;
    const stops = C.orderedStops(day), stay = C.stayFor(day.date);
    const chosen = S.state.alt[day.id];
    const altOff = (s) => !!(s.alt && chosen && chosen !== s.alt);
    const next = stops.find((s) => !S.state.stops[s.id] && !altOff(s));
    const alts = day.alternatives || [];
    const altName = (id) => (alts.find((a) => a.id === id) || {}).title;
    const leaving = S.data.stays.find((x) => x.checkOut === day.date && (!stay || x.id !== stay.id));
    const trs = S.data.transports.filter((t) => t.date === day.date);
    const res = S.data.reservations.filter((r) => r.date === day.date);
    const exps = C.experiencesFor(day);
    const restos = C.restaurantsFor(day);
    const status = C.dayStatus(day);

    let html = `<header class="poster">
      <div class="poster-top"><span class="eyebrow">${isToday ? 'Aujourd\'hui · ' : ''}Jour ${idx + 1} sur ${days.length}</span>${menuBtn}</div>
      <div class="poster-nav">
        ${idx > 0 ? `<a class="day-arrow" href="#j-${days[idx - 1].id}" aria-label="Jour précédent : ${h(dShort(days[idx - 1].date))}">←</a>` : '<span class="day-arrow off" aria-hidden="true">←</span>'}
        <p class="poster-date">${h(cap(C.fmtDate(day.date, { weekday: 'long', day: 'numeric', month: 'long' })))}</p>
        ${idx < days.length - 1 ? `<a class="day-arrow" href="#j-${days[idx + 1].id}" aria-label="Jour suivant : ${h(dShort(days[idx + 1].date))}">→</a>` : '<span class="day-arrow off" aria-hidden="true">→</span>'}
      </div>
      <h1>${h(day.city || '')}</h1>
      <p class="poster-title">${h(day.title || '')}</p>
      ${(day.areas || []).length ? `<p class="poster-areas">${h(day.areas.join(' · '))}</p>` : ''}
      <div class="chips">${pill(LAB.dayStatus[status], 'd-' + status)}</div>
    </header>`;

    if (isToday && next) {
      html += `<section class="next">
        <span class="eyebrow">Prochaine étape</span>
        <h2>${h(next.name)}</h2>
        ${next.nameJa ? `<p class="ja">${h(next.nameJa)}</p>` : ''}
        <div class="btn-row">${ext(C.mapsDir(next, day.city, next.travelMode || 'transit'), 'Y aller', 'on-red solid')}</div>
        <button class="linkish on-red" data-act="stop-state" data-id="${h(next.id)}" data-v="done">C'est fait, étape suivante</button>
      </section>`;
    } else if (isToday && stops.length) {
      html += `<section class="note">Toutes les étapes du jour sont cochées. Belle journée.</section>`;
    }

    const logi = [];
    if (leaving) logi.push(`<li><span class="lg-k">Départ</span><span>${h(leaving.name)}${leaving.checkOutTime ? ' · avant ' + h(leaving.checkOutTime) : ''}</span></li>`);
    trs.forEach((t) => logi.push(`<li><span class="lg-k">${h(t.mode || 'Trajet')}</span><span>${h(t.from)} → ${h(t.to)}${t.depart ? ' · ' + h(t.depart) + (t.arrive ? ' – ' + h(t.arrive) : '') : ''}${t.confirmed ? '' : ' <em>(horaire à confirmer)</em>'}</span></li>`));
    res.forEach((r) => logi.push(`<li><span class="lg-k">Réservé</span><span>${h(r.time ? r.time + ' · ' : '')}${h(r.title)}</span></li>`));
    if (stay) logi.push(`<li><span class="lg-k">Ce soir</span><span>${h(stay.name)} <a class="inline" href="${h(C.mapsDir(stay, stay.city, 'transit'))}" target="_blank" rel="noopener">Y aller</a></span></li>`);
    if (logi.length) html += `<section class="logi"><ul>${logi.join('')}</ul></section>`;
    if (day.summary) html += `<section><p class="intro">${h(day.summary)}</p></section>`;
    if (day.notes) html += `<section class="note"><strong>À savoir.</strong> ${h(day.notes)}</section>`;
    if (day.tips && day.tips.length) html += `<section><details class="rub"><summary><span aria-hidden="true">💡</span> Les bons conseils du jour</summary><ul class="plain">${day.tips.map((t) => `<li>${h(t)}</li>`).join('')}</ul></details></section>`;
    if (alts.length) html += `<section class="alts"><div class="sec-head"><h2>Au choix</h2></div><p class="small">Ces programmes ne se cumulent pas. Choisissez-en un : les étapes de l'autre passent en retrait.</p>
      ${alts.map((a) => `<button class="alt" aria-pressed="${chosen === a.id}" data-act="alt" data-day="${h(day.id)}" data-id="${h(a.id)}"><b>${h(a.title)}</b>${a.description ? `<span>${h(a.description)}</span>` : ''}${a.condition ? `<span class="small">Condition : ${h(a.condition)}</span>` : ''}<span class="tagline">${chosen === a.id ? 'Programme retenu · toucher pour annuler' : 'Retenir ce programme'}</span></button>`).join('')}</section>`;

    html += `<section><div class="sec-head"><h2>Le parcours</h2>${stops.length > 1 ? `<button class="linkish" data-act="toggle-reorder">${ui.reorder ? 'Terminer' : 'Changer l\'ordre'}</button>` : ''}</div>`;
    if (!stops.length) html += `<p class="empty">Rien de fixé pour cette journée. Les étapes arriveront avec la prochaine mise à jour du programme.</p>`;
    else {
      html += '<ol class="stops">' + stops.map((s, i) => {
        const st = S.state.stops[s.id];
        const off = altOff(s), slot = s.meal ? restos.filter((r) => r.meal === s.meal) : null;
        const picked = slot && slot.find((r) => ['validated', 'booked'].includes(C.restoStatus(r)));
        const open = slot ? slot.filter((r) => C.restoStatus(r) === 'to_discuss').length : 0;
        return `<li class="stop ${st ? 'is-' + st : ''} ${s.priority === 'optional' ? 'opt' : ''} ${off ? 'alt-off' : ''}">
          <button class="num" data-act="stop-state" data-id="${h(s.id)}" data-v="${st === 'done' ? '' : 'done'}" aria-label="${st === 'done' ? 'Remettre à faire' : 'Marquer comme faite'} : ${h(s.name)}">${st === 'done' ? '✓' : i + 1}</button>
          <button class="stop-main" data-act="open-stop" data-id="${h(s.id)}">
            <span class="stop-name">${h(s.name)}</span>${s.nameJa ? `<span class="ja">${h(s.nameJa)}</span>` : ''}
            <span class="small">${h(stopMeta(s))}${st === 'skipped' ? ' · ignorée' : ''}${off ? ' · autre programme' : ''}</span>
            ${slot ? `<span class="tagline">${picked ? h(picked.name + ' · ' + LAB.restoStatus[C.restoStatus(picked)]) : (open ? open + ' adresse(s) à discuter' : 'Adresse à trouver')}</span>` : ''}
            <span class="badges">${stopBadges(s)}${s.alt && !chosen && altName(s.alt) ? pill('Au choix', 'p-opt') : ''}</span>
          </button>
          ${ui.reorder
            ? `<span class="updown"><button data-act="move" data-id="${h(s.id)}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Monter">↑</button><button data-act="move" data-id="${h(s.id)}" data-dir="1" ${i === stops.length - 1 ? 'disabled' : ''} aria-label="Descendre">↓</button></span>`
            : (slot && !picked ? `<button class="go" data-act="open-stop" data-id="${h(s.id)}">Choisir</button>`
              : `<a class="go" href="${h(C.mapsDir(picked || s, day.city, s.travelMode || 'transit'))}" target="_blank" rel="noopener" aria-label="Itinéraire vers ${h((picked || s).name)}">Y aller</a>`)}
        </li>`;
      }).join('') + '</ol>';
      if (ui.reorder && S.state.order[day.id]) html += `<button class="linkish" data-act="reset-order" data-id="${h(day.id)}">Revenir à l'ordre d'origine</button>`;
      html += `<p class="small"><a class="inline" href="#carte" data-act="map-day" data-id="${h(day.id)}">Voir ce parcours sur la carte</a></p>`;
    }
    html += '</section>';

    html += `<section class="table"><div class="sec-head"><h2>À table</h2></div>`;
    const visible = restos.filter((r) => C.restoStatus(r) !== 'rejected');
    if (!visible.length) {
      const n = S.data.restaurants.filter((r) => r.city === day.city && C.restoStatus(r) !== 'rejected').length;
      html += `<p class="empty">Pas encore d'adresse choisie pour cette journée.${n ? ` <a class="inline" href="#adresses">${n} adresse(s) à ${h(day.city)}</a>` : ''}</p>`;
    } else {
      ['breakfast', 'lunch', 'snack', 'dinner', 'drinks', undefined].forEach((m) => {
        const list = visible.filter((r) => (r.meal || undefined) === m);
        if (list.length) html += `<h3>${m ? LAB.meal[m] : 'Autres adresses du jour'}</h3>${m && day.mealNotes && day.mealNotes[m] ? `<p class="small">${h(day.mealNotes[m])}</p>` : ''}` + list.map(restoCard).join('');
      });
    }
    if (restos.length > visible.length) html += `<p class="small">${restos.length - visible.length} adresse(s) écartée(s), visibles dans l'onglet Adresses.</p>`;
    html += '</section>';

    if (exps.length) {
      const done = exps.filter((e) => S.state.exps[e.id]).length;
      html += `<section><div class="sec-head"><h2>À ne pas manquer</h2><span class="count">${done} / ${exps.length}</span></div><ul class="checks">${exps.map((e) => expRow(e, true)).join('')}</ul></section>`;
    }

    if (day.later && day.later.length) html += `<section><details class="rub"><summary><span aria-hidden="true">🔄</span> Gardé pour plus tard</summary><ul class="plain">${day.later.map((x) => `<li><b>${h(x.name)}</b>${x.suggestedDate && /^\d{4}-\d{2}-\d{2}$/.test(x.suggestedDate) ? ' · plutôt le ' + h(dShort(x.suggestedDate)) : ''}<span class="sub">${h([x.description, x.reason].filter(Boolean).join(' '))}</span>${x.mapsUrl && /^https?:/.test(x.mapsUrl) ? `<a class="inline" href="${h(x.mapsUrl)}" target="_blank" rel="noopener">Google Maps</a>` : ''}</li>`).join('')}</ul></details></section>`;
    if (day.verificationNote) html += `<p class="small">${h(day.verificationNote)}</p>`;
    html += `<nav class="daynav">${idx > 0 ? `<a href="#j-${days[idx - 1].id}">← ${h(dShort(days[idx - 1].date))}</a>` : '<span></span>'}
      ${fromToday ? '' : '<a href="#voyage">Tout le voyage</a>'}
      ${idx < days.length - 1 ? `<a href="#j-${days[idx + 1].id}">${h(dShort(days[idx + 1].date))} →</a>` : '<span></span>'}</nav>`;
    return html;
  }

  /* ---------- Voyage ---------- */
  function renderVoyage() {
    const t = S.data.trip, today = C.todayJST();
    let html = `<header class="poster slim">
      <div class="poster-top"><span class="eyebrow">${h(dShort(t.startDate))} – ${h(C.fmtDate(t.endDate, { day: 'numeric', month: 'long', year: 'numeric' }))}</span>${menuBtn}</div>
      <h1>Le voyage</h1>
      <p class="poster-title">${h((t.travelers || []).join(' & '))}</p>
      <div class="seg" role="tablist">
        <button role="tab" aria-selected="${ui.voyageTab === 'programme'}" data-act="voyage-tab" data-v="programme">Programme</button>
        <button role="tab" aria-selected="${ui.voyageTab === 'logistique'}" data-act="voyage-tab" data-v="logistique">Logistique</button>
      </div></header>`;
    const stays = S.data.stays.slice().sort((a, b) => a.checkIn < b.checkIn ? -1 : 1);

    if (ui.voyageTab === 'programme') {
      const days = C.sortedDays(), seen = new Set();
      const dayRow = (d) => {
        seen.add(d.id);
        const st = C.dayStatus(d), tr = S.data.transports.some((x) => x.date === d.date);
        const main = C.orderedStops(d).filter((s) => s.category !== 'transport' && !s.meal && s.priority !== 'optional'); const names = main.slice(0, 5).map((s) => s.name).join(', ') + (main.length > 5 ? '…' : '');
        return `<a class="dayrow ${d.date === today ? 'is-today' : ''} ${st === 'done' ? 'is-past' : ''}" href="#j-${h(d.id)}">
          <span class="dr-date"><span>${h(C.fmtDate(d.date, { weekday: 'short' }).replace('.', ''))}</span><b>${h(C.fmtDate(d.date, { day: 'numeric' }))}</b></span>
          <span class="dr-body"><span class="dr-title">${h(d.title || d.city)}</span>
          ${names && names !== d.title ? `<span class="small">${h(names)}</span>` : ''}
          <span class="badges">${pill(LAB.dayStatus[st], 'd-' + st)}${tr ? pill('Jour de trajet', 'p-opt') : ''}${d.city && d.city !== (C.stayFor(d.date) || {}).city ? pill(d.city, 'p-opt') : ''}</span></span></a>`;
      };
      stays.forEach((s, i) => {
        const mine = days.filter((d) => d.date >= s.checkIn && (d.date < s.checkOut || (i === stays.length - 1 && d.date === s.checkOut)));
        html += `<section class="stayblock"><div class="stay-head"><h2>${h(s.city)}${s.area ? ` <span>${h(s.area)}</span>` : ''}</h2>
          <p class="small">${h(dShort(s.checkIn))} → ${h(dShort(s.checkOut))} · ${h(s.name)}</p></div>${mine.map(dayRow).join('')}</section>`;
      });
      const rest = days.filter((d) => !seen.has(d.id));
      if (rest.length) html += `<section class="stayblock"><div class="stay-head"><h2>Autres jours</h2></div>${rest.map(dayRow).join('')}</section>`;
    } else {
      html += '<section><div class="sec-head"><h2>Hébergements</h2></div>' + stays.map((s) => `<article class="card">
        <p class="eyebrow">${h(s.city)}${s.area ? ' · ' + h(s.area) : ''} · ${h(dShort(s.checkIn))} → ${h(dShort(s.checkOut))}</p>
        <h3>${h(s.name)}</h3>
        ${s.nameJa || s.addressJa ? `<button class="ja-big" data-act="big" data-text="${h([s.nameJa, s.addressJa].filter(Boolean).join('\n'))}">${h(s.nameJa || s.addressJa)} <span>Afficher en grand</span></button>` : ''}
        ${s.address ? `<p class="small">${h(s.address)}</p>` : ''}
        ${s.checkInTime || s.checkOutTime ? `<p class="small">${h([s.checkInTime && 'Arrivée à partir de ' + s.checkInTime, s.checkOutTime && 'départ avant ' + s.checkOutTime].filter(Boolean).join(', '))}</p>` : ''}
        ${s.phone ? `<p class="small">Tél. ${h(s.phone)}</p>` : ''}
        ${s.notes ? `<p class="small">${h(s.notes)}</p>` : ''}
        <div class="btn-row">${ext(C.mapsDir(s, s.city, 'transit'), 'Y aller', 'solid')}${ext(C.mapsSearch(s, s.city), 'Voir sur Google Maps')}</div></article>`).join('') + '</section>';

      html += '<section><div class="sec-head"><h2>Trajets</h2></div>';
      const trs = S.data.transports.slice().sort((a, b) => (a.date + (a.depart || '')) < (b.date + (b.depart || '')) ? -1 : 1);
      html += trs.length ? trs.map((x) => `<article class="card flat">
        <p class="eyebrow">${h(cap(C.fmtDate(x.date, { weekday: 'long', day: 'numeric', month: 'long' })))}</p>
        <h3>${h(x.from)} → ${h(x.to)}</h3>
        <p class="small">${h([x.mode, x.train, x.depart && ('départ ' + x.depart + (x.fromStation ? ' de ' + x.fromStation : '')), x.arrive && ('arrivée ' + x.arrive + (x.toStation ? ' à ' + x.toStation : '')), x.seats && 'places ' + x.seats].filter(Boolean).join(' · '))}</p>
        ${x.notes ? `<p class="small">${h(x.notes)}</p>` : ''}
        ${pill(x.confirmed ? 'Horaire confirmé' : 'Horaire à confirmer', x.confirmed ? 's-validated' : 'p-opt')}</article>`).join('') : '<p class="empty">Aucun trajet enregistré.</p>';
      html += '</section><section><div class="sec-head"><h2>Réservations</h2></div>';
      const rs = S.data.reservations.slice().sort((a, b) => (a.date + (a.time || '')) < (b.date + (b.time || '')) ? -1 : 1);
      html += rs.length ? rs.map((x) => `<article class="card flat">
        <p class="eyebrow">${h(x.date ? cap(C.fmtDate(x.date, { weekday: 'long', day: 'numeric', month: 'long' })) : '')}${x.time ? ' · ' + h(x.time) : ''}</p>
        <h3>${h(x.title)}</h3>${x.place ? `<p class="small">${h(x.place)}</p>` : ''}${x.notes ? `<p class="small">${h(x.notes)}</p>` : ''}
        ${x.link && /^https?:/.test(x.link) ? `<div class="btn-row">${ext(x.link, 'Ouvrir le billet ou le site')}</div>` : ''}</article>`).join('')
        : '<p class="empty">Aucune réservation enregistrée pour l\'instant. Elles s\'ajoutent par le menu, avec une mise à jour du programme, et restent uniquement sur ce téléphone.</p>';
      html += '</section>';
      if (S.data.info.length) html += '<section><div class="sec-head"><h2>Infos pratiques</h2></div>' + S.data.info.map((x) => `<article class="note"><strong>${h(x.title)}.</strong> ${h(x.text)}</article>`).join('') + '</section>';
    }
    return html;
  }

  /* ---------- Carte ---------- */
  function mapPoints() {
    const pts = [], missing = [];
    if (ui.mapDay === 'trip') {
      S.data.stays.slice().sort((a, b) => a.checkIn < b.checkIn ? -1 : 1).forEach((s, i) => {
        const p = { type: 'hotel', n: i + 1, name: s.city + (s.area ? ' · ' + s.area : ''), sub: s.name + ' · ' + dShort(s.checkIn) + ' → ' + dShort(s.checkOut), place: s, city: s.city, approx: s.approx, line: true };
        (typeof s.lat === 'number' ? pts : missing).push(Object.assign(p, { lat: s.lat, lng: s.lng }));
      });
      return { pts, missing };
    }
    if (ui.mapDay === 'glaces') {
      S.data.restaurants.filter((r) => r.kind === 'ice_cream').forEach((r) => {
        const st = C.restoStatus(r); if (st === 'rejected') return;
        const p = { type: st === 'to_discuss' ? 'table-maybe' : 'table', n: '', glyph: '🍦', name: r.name, sub: [r.area, r.dayId ? 'prévu le ' + dShort(r.dayId) : 'hors parcours', LAB.restoStatus[st]].filter(Boolean).join(' · '), place: r, city: r.city, approx: r.approx, restoId: r.id };
        (typeof r.lat === 'number' ? pts : missing).push(Object.assign(p, { lat: r.lat, lng: r.lng }));
      });
      return { pts, missing };
    }
    const day = C.dayById(ui.mapDay); if (!day) return { pts, missing };
    const chosen = S.state.alt[day.id];
    if (ui.mapShow.visites) C.orderedStops(day).forEach((s, i) => {
      if (s.alt && chosen && chosen !== s.alt) return;
      const p = { type: 'visit', n: i + 1, name: s.name, sub: [s.nameJa, s.category && LAB.category[s.category]].filter(Boolean).join(' · '), place: s, city: day.city, approx: s.approx, stopId: s.id, line: true, state: S.state.stops[s.id] };
      (typeof s.lat === 'number' ? pts : missing).push(Object.assign(p, { lat: s.lat, lng: s.lng }));
    });
    if (ui.mapShow.tables) C.restaurantsFor(day).concat(S.data.restaurants.filter((r) => !r.dayId && r.city === day.city && r.kind !== 'ice_cream')).forEach((r) => {
      const st = C.restoStatus(r); if (st === 'rejected') return;
      const p = { type: st === 'to_discuss' ? 'table-maybe' : 'table', n: '', name: r.name, sub: [r.cuisine, LAB.restoStatus[st]].filter(Boolean).join(' · '), place: r, city: r.city || day.city, approx: r.approx, restoId: r.id };
      (typeof r.lat === 'number' ? pts : missing).push(Object.assign(p, { lat: r.lat, lng: r.lng }));
    });
    const stay = C.stayFor(day.date);
    if (ui.mapShow.hotel && stay) {
      const p = { type: 'hotel', n: '', name: stay.name, sub: 'Hébergement', place: stay, city: stay.city, approx: stay.approx };
      (typeof stay.lat === 'number' ? pts : missing).push(Object.assign(p, { lat: stay.lat, lng: stay.lng }));
    }
    return { pts, missing };
  }
  function renderCarte() {
    if (!ui.mapDay) ui.mapDay = C.currentDayId();
    const days = C.sortedDays();
    const tog = (k, label) => `<button class="chip toggle" aria-pressed="${ui.mapShow[k]}" data-act="map-toggle" data-v="${k}">${label}</button>`;
    return `<header class="poster slim"><div class="poster-top"><span class="eyebrow">Lieux et ordre des visites</span>${menuBtn}</div><h1>La carte</h1></header>
      <div class="daychips" id="daychips">
        <button class="chip toggle" aria-pressed="${ui.mapDay === 'trip'}" data-act="map-day" data-id="trip">Tout le voyage</button>
        ${S.data.restaurants.some((r) => r.kind === 'ice_cream') ? `<button class="chip toggle" aria-pressed="${ui.mapDay === 'glaces'}" data-act="map-day" data-id="glaces">🍦 Glaces</button>` : ''}
        ${days.map((d) => `<button class="chip toggle" aria-pressed="${ui.mapDay === d.id}" data-act="map-day" data-id="${h(d.id)}">${h(C.fmtDate(d.date, { weekday: 'short', day: 'numeric' }).replace('.', ''))}</button>`).join('')}
      </div>
      ${ui.mapDay !== 'trip' && ui.mapDay !== 'glaces' ? `<div class="filters">${tog('visites', 'Visites')}${tog('tables', 'Tables')}${tog('hotel', 'Hébergement')}</div>` : ''}
      <div class="mapwrap"><div id="map"></div><button class="locate" data-act="locate">Ma position</button></div>
      <p class="small legend">${ui.mapDay === 'glaces' ? 'Tous les glaciers à tester. Touchez un repère pour ouvrir sa fiche ou lancer l\'itinéraire.' : 'Les pointillés relient les étapes dans l\'ordre prévu. Ce n\'est pas un itinéraire : pour le trajet réel, ouvrez Google Maps depuis un lieu.'}</p>
      <div id="mapcard"></div><div id="mapmissing"></div>`;
  }
  function mountMap() {
    const el = $('#map'); if (!el || !window.L) return;
    if (map) { map.remove(); map = null; }
    const { pts, missing } = mapPoints();
    map = L.map(el, { zoomControl: false, attributionControl: true }).setView([35.68, 139.76], 11);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    let warned = false;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' })
      .on('tileerror', () => { if (!warned && !navigator.onLine) { warned = true; toast('Fond de carte indisponible hors connexion'); } }).addTo(map);
    const line = pts.filter((p) => p.line).map((p) => [p.lat, p.lng]);
    if (line.length > 1) L.polyline(line, { color: '#A6123B', weight: 2.5, dashArray: '4 8', opacity: 0.8 }).addTo(map);
    pts.forEach((p) => {
      const icon = L.divIcon({ className: '', html: `<span class="pin pin-${p.type} ${p.state ? 'pin-' + p.state : ''}">${p.state === 'done' ? '✓' : (p.n || p.glyph || (p.type === 'hotel' ? 'H' : ''))}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });
      L.marker([p.lat, p.lng], { icon, title: p.name }).on('click', () => showMapCard(p)).addTo(map);
    });
    const fit = () => {
      if (!map) return;
      map.invalidateSize();
      if (pts.length > 1) map.fitBounds(pts.map((p) => [p.lat, p.lng]), { padding: [36, 36], maxZoom: 15, animate: false });
      else if (pts.length === 1) map.setView([pts[0].lat, pts[0].lng], 14, { animate: false });
    };
    fit(); setTimeout(fit, 150);
    const mc = $('#mapcard');
    mc.innerHTML = pts.length ? '<p class="empty">Touchez un repère pour voir le lieu.</p>' : '<p class="empty">Aucun lieu positionné sur la carte pour cette sélection.</p>';
    $('#mapmissing').innerHTML = missing.length ? `<section><div class="sec-head"><h2>Sans repère sur la carte</h2></div>${missing.map((p) => `<p class="missing"><span>${h(p.name)}</span><a class="inline" href="${h(C.mapsSearch(p.place, p.city))}" target="_blank" rel="noopener">Google Maps</a></p>`).join('')}</section>` : '';
    const on = $('#daychips [aria-pressed="true"]'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function showMapCard(p) {
    $('#mapcard').innerHTML = `<article class="card">
      <p class="eyebrow">${p.n ? 'Étape ' + p.n + ' · ' : ''}${h(p.sub || '')}</p><h3>${h(p.name)}</h3>
      ${p.approx ? '<p class="small">Position approximative sur la carte. L\'itinéraire Google Maps part du nom du lieu.</p>' : ''}
      <div class="btn-row">${ext(C.mapsDir(p.place, p.city, p.place.travelMode || 'transit'), 'Y aller', 'solid')}
      ${p.stopId ? `<button class="btn" data-act="open-stop" data-id="${h(p.stopId)}">Fiche</button>` : ''}${p.restoId ? `<button class="btn" data-act="open-resto" data-id="${h(p.restoId)}">Fiche</button>` : ''}</div></article>`;
  }

  /* ---------- Adresses ---------- */
  function renderAdresses() {
    const all = S.data.restaurants;
    const cities = [...new Set(all.map((r) => r.city).filter(Boolean))];
    const rejected = all.filter((r) => C.restoStatus(r) === 'rejected').length;
    let list = all.filter((r) => (ui.adrCity === 'all' || r.city === ui.adrCity) && (!ui.adrIce || r.kind === 'ice_cream') && (ui.adrRejected || C.restoStatus(r) !== 'rejected'));
    let html = `<header class="poster slim"><div class="poster-top"><span class="eyebrow">Tables, cafés, glaciers</span>${menuBtn}</div><h1>Les adresses</h1></header>`;
    if (!all.length) return html + `<section class="note"><strong>Le carnet est encore vide.</strong> Les adresses choisies avec ChatGPT arrivent ici par le menu, « Mettre à jour le programme ». Chacune pourra ensuite être validée, réservée ou écartée d'un geste.</section>`;
    html += `<div class="daychips"><button class="chip toggle" aria-pressed="${ui.adrCity === 'all'}" data-act="adr-city" data-v="all">Toutes</button>${cities.map((c) => `<button class="chip toggle" aria-pressed="${ui.adrCity === c}" data-act="adr-city" data-v="${h(c)}">${h(c)}</button>`).join('')}${all.some((r) => r.kind === 'ice_cream') ? `<button class="chip toggle" aria-pressed="${ui.adrIce}" data-act="adr-ice">🍦 Glaces</button>` : ''}</div>`;
    if (ui.adrIce) html += `<p><a class="btn solid" href="#carte" data-act="map-day" data-id="glaces">Voir les glaciers sur la carte</a></p>`;
    const order = ['booked', 'validated', 'to_discuss', 'tested', 'rejected'];
    list = list.slice().sort((a, b) => order.indexOf(C.restoStatus(a)) - order.indexOf(C.restoStatus(b)));
    const groups = ui.adrCity === 'all' ? cities.concat([undefined]) : [ui.adrCity];
    groups.forEach((c) => {
      const g = list.filter((r) => (r.city || undefined) === c);
      if (g.length) html += `<section class="table">${ui.adrCity === 'all' ? `<div class="sec-head"><h2>${h(c || 'Ailleurs')}</h2><span class="count">${g.length}</span></div>` : ''}${g.map(restoCard).join('')}</section>`;
    });
    if (!list.length) html += '<p class="empty">Aucune adresse dans cette sélection.</p>';
    if (rejected) html += `<p class="small"><button class="linkish" data-act="adr-rejected">${ui.adrRejected ? 'Masquer' : 'Afficher'} les ${rejected} adresse(s) écartée(s)</button></p>`;
    return html;
  }

  /* ---------- Panneaux ---------- */
  function openSheet(kind, id) { ui.sheet = { kind, id }; drawSheet(); $('#sheet').hidden = false; document.body.classList.add('locked'); $('.sheet-panel').scrollTop = 0; }
  function closeSheet() { ui.sheet = null; ui.plan = null; $('#sheet').hidden = true; document.body.classList.remove('locked'); }
  function drawSheet() {
    if (!ui.sheet) return;
    const f = { stop: sheetStop, resto: sheetResto, menu: sheetMenu, import: sheetImport, export: sheetExport, contract: sheetContract, reset: sheetReset, imported: sheetImported }[ui.sheet.kind];
    $('#sheet-body').innerHTML = f ? f(ui.sheet.id) : '';
  }
  const bigBtn = (o) => (o.nameJa || o.addressJa) ? `<button class="ja-big" data-act="big" data-text="${h([o.nameJa, o.addressJa].filter(Boolean).join('\n'))}">${h(o.nameJa || o.addressJa)} <span>Afficher en grand, pour un chauffeur ou un passant</span></button>` : '';

  const rub = (icon, title, body, open) => body ? `<details class="rub" ${open ? 'open' : ''}><summary><span aria-hidden="true">${icon}</span> ${title}</summary>${body}</details>` : '';
  const para = (t) => t ? `<p>${h(t)}</p>` : '';
  const pairList = (a) => Array.isArray(a) && a.length ? `<ul class="plain">${a.map((x) => typeof x === 'string' ? `<li>${h(x)}</li>` : `<li><b>${h(x.title || x.name || '')}</b>${x.text ? `<span class="sub">${h(x.text)}</span>` : ''}</li>`).join('')}</ul>` : '';
  const srcList = (a) => Array.isArray(a) && a.length ? `<p class="small">Sources : ${a.map((x) => x.url && /^https?:/.test(x.url) ? `<a class="inline" href="${h(x.url)}" target="_blank" rel="noopener">${h(x.label || 'lien')}</a>` : h(x.label)).join(', ')}.</p>` : '';
  const INDIC = '<p class="small">Conseil indicatif, pas une mesure d\'affluence en temps réel.</p>';
  const firstOpen = (list) => { let done = false; return list.map(([i, t, b]) => { const o = b && !done; if (o) done = true; return rub(i, t, b, o); }).join(''); };

  function sheetStop(id) {
    const f = C.findStop(id); if (!f) return '<p class="empty">Étape introuvable.</p>';
    const s = f.stop, day = f.day, st = S.state.stops[s.id];
    const stops = C.orderedStops(day), i = stops.findIndex((x) => x.id === s.id), prev = stops[i - 1];
    const exps = S.data.experiences.filter((e) => e.stopId === s.id);
    const taste = exps.filter((e) => ['food', 'drink'].includes(e.category)), see = exps.filter((e) => !['food', 'drink'].includes(e.category));
    const cu = s.culture || {};
    const slot = s.meal ? C.restaurantsFor(day).filter((r) => r.meal === s.meal && C.restoStatus(r) !== 'rejected') : null;
    const linked = s.restaurantId ? S.data.restaurants.find((r) => r.id === s.restaurantId) : null;
    const why = s.whyVisit || cu.brief;
    const alt = s.alternative ? (typeof s.alternative === 'string' ? para(s.alternative) : `<p><b>${h(s.alternative.name)}</b> ${h(s.alternative.text)}</p>`) : '';
    const ctx = para(s.culturalContext) + ((cu.more || []).map((m) => `${m.title ? `<h4>${h(m.title)}</h4>` : ''}<p>${h(m.text)}</p>`).join(''));
    const checks = (a) => a.length ? `<ul class="checks">${a.map((e) => expRow(e, false)).join('')}</ul>` : '';
    const rubs = firstOpen([
      ['⭐', 'À ne pas manquer', pairList(s.highlights) + checks(see)],
      ['🍴', 'À goûter', checks(taste)],
      ['🕐', 'Le meilleur moment', para(s.bestTime) + para(s.crowdAdvice) + (s.crowdAdvice ? INDIC : '')],
      ['💡', 'Le bon conseil', pairList(s.practicalTips)],
      ['⚠️', 'À savoir', para(s.openingHours && 'Horaires : ' + s.openingHours) + para(s.reservationAdvice) + para(s.info)],
      ['💎', 'La petite pépite', para(s.gem)],
      ['🔄', 'Le plan B', alt],
      ['📖', 'Histoire et contexte', ctx]
    ]);
    const place = !s.meal || s.mapsUrl || s.mapsQuery;
    return `<p class="eyebrow">${h([dShort(day.date), s.category && LAB.category[s.category], s.area].filter(Boolean).join(' · '))}</p>
      <h2>${h(s.name)}</h2><div class="badges">${stopBadges(s)}${st ? pill(st === 'done' ? 'Faite' : 'Ignorée', 'p-opt') : ''}</div>
      ${stopMeta(s) ? `<p class="small">${h(stopMeta(s).split(' · ').filter((x) => !Object.values(LAB.category).includes(x)).join(' · '))}${s.startTime && !(s.fixedTime || s.booked) ? ' (horaire indicatif)' : ''}</p>` : ''}
      ${bigBtn(s)}
      ${s.description ? `<p>${h(s.description)}</p>` : ''}
      ${why ? `<p class="lead"><span class="lead-k">Pourquoi y aller</span>${h(why)}</p>` : ''}
      ${slot ? (slot.length ? `<h3>Les adresses proposées</h3>${day.mealNotes && day.mealNotes[s.meal] ? `<p class="small">${h(day.mealNotes[s.meal])}</p>` : ''}${slot.map(restoCard).join('')}` : '<p class="empty">Aucune adresse proposée pour ce repas.</p>') : ''}
      ${linked ? `<h3>L'adresse</h3>${restoCard(linked)}` : ''}
      ${place ? `<div class="btn-row">${ext(C.mapsDir(s, day.city, s.travelMode || 'transit'), 'Y aller', 'solid')}</div>` : ''}
      ${rubs}
      ${!rubs && !why && !s.description && !slot ? '<p class="empty">La fiche de ce lieu n\'est pas encore rédigée.</p>' : ''}
      ${s.address ? `<p class="small">${h(s.address)}</p>` : ''}${srcList(s.sources)}
      <div class="btn-row states">
        <button class="btn ${st === 'done' ? 'solid' : ''}" data-act="stop-state" data-id="${h(s.id)}" data-v="${st === 'done' ? '' : 'done'}">${st === 'done' ? 'Faite ✓' : 'Marquer comme faite'}</button>
        <button class="btn ${st === 'skipped' ? 'solid' : ''}" data-act="stop-state" data-id="${h(s.id)}" data-v="${st === 'skipped' ? '' : 'skipped'}">${st === 'skipped' ? 'Ignorée' : 'Ignorer'}</button>
      </div>`;
  }
  function sheetResto(id) {
    const r = S.data.restaurants.find((x) => x.id === id); if (!r) return '<p class="empty">Adresse introuvable.</p>';
    const st = C.restoStatus(r), rt = r.ratings || {};
    const fr = (n) => String(n).replace('.', ',');
    const rate = (label, o, max) => o && o.score ? `<li><b>${label}</b> ${fr(o.score)}${max}${o.count ? ' · ' + Number(o.count).toLocaleString('fr-FR') + ' avis' : ''}</li>` : '';
    const row = (k, v) => v ? `<li><span class="lg-k">${k}</span><span>${h(v)}</span></li>` : '';
    const web = (u, label) => u && /^https?:/.test(u) ? ext(u, label) : '';
    const why = r.whyRecommended || r.why;
    const dishes = pairList(r.recommendedDishes) + pairList((r.toOrder || []).concat(r.specialties || []));
    const booking = r.reservationAdvice || r.booking;
    const rubs = firstOpen([
      ['🍴', 'Quoi commander', dishes],
      ['🕐', 'Quand arriver', para(r.bestArrivalTime) + para(r.crowdAdvice) + (r.crowdAdvice ? INDIC : '')],
      ['💡', 'Le bon conseil', para(r.sharingAdvice)],
      ['⚠️', 'À savoir', pairList(r.practicalTips) + para(booking && 'Réservation : ' + booking) + para(r.hours && 'Horaires : ' + r.hours) + para(r.closed && 'Fermeture : ' + r.closed)],
      ['💎', 'La petite pépite', para(r.gem)]
    ]);
    const hasRates = (rt.tabelog && rt.tabelog.score) || (rt.google && rt.google.score) || (rt.others || []).length;
    return `<p class="eyebrow">${h([r.kind && LAB.kind[r.kind], r.city, r.area, r.dayId && dShort(r.dayId), r.meal && LAB.meal[r.meal]].filter(Boolean).join(' · '))}</p>
      <h2>${h(r.name)}</h2>
      <div class="badges">${r.preferred ? pill('Premier choix', 'p-must') : ''}${r.level ? pill(LAB.level[r.level], 'p-opt') : ''}</div>
      ${bigBtn(r)}
      <div class="statusbar" role="group" aria-label="Statut de l'adresse">${C.ENUMS.restoStatus.map((x) => `<button aria-pressed="${st === x}" data-act="resto-status" data-id="${h(r.id)}" data-v="${x}">${LAB.restoStatus[x]}</button>`).join('')}</div>
      ${r.description ? `<p>${h(r.description)}</p>` : ''}
      ${why ? `<p class="lead"><span class="lead-k">Pourquoi cette adresse</span>${h(why)}</p>` : ''}
      ${r.vibe ? `<p>${h(r.vibe)}</p>` : ''}
      <ul class="facts">${row('Cuisine', r.cuisine)}${row('Budget', r.budgetJPY ? r.budgetJPY + ' ¥ par personne' : '')}${row('Adresse', r.address)}</ul>
      ${rubs}
      ${hasRates ? `<h3>Ce qu'en disent les guides</h3><ul class="plain">${rate('Tabelog', rt.tabelog, ' / 5')}${rate('Google', rt.google, ' / 5')}${(rt.others || []).map((o) => `<li><b>${h(o.source)}</b> ${h(o.text || '')}</li>`).join('')}</ul>${rt.tabelog && rt.tabelog.score ? '<p class="small">Sur Tabelog, les notes sont sévères : 3,5 désigne déjà une très bonne table.</p>' : ''}${rt.note ? `<p class="small">${h(rt.note)}</p>` : ''}` : ''}
      <div class="btn-row">${ext(C.mapsDir(r, r.city, 'transit'), 'Y aller', 'solid')}</div>
      ${web(r.tabelogUrl, 'x') || web(r.website, 'x') ? `<div class="btn-row">${web(r.tabelogUrl, 'Tabelog')}${web(r.website, 'Site officiel')}</div>` : ''}
      ${srcList(r.sources)}
      <p class="small">${h(r.verificationStatus ? LAB.verif[r.verificationStatus] : (r.verifiedAt ? 'Informations vérifiées' : 'Vérification non renseignée : pensez à contrôler horaires et fermeture'))}${r.verifiedAt ? ' le ' + h(/^\d{4}-\d{2}-\d{2}$/.test(r.verifiedAt) ? C.fmtDate(r.verifiedAt, { day: 'numeric', month: 'long' }) : r.verifiedAt) : ''}.</p>`;
  }
  function sheetMenu() {
    const hist = S.state.history;
    return `<p class="eyebrow">Le Japon à deux</p><h2>Menu</h2>
      <div class="menu-list">
        <button data-act="sheet" data-v="import"><b>Mettre à jour le programme</b><span>Coller le JSON préparé avec ChatGPT</span></button>
        <button data-act="sheet" data-v="export"><b>Exporter ou envoyer à l'autre téléphone</b><span>Copier tout le voyage, avec ou sans vos coches</span></button>
        <button data-act="sheet" data-v="contract"><b>Mode d'emploi pour ChatGPT</b><span>Le format à lui donner une fois pour toutes</span></button>
        <button data-act="sheet" data-v="reset"><b>Revenir au programme de départ</b><span>Efface les imports et les coches de ce téléphone</span></button>
      </div>
      <p class="small">Dernière mise à jour sur ce téléphone : ${h(C.fmtStamp(S.state.updatedAt))}.<br>${navigator.onLine ? 'Connexion disponible.' : 'Hors connexion : le programme reste consultable, les cartes Google Maps demandent du réseau.'}</p>
      ${S.saveFailed ? '<p class="note"><strong>Attention.</strong> Ce téléphone refuse l\'enregistrement (navigation privée ?). Vos coches seront perdues à la fermeture.</p>' : ''}
      ${hist.length ? `<h3>Dernières mises à jour</h3><ul class="plain">${hist.slice(0, 6).map((x) => `<li>${h(C.fmtStamp(x.at))} · ${x.changes} changement(s)</li>`).join('')}</ul>` : ''}`;
  }
  function sheetImport() {
    const p = ui.plan;
    let res = '';
    if (p && !p.ok) res = `<div class="result bad"><h3>À corriger avant d'importer</h3><ul class="plain">${p.errors.map((e) => `<li>${h(e)}</li>`).join('')}</ul><p class="small">Copiez ces lignes à ChatGPT pour qu'il corrige son JSON.</p></div>`;
    if (p && p.ok) {
      const grp = (g) => `<h4>${h(g.label)}</h4><ul class="plain diff">${g.added.map((x) => `<li class="add">Ajout · ${h(x)}</li>`).join('')}${g.changed.map((x) => `<li class="chg">Modifié · ${h(x)}</li>`).join('')}${g.removed.map((x) => `<li class="del">Retiré · ${h(x)}</li>`).join('')}</ul>`;
      res = `<div class="result good"><h3>${p.changes.length ? 'Aperçu des changements' : 'Rien à changer'}</h3>
        ${p.changes.length ? p.changes.map(grp).join('') : '<p>Ce JSON est valide et le programme est déjà à jour.</p>'}
        ${p.warnings.length ? `<h4>Remarques</h4><ul class="plain">${p.warnings.map((e) => `<li>${h(e)}</li>`).join('')}</ul>` : ''}
        ${p.notes.map((n) => `<p class="small">${h(n)}</p>`).join('')}
        ${p.changes.length || p.incomingState ? '<button class="btn solid wide" data-act="import-commit">Confirmer la mise à jour</button>' : ''}</div>`;
    }
    return `<p class="eyebrow">Menu</p><h2>Mettre à jour le programme</h2>
      <p>Collez ci-dessous le JSON fourni par ChatGPT, ou l'export de l'autre téléphone. Rien n'est modifié avant votre confirmation.</p>
      <label class="small" for="import-text">JSON à importer</label>
      <textarea id="import-text" rows="8" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder='{ "schemaVersion": "1.0", ... }'>${h(ui.importText || '')}</textarea>
      <div class="btn-row"><button class="btn" data-act="import-paste">Coller</button><button class="btn solid" data-act="import-check">Vérifier</button></div>
      <div id="import-result">${res}</div>`;
  }
  function sheetImported() {
    return `<p class="eyebrow">Menu</p><h2>Programme mis à jour</h2>
      <p>C'est fait sur ce téléphone. Pour l'autre : copiez la même mise à jour, envoyez-la par message, puis là-bas Menu, « Mettre à jour le programme », Coller.</p>
      <button class="btn solid wide" data-act="import-share">Copier pour l'autre téléphone</button>
      <button class="btn wide" data-act="close-sheet">Terminer</button>`;
  }
  function sheetExport() {
    return `<p class="eyebrow">Menu</p><h2>Exporter</h2>
      <h3>Pour ChatGPT</h3><p>Le programme complet avec ses identifiants, à lui coller avant de lui demander une modification.</p>
      <button class="btn solid wide" data-act="export-copy" data-v="">Copier le programme</button>
      <h3>Pour l'autre téléphone</h3><p>Le programme, plus vos coches et vos choix de restaurants. Envoyez-le par message, puis sur l'autre téléphone : Menu, « Mettre à jour le programme », Coller.</p>
      <button class="btn wide" data-act="export-copy" data-v="1">Copier avec mes coches</button>
      <p class="small">Les exports contiennent les réservations enregistrées dans l'appli : retirez-les avant de les coller ailleurs si elles sont confidentielles.</p>`;
  }
  function sheetContract() {
    return `<p class="eyebrow">Menu</p><h2>Mode d'emploi pour ChatGPT</h2>
      <p>À coller une fois dans votre conversation avec ChatGPT. Il saura ensuite produire des mises à jour directement compatibles.</p>
      <button class="btn solid wide" data-act="contract-copy">Copier le mode d'emploi</button>
      <textarea rows="12" readonly>${h(window.CONTRACT)}</textarea>`;
  }
  function sheetReset() {
    return `<p class="eyebrow">Menu</p><h2>Revenir au programme de départ ?</h2>
      <p>Les mises à jour importées, les adresses, vos coches et vos choix de restaurants seront effacés de ce téléphone. L'autre téléphone n'est pas touché.</p>
      <p class="small">Conseil : faites d'abord un export pour garder une copie.</p>
      <div class="btn-row"><button class="btn solid" data-act="reset-confirm">Oui, tout effacer</button><button class="btn" data-act="sheet" data-v="menu">Annuler</button></div>`;
  }

  /* ---------- Rendu et navigation ---------- */
  function render(keepScroll) {
    const y = window.scrollY;
    const hash = (location.hash || '').slice(1) || 'aujourdhui';
    let tab = hash, html;
    if (hash.startsWith('j-')) { tab = 'voyage'; html = renderDay(hash.slice(2), false); }
    else if (hash === 'voyage') html = renderVoyage();
    else if (hash === 'carte') html = renderCarte();
    else if (hash === 'adresses') html = renderAdresses();
    else { tab = 'aujourdhui'; html = renderDay(C.currentDayId(), true); }
    if (map && tab !== 'carte') { map.remove(); map = null; }
    const pend = C.pendingUpdates()[0];
    if (pend && (tab === 'aujourdhui' || tab === 'voyage')) html = `<section class="update"><p><strong>Mise à jour du programme disponible.</strong> ${h(pend.label)}</p><div class="btn-row"><button class="btn solid" data-act="update-see" data-id="${h(pend.id)}">Voir les changements</button><button class="btn" data-act="update-skip" data-id="${h(pend.id)}">Ignorer</button></div></section>` + html;
    $('#view').innerHTML = html;
    $('#view').dataset.tab = tab;
    document.querySelectorAll('#tabs a').forEach((a) => a.setAttribute('aria-current', a.dataset.tab === tab ? 'page' : 'false'));
    if (tab === 'carte') mountMap();
    window.scrollTo(0, keepScroll ? y : 0);
  }
  const refresh = () => { S.save(); render(true); drawSheet(); };

  const actions = {
    'menu': () => openSheet('menu'),
    'sheet': (el) => { ui.plan = null; openSheet(el.dataset.v); },
    'close-sheet': closeSheet,
    'open-stop': (el) => openSheet('stop', el.dataset.id),
    'open-resto': (el) => openSheet('resto', el.dataset.id),
    'stop-state': (el) => { if (el.dataset.v) S.state.stops[el.dataset.id] = el.dataset.v; else delete S.state.stops[el.dataset.id]; refresh(); },
    'toggle-exp': (el) => { if (S.state.exps[el.dataset.id]) delete S.state.exps[el.dataset.id]; else S.state.exps[el.dataset.id] = true; refresh(); },
    'resto-status': (el) => { S.state.resto[el.dataset.id] = el.dataset.v; refresh(); toast('Statut : ' + LAB.restoStatus[el.dataset.v]); },
    'alt': (el) => { if (S.state.alt[el.dataset.day] === el.dataset.id) delete S.state.alt[el.dataset.day]; else S.state.alt[el.dataset.day] = el.dataset.id; refresh(); },
    'toggle-reorder': () => { ui.reorder = !ui.reorder; render(true); },
    'move': (el) => {
      const f = C.findStop(el.dataset.id); if (!f) return;
      const ids = C.orderedStops(f.day).map((s) => s.id), i = ids.indexOf(el.dataset.id), j = i + Number(el.dataset.dir);
      if (j < 0 || j >= ids.length) return;
      [ids[i], ids[j]] = [ids[j], ids[i]]; S.state.order[f.day.id] = ids; refresh();
    },
    'reset-order': (el) => { delete S.state.order[el.dataset.id]; refresh(); },
    'voyage-tab': (el) => { ui.voyageTab = el.dataset.v; render(false); },
    'map-day': (el) => { ui.mapDay = el.dataset.id; if (location.hash === '#carte') render(true); },
    'map-toggle': (el) => { ui.mapShow[el.dataset.v] = !ui.mapShow[el.dataset.v]; render(true); },
    'locate': () => {
      if (!map) return;
      map.once('locationfound', (e) => { L.circleMarker(e.latlng, { radius: 8, color: '#fff', weight: 3, fillColor: '#2F6FED', fillOpacity: 1 }).addTo(map); map.panTo(e.latlng); });
      map.once('locationerror', () => toast('Position indisponible. Autorisez la localisation pour cette appli dans les réglages.'));
      map.locate({ enableHighAccuracy: true, timeout: 10000 });
    },
    'adr-city': (el) => { ui.adrCity = el.dataset.v; render(false); },
    'adr-ice': () => { ui.adrIce = !ui.adrIce; render(false); },
    'adr-rejected': () => { ui.adrRejected = !ui.adrRejected; render(true); },
    'big': (el) => { const b = $('#bigtext'); b.innerHTML = el.dataset.text.split('\n').map((l) => `<p>${h(l)}</p>`).join('') + '<span>Touchez pour fermer</span>'; b.hidden = false; },
    'close-big': () => { $('#bigtext').hidden = true; },
    'import-paste': async () => {
      try { const t = await navigator.clipboard.readText(); $('#import-text').value = t; ui.importText = t; }
      catch (e) { toast('Collage automatique refusé : appuyez longuement dans la zone, puis « Coller ».'); $('#import-text').focus(); }
    },
    'import-check': () => { ui.importText = $('#import-text').value; if (!ui.importText.trim()) { toast('Collez d\'abord le JSON.'); return; } ui.plan = C.planImport(ui.importText); drawSheet(); const r = $('#import-result'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'update-see': (el) => { const u = C.pendingUpdates().find((x) => x.id === el.dataset.id); if (!u) return; ui.pendingId = u.id; ui.importText = JSON.stringify(u.ops); ui.plan = C.planImport(ui.importText); ui.sheet = { kind: 'import' }; drawSheet(); $('#sheet').hidden = false; document.body.classList.add('locked'); },
    'update-skip': (el) => { S.state.applied.push(el.dataset.id); refresh(); },
    'import-commit': () => { if (!ui.plan || !ui.plan.ok) return; C.commitImport(ui.plan); if (ui.pendingId) { S.state.applied.push(ui.pendingId); S.save(); ui.pendingId = null; } ui.lastImport = ui.importText; ui.importText = ''; ui.plan = null; render(true); openSheet('imported'); },
    'import-share': () => copy(ui.lastImport || '', 'Copié : collez-le dans un message'),
    'export-copy': (el) => copy(C.exportJSON(!!el.dataset.v), el.dataset.v ? 'Copié, avec vos coches' : 'Programme copié'),
    'contract-copy': () => copy(window.CONTRACT, 'Mode d\'emploi copié'),
    'reset-confirm': () => { S.reset(false); closeSheet(); render(false); toast('Programme de départ rétabli'); }
  };

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]'); if (!el) return;
    const fn = actions[el.dataset.act]; if (!fn) return;
    if (el.tagName === 'A' && el.dataset.act !== 'map-day') ev.preventDefault();
    fn(el);
  });
  document.addEventListener('input', (ev) => { if (ev.target.id === 'import-text') ui.importText = ev.target.value; });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { if (!$('#bigtext').hidden) $('#bigtext').hidden = true; else if (ui.sheet) closeSheet(); } });
  window.addEventListener('hashchange', () => { if (ui.sheet) closeSheet(); ui.reorder = false; render(false); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !ui.sheet && location.hash !== '#carte') render(true); });

  S.load();
  render(false);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
  }
})();
