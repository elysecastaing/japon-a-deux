/* Stockage local, dates au fuseau du Japon, liens Google Maps, import JSON. */
(function () {
  'use strict';
  const KEY = 'japon-a-deux:v1';
  const TZ = 'Asia/Tokyo';

  const ENUMS = {
    category: ['temple', 'museum', 'garden', 'district', 'architecture', 'walk', 'restaurant', 'cafe', 'bar', 'market', 'shopping', 'transport', 'lodging', 'experience'],
    priority: ['must_see', 'recommended', 'optional'],
    dayStatus: ['to_prepare', 'proposed', 'validated', 'done'],
    restoStatus: ['to_discuss', 'validated', 'booked', 'tested', 'rejected'],
    level: ['detour', 'on_route', 'practical'],
    verification: ['verified', 'partially_verified', 'unverified'],
    meal: ['breakfast', 'lunch', 'dinner', 'snack', 'drinks'],
    kind: ['restaurant', 'cafe', 'bar', 'bakery', 'market', 'ice_cream'],
    expCategory: ['food', 'drink', 'craft', 'view', 'tradition', 'architecture', 'culture', 'curiosity', 'local_life', 'art', 'nature'],
    travelMode: ['walking', 'transit'],
    operation: ['replace_trip', 'upsert_day', 'patch_day', 'upsert_stops', 'upsert_restaurants', 'upsert_experiences', 'upsert_culture', 'upsert_logistics', 'remove']
  };
  const COLLECTIONS = ['stays', 'days', 'transports', 'reservations', 'info', 'restaurants', 'experiences'];

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const emptyState = () => ({ stops: {}, exps: {}, resto: {}, order: {}, alt: {}, history: [], updatedAt: null });
  const slug = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'x';

  /* ---------- Stockage ---------- */
  const Store = {
    data: null, state: null, saveFailed: false,
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) { const o = JSON.parse(raw); this.data = o.data; this.state = Object.assign(emptyState(), o.state); }
      } catch (e) { /* stockage indisponible : on repart des données de départ */ }
      if (!this.data || !Array.isArray(this.data.days)) this.reset(false);
      COLLECTIONS.forEach((c) => { if (!Array.isArray(this.data[c])) this.data[c] = []; });
      if (!Array.isArray(this.state.applied)) this.state.applied = [];
    },
    reset(keepState) {
      this.data = clone(window.SEED);
      if (!keepState || !this.state) this.state = emptyState();
      if (Array.isArray(window.SEED_OPS) && window.SEED_OPS.length) {
        const plan = planImport(JSON.stringify(window.SEED_OPS));
        if (plan.ok) this.data = plan.next; else if (window.console) console.warn('Programme de départ incomplet', plan.errors);
      }
      this.state.applied = (window.SEED_UPDATES || []).map((u) => u.id);
      this.state.updatedAt = new Date().toISOString();
      this.save();
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify({ data: this.data, state: this.state })); this.saveFailed = false; }
      catch (e) { this.saveFailed = true; }
    }
  };

  /* ---------- Dates ---------- */
  const todayJST = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const asDate = (d) => new Date(d + 'T12:00:00+09:00');
  const fmtDate = (d, opts) => new Intl.DateTimeFormat('fr-FR', Object.assign({ timeZone: TZ }, opts)).format(asDate(d));
  const fmtStamp = (iso) => iso ? new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) + ' (heure du Japon)' : 'jamais';

  /* ---------- Lecture ---------- */
  const dayById = (id) => Store.data.days.find((d) => d.id === id);
  const sortedDays = () => Store.data.days.slice().sort((a, b) => a.date < b.date ? -1 : 1);
  function currentDayId() {
    const t = todayJST(), days = sortedDays();
    if (!days.length) return null;
    if (t <= days[0].date) return days[0].id;
    if (t >= days[days.length - 1].date) return days[days.length - 1].id;
    return (days.find((d) => d.date >= t) || days[0]).id;
  }
  const stayFor = (date) => {
    const s = Store.data.stays;
    return s.find((x) => x.checkIn <= date && date < x.checkOut) || s.find((x) => x.checkOut === date) || null;
  };
  function orderedStops(day) {
    const stops = (day.stops || []).map((s, i) => ({ s, i })).sort((a, b) => ((a.s.order ?? 1e6) - (b.s.order ?? 1e6)) || (a.i - b.i)).map((x) => x.s);
    const custom = Store.state.order[day.id];
    if (!custom) return stops;
    const pos = (s) => { const p = custom.indexOf(s.id); return p < 0 ? 1e6 : p; };
    return stops.map((s, i) => ({ s, i })).sort((a, b) => (pos(a.s) - pos(b.s)) || (a.i - b.i)).map((x) => x.s);
  }
  function findStop(id) {
    for (const d of Store.data.days) { const s = (d.stops || []).find((x) => x.id === id); if (s) return { stop: s, day: d }; }
    return null;
  }
  const restoStatus = (r) => Store.state.resto[r.id] || r.status || 'to_discuss';
  function dayStatus(day) {
    if (day.date < todayJST()) return 'done';
    return day.status || 'to_prepare';
  }
  function experiencesFor(day) {
    const stopIds = new Set((day.stops || []).map((s) => s.id));
    const stay = stayFor(day.date);
    const cities = [day.city, stay && stay.city].filter(Boolean);
    return Store.data.experiences.filter((e) =>
      e.dayId === day.id || (e.stopId && stopIds.has(e.stopId)) || (!e.dayId && !e.stopId && cities.includes(e.city)));
  }
  const restaurantsFor = (day) => Store.data.restaurants.filter((r) => r.dayId === day.id);

  /* ---------- Google Maps ---------- */
  const fromUrl = (u) => { try { const q = new URL(u).searchParams; return q.get('query') || q.get('destination') || ''; } catch (e) { return ''; } };
  const placeQuery = (p, city) => p.mapsQuery || (p.mapsUrl && fromUrl(p.mapsUrl)) || [p.name, p.area, p.city || city, 'Japan'].filter(Boolean).join(' ');
  const mapsSearch = (p, city) => p.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(placeQuery(p, city));
  const mapsDir = (p, city, mode, from) => (!from && p.mapsUrl && /\/maps\/dir\//.test(p.mapsUrl)) ? p.mapsUrl : 'https://www.google.com/maps/dir/?api=1' +
    (from ? '&origin=' + encodeURIComponent(placeQuery(from, city)) : '') +
    '&destination=' + encodeURIComponent(placeQuery(p, city)) + '&travelmode=' + (mode === 'walking' ? 'walking' : 'transit');

  /* ---------- Import ---------- */
  function parseText(text) {
    let t = String(text || '').trim();
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) t = fence[1].trim();
    const a = t.search(/[\[{]/);
    if (a > 0) t = t.slice(a);
    return JSON.parse(t);
  }

  function makeChecker(errors, warnings) {
    const num = (v) => (v === null || v === undefined || v === '') ? null : (typeof v === 'number' ? v : (isNaN(parseFloat(v)) ? NaN : parseFloat(v)));
    return {
      err: (m) => errors.push(m), warn: (m) => warnings.push(m),
      enumOf(v, list, path, def) {
        if (v === undefined || v === null || v === '') return def;
        if (!list.includes(v)) { errors.push(path + ' : « ' + v + ' » n\'est pas reconnu. Valeurs possibles : ' + list.join(', ') + '.'); return def; }
        return v;
      },
      coords(o, path) {
        const lat = num(o.lat ?? o.latitude), lng = num(o.lng ?? o.longitude);
        delete o.latitude; delete o.longitude;
        if (Number.isNaN(lat) || Number.isNaN(lng) || (lat !== null && Math.abs(lat) > 90) || (lng !== null && Math.abs(lng) > 180)) {
          errors.push(path + ' : coordonnées invalides.'); o.lat = null; o.lng = null; return;
        }
        if (lat === null || lng === null) { delete o.lat; delete o.lng; } else { o.lat = lat; o.lng = lng; }
      },
      id(o, path, fallback) {
        if (typeof o.id === 'string' && o.id.trim()) { o.id = o.id.trim(); return; }
        if (o.id !== undefined && o.id !== null && typeof o.id !== 'string') o.id = String(o.id);
        else if (fallback) { o.id = fallback; warnings.push(path + ' : identifiant absent, « ' + fallback + ' » a été généré à partir du nom.'); }
        else errors.push(path + ' : il manque « id ».');
      },
      date(v, path) { if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) errors.push(path + ' : la date doit être au format AAAA-MM-JJ.'); }
    };
  }

  const txt = (o) => o == null ? '' : (typeof o === 'string' ? o : String(o.text || o.description || o.explanation || o.why || o.detail || o.note || ''));
  const pairs = (v) => {
    if (v == null || v === '') return undefined;
    const a = Array.isArray(v) ? v : [v];
    const out = a.map((x) => typeof x === 'string' ? { title: x, text: '' } : (x && typeof x === 'object' ? { title: String(x.title || x.name || x.dish || x.label || ''), text: txt(x) } : null)).filter((x) => x && (x.title || x.text));
    return out.length ? out : undefined;
  };
  const strList = (v) => {
    if (v == null || v === '') return undefined;
    const out = (Array.isArray(v) ? v : [v]).map((x) => typeof x === 'string' ? x : [x && (x.title || x.name), txt(x)].filter(Boolean).join(' : ')).filter(Boolean);
    return out.length ? out : undefined;
  };
  const setOrDrop = (o, k, v) => { if (v === undefined) delete o[k]; else o[k] = v; };
  const alias = (o, from, to) => { if (o[from] !== undefined) { if (o[to] === undefined || o[to] === null) o[to] = o[from]; delete o[from]; } };
  const CAT_ALIAS = { shrine: 'temple', neighborhood: 'district', neighbourhood: 'district', park: 'garden', landmark: 'district', meal: 'restaurant', observatory: 'architecture', viewpoint: 'architecture', shop: 'shopping', hotel: 'lodging', activity: 'experience' };
  const normSources = (v) => {
    if (v == null || v === '') return undefined;
    const src = (Array.isArray(v) ? v : [v]).map((x) => typeof x === 'string' ? (/^https?:/.test(x) ? { label: '', url: x } : { label: x, url: '' }) : (x && typeof x === 'object' ? { label: String(x.label || x.name || x.source || x.title || ''), url: String(x.url || x.link || '') } : null)).filter((x) => x && (x.url || x.label));
    return src.length ? src : undefined;
  };
  function normStop(s, dayId, path, c) {
    if (!s || typeof s !== 'object') { c.err(path + ' : étape invalide.'); return null; }
    s = Object.assign({}, s);
    if (!s.name && !s.id) { c.err(path + ' : il manque « name ».'); return null; }
    alias(s, 'japaneseName', 'nameJa'); alias(s, 'district', 'area'); alias(s, 'alternativeId', 'alt'); alias(s, 'hours', 'openingHours');
    if (s.category === 'meal' && !s.meal && !s.mealId) s.meal = /d[iî]ner|dinner/i.test(s.name || '') ? 'dinner' : 'lunch';
    if (CAT_ALIAS[s.category]) s.category = CAT_ALIAS[s.category];
    if (s.meal !== undefined) s.meal = c.enumOf(s.meal, ENUMS.meal, path + '.meal', undefined);
    if ('sources' in s) setOrDrop(s, 'sources', normSources(s.sources));
    if (s.durationMinutes === null) delete s.durationMinutes;
    c.id(s, path, s.name ? dayId + '-' + slug(s.name) : null);
    if (s.category !== undefined) s.category = c.enumOf(s.category, ENUMS.category, path + '.category', undefined);
    if (s.priority !== undefined) s.priority = c.enumOf(s.priority, ENUMS.priority, path + '.priority', 'recommended');
    if (s.travelMode !== undefined) s.travelMode = c.enumOf(s.travelMode, ENUMS.travelMode, path + '.travelMode', undefined);
    if ('lat' in s || 'lng' in s || 'latitude' in s || 'longitude' in s) c.coords(s, path);
    if (s.startTime && !/^\d{1,2}:\d{2}$/.test(s.startTime)) c.err(path + '.startTime : format attendu HH:MM.');
    if (s.culture) s.culture = normCulture(s.culture);
    if ('highlights' in s) setOrDrop(s, 'highlights', pairs(s.highlights));
    if ('practicalTips' in s) setOrDrop(s, 'practicalTips', strList(s.practicalTips));
    if (s.alternative && typeof s.alternative === 'object') s.alternative = { name: String(s.alternative.name || s.alternative.title || ''), text: txt(s.alternative), mapsQuery: s.alternative.mapsQuery };
    if (s.durationMinutes !== undefined && s.durationMinutes !== null && typeof s.durationMinutes !== 'number') { const n = parseInt(s.durationMinutes, 10); if (isNaN(n)) c.err(path + '.durationMinutes : un nombre de minutes est attendu.'); else s.durationMinutes = n; }
    return s;
  }
  function normCulture(cu) {
    const out = {};
    if (cu.brief) out.brief = String(cu.brief);
    let more = cu.more;
    if (typeof more === 'string') more = [{ title: '', text: more }];
    if (Array.isArray(more)) out.more = more.filter((m) => m && m.text).map((m) => ({ title: String(m.title || ''), text: String(m.text) }));
    return out;
  }
  function normResto(r, path, c, defaults) {
    if (!r || typeof r !== 'object') { c.err(path + ' : adresse invalide.'); return null; }
    r = Object.assign({}, defaults || {}, r);
    if (!r.name && !r.id) { c.err(path + ' : il manque « name ».'); return null; }
    alias(r, 'japaneseName', 'nameJa'); alias(r, 'district', 'area');
    if (r.status === 'proposed') r.status = 'to_discuss';
    if (r.priority !== undefined) { if (r.priority === 'preferred') r.preferred = true; delete r.priority; }
    if (r.budgetJPY && typeof r.budgetJPY === 'object') { const b = r.budgetJPY; r.budgetJPY = [b.min, b.max].filter((x) => x != null).join(' à ') || undefined; if (!r.budgetJPY) delete r.budgetJPY; }
    c.id(r, path, r.name ? 'resto-' + slug((r.city || '') + '-' + r.name) : null);
    if (r.status !== undefined) r.status = c.enumOf(r.status, ENUMS.restoStatus, path + '.status', 'to_discuss');
    if (r.level !== undefined) r.level = c.enumOf(r.level, ENUMS.level, path + '.level', undefined);
    if (r.kind !== undefined) r.kind = c.enumOf(r.kind, ENUMS.kind, path + '.kind', 'restaurant');
    if (r.meal !== undefined) r.meal = c.enumOf(r.meal, ENUMS.meal, path + '.meal', undefined);
    if (r.dayId !== undefined && r.dayId !== null) c.date(r.dayId, path + '.dayId');
    if ('lat' in r || 'lng' in r || 'latitude' in r || 'longitude' in r) c.coords(r, path);
    ['specialties', 'toOrder'].forEach((k) => { if (typeof r[k] === 'string') r[k] = [r[k]]; });
    if ('recommendedDishes' in r) setOrDrop(r, 'recommendedDishes', pairs(r.recommendedDishes));
    if ('practicalTips' in r) setOrDrop(r, 'practicalTips', strList(r.practicalTips));
    if (Array.isArray(r.ratings)) {
      const o = { others: [] };
      r.ratings.forEach((x) => {
        if (!x || typeof x !== 'object') return;
        const src = String(x.source || x.name || '').toLowerCase(), score = x.score ?? x.rating ?? x.value, count = x.count ?? x.reviews ?? x.reviewCount;
        if (x.verificationStatus && x.verificationStatus !== 'verified') o.note = 'Notes relevées lors de recherches antérieures, non revérifiées.';
        if (/google/.test(src)) o.google = { score, count }; else if (/tabelog/.test(src)) o.tabelog = { score, count };
        else o.others.push({ source: String(x.source || x.name || 'Source'), text: [score != null ? String(score) + (x.scale ? ' / ' + x.scale : '') : '', count != null ? count + ' avis' : '', txt(x)].filter(Boolean).join(' · ') });
      });
      r.ratings = o;
    }
    if ('sources' in r) {
      const src = (Array.isArray(r.sources) ? r.sources : [r.sources]).map((x) => typeof x === 'string' ? { label: '', url: x } : (x && typeof x === 'object' ? { label: String(x.label || x.name || x.source || x.title || ''), url: String(x.url || x.link || '') } : null)).filter((x) => x && (x.url || x.label));
      setOrDrop(r, 'sources', src.length ? src : undefined);
    }
    if (r.verificationStatus !== undefined) r.verificationStatus = c.enumOf(r.verificationStatus === 'partial' ? 'partially_verified' : r.verificationStatus, ENUMS.verification, path + '.verificationStatus', undefined);
    return r;
  }
  function normExp(e, path, c, defaults, lenient) {
    if (!e || typeof e !== 'object') { c.err(path + ' : expérience invalide.'); return null; }
    e = Object.assign({}, defaults || {}, e);
    if (!e.title) { c.err(path + ' : il manque « title ».'); return null; }
    if (!e.description) { const d = txt({ explanation: e.explanation, text: e.text }); if (d) e.description = d; }
    delete e.explanation; delete e.text; delete e.completed;
    if (!e.description && !lenient) c.err(path + ' (« ' + e.title + ' ») : il manque « description », la courte explication obligatoire.');
    c.id(e, path, 'exp-' + slug((e.stopId || e.dayId || e.city || '') + '-' + e.title));
    if (e.category !== undefined) e.category = c.enumOf(e.category, ENUMS.expCategory, path + '.category', undefined);
    return e;
  }

  const upsert = (list, item, merge) => {
    const i = list.findIndex((x) => x.id === item.id);
    if (i < 0) list.push(item); else list[i] = merge ? Object.assign({}, list[i], item) : item;
  };

  function applyDay(next, raw, patch, c, path, lenient) {
    if (!raw || typeof raw !== 'object') { c.err(path + ' : il manque l\'objet « day ».'); return; }
    const d = Object.assign({}, raw);
    if (!d.id && d.date) d.id = d.date;
    if (!d.date && d.id) d.date = d.id;
    c.date(d.date, path + '.date');
    if (d.id !== d.date) { c.warn(path + ' : l\'identifiant de la journée a été aligné sur sa date (' + d.date + ').'); d.id = d.date; }
    if (d.status !== undefined) d.status = c.enumOf(d.status, ENUMS.dayStatus, path + '.status', 'proposed');
    alias(d, 'districts', 'areas'); alias(d, 'generalTips', 'tips'); alias(d, 'eveningAlternatives', 'alternatives'); alias(d, 'futureRecommendations', 'later');
    if (d.verification && typeof d.verification === 'object') { if (d.verification.notes && !d.verificationNote) d.verificationNote = String(d.verification.notes); }
    delete d.verification; delete d.accommodation;
    if ('tips' in d) setOrDrop(d, 'tips', strList(d.tips));
    if (Array.isArray(d.alternatives)) d.alternatives = d.alternatives.filter((a) => a && (a.title || a.name)).map((a, i) => ({ id: String(a.id || 'alt-' + (i + 1)), title: String(a.title || a.name), description: txt(a), condition: a.condition ? String(a.condition) : undefined }));
    if (Array.isArray(d.later)) d.later = d.later.filter((a) => a && (a.name || a.title)).map((a) => ({ name: String(a.name || a.title), description: txt(a), reason: a.reason || a.reasonDeferred, suggestedDate: a.suggestedDate, mapsUrl: a.mapsUrl }));
    const mealTypes = {};
    (Array.isArray(d.meals) ? d.meals : []).forEach((m) => { if (m && m.id && ENUMS.meal.includes(m.type)) mealTypes[m.id] = m.type; });
    if (typeof d.areas === 'string') d.areas = [d.areas];
    const old = next.days.find((x) => x.id === d.id);
    if (patch && !old) c.warn(path + ' : la journée ' + d.id + ' n\'existait pas, elle est créée.');

    const stops = Array.isArray(d.stops) ? d.stops.map((s, i) => normStop(s, d.id, path + '.stops[' + i + ']', c)).filter(Boolean) : null;
    (stops || []).forEach((s) => { if (s.mealId) { if (!s.meal && mealTypes[s.mealId]) s.meal = mealTypes[s.mealId]; delete s.mealId; } });
    const exps = d.experiences, meals = d.meals, restos = d.restaurants, removeStops = d.removeStopIds;
    delete d.stops; delete d.experiences; delete d.meals; delete d.restaurants; delete d.removeStopIds; delete d.timezone;

    const merged = Object.assign({}, old || { stops: [] }, d);
    if (stops) {
      if (patch) { merged.stops = (old ? old.stops || [] : []).slice(); stops.forEach((s) => upsert(merged.stops, s, true)); }
      else merged.stops = stops.map((s) => { const o = old && (old.stops || []).find((x) => x.id === s.id); if (!o) return s;
        const keep = {}; if (o.culture && !s.culture) keep.culture = o.culture;
        if (typeof o.lat === 'number' && typeof s.lat !== 'number') { keep.lat = o.lat; keep.lng = o.lng; if (o.approx) keep.approx = true; }
        return Object.assign(keep, s); });
    } else merged.stops = old ? old.stops || [] : [];
    if (Array.isArray(removeStops)) merged.stops = merged.stops.filter((s) => !removeStops.includes(s.id));
    upsert(next.days, merged, false);

    (Array.isArray(exps) ? exps : []).forEach((e, i) => { const x = normExp(e, path + '.experiences[' + i + ']', c, e.stopId ? {} : { dayId: d.id }, lenient); if (x) upsert(next.experiences, x, true); });
    (Array.isArray(restos) ? restos : []).forEach((r, i) => { const x = normResto(r, path + '.restaurants[' + i + ']', c, { dayId: d.id, city: merged.city }); if (x) upsert(next.restaurants, x, true); });
    (Array.isArray(meals) ? meals : []).forEach((m, i) => {
      const type = c.enumOf(m && m.type, ENUMS.meal, path + '.meals[' + i + '].type', 'dinner');
      const options = (m && (m.restaurantOptions || m.options || m.restaurants)) || [];
      if (m && (m.note || m.condition)) merged.mealNotes = Object.assign({}, merged.mealNotes, { [type]: String(m.note || m.condition) });
      options.forEach((r, j) => {
        const p = path + '.meals[' + i + '].restaurantOptions[' + j + ']';
        if (typeof r === 'string') {
          const ex = next.restaurants.find((x) => x.id === r);
          if (ex) { ex.dayId = d.id; ex.meal = type; } else c.err(p + ' : l\'adresse « ' + r + ' » n\'existe pas encore. Fournis sa fiche complète.');
        } else { const x = normResto(Object.assign({}, r, { dayId: d.id, meal: type }), p, c, { city: merged.city }); if (x) upsert(next.restaurants, x, true); }
      });
    });
    (Array.isArray(meals) ? meals : []).forEach((m) => { const ex = m && m.preferredRestaurantId && next.restaurants.find((x) => x.id === m.preferredRestaurantId); if (ex) ex.preferred = true; });
    merged.stops.forEach((st) => { const ex = st.restaurantId && next.restaurants.find((x) => x.id === st.restaurantId); if (ex && !ex.meal) ex.meal = 'snack'; });
  }

  function applyOp(next, op, c, label) {
    const kind = c.enumOf(op.operation, ENUMS.operation, label + 'operation', null);
    if (!kind) { if (!op.operation) c.err(label + 'il manque « operation ».'); return; }
    if (op.tripId && next.trip && op.tripId !== next.trip.id) c.warn(label + 'tripId « ' + op.tripId + ' » différent du voyage en cours (' + next.trip.id + ').');
    const arr = (k) => Array.isArray(op[k]) ? op[k] : (op[k] ? [op[k]] : []);

    if (kind === 'replace_trip') {
      if (!Array.isArray(op.days)) { c.err(label + 'replace_trip demande la liste complète « days ».'); return; }
      if (op.trip) next.trip = op.trip;
      COLLECTIONS.forEach((k) => { if (k !== 'days') next[k] = Array.isArray(op[k]) ? clone(op[k]) : []; });
      next.days = [];
      op.days.forEach((d, i) => applyDay(next, d, false, c, label + 'days[' + i + ']', true));
      next.restaurants = next.restaurants.map((r, i) => normResto(r, label + 'restaurants[' + i + ']', c)).filter(Boolean);
      next.experiences = next.experiences.map((e, i) => normExp(e, label + 'experiences[' + i + ']', c, null, true)).filter(Boolean);
      if (op.state && typeof op.state === 'object') next.__state = op.state;
    }
    if (kind === 'upsert_day') applyDay(next, op.day, false, c, label + 'day');
    if (kind === 'patch_day') applyDay(next, op.day, true, c, label + 'day');
    if (kind === 'upsert_stops') {
      const day = next.days.find((d) => d.id === op.dayId);
      if (!day) { c.err(label + 'la journée « ' + op.dayId + ' » est introuvable.'); return; }
      day.stops = (day.stops || []).slice();
      arr('stops').concat(arr('stop')).forEach((s, i) => { const x = normStop(s, day.id, label + 'stops[' + i + ']', c); if (x) upsert(day.stops, x, true); });
    }
    if (kind === 'upsert_restaurants') arr('restaurants').forEach((r, i) => { const x = normResto(r, label + 'restaurants[' + i + ']', c); if (x) upsert(next.restaurants, x, true); });
    if (kind === 'upsert_experiences') arr('experiences').forEach((e, i) => { const x = normExp(e, label + 'experiences[' + i + ']', c); if (x) upsert(next.experiences, x, true); });
    if (kind === 'upsert_culture') arr('culture').forEach((cu, i) => {
      let found = null;
      for (const d of next.days) { const s = (d.stops || []).find((x) => x.id === cu.stopId); if (s) { found = s; break; } }
      if (!found) { c.err(label + 'culture[' + i + '] : l\'étape « ' + cu.stopId + ' » est introuvable.'); return; }
      found.culture = Object.assign({}, found.culture, normCulture(cu));
    });
    if (kind === 'upsert_logistics') ['stays', 'transports', 'reservations', 'info'].forEach((k) => arr(k).forEach((x, i) => {
      const o = Object.assign({}, x);
      c.id(o, label + k + '[' + i + ']', (o.name || o.title) ? k + '-' + slug(o.name || o.title) : null);
      if (k === 'stays') { if ('lat' in o || 'latitude' in o) c.coords(o, label + k + '[' + i + ']'); }
      if (o.id) upsert(next[k], o, true);
    }));
    if (kind === 'remove') {
      COLLECTIONS.forEach((k) => { const ids = arr(k); if (ids.length) next[k] = next[k].filter((x) => !ids.includes(x.id)); });
      const stopIds = arr('stops');
      if (stopIds.length) next.days.forEach((d) => { d.stops = (d.stops || []).filter((s) => !stopIds.includes(s.id)); });
    }
  }

  const LABELS = { days: 'Journées', stops: 'Étapes', restaurants: 'Adresses', experiences: 'Expériences', stays: 'Hébergements', transports: 'Trajets', reservations: 'Réservations', info: 'Infos pratiques' };
  const stable = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, key) => { o[key] = x[key]; return o; }, {}) : x);
  function diff(oldD, newD) {
    const out = [];
    const cmp = (key, a, b, name) => {
      const A = new Map(a.map((x) => [x.id, x])), B = new Map(b.map((x) => [x.id, x]));
      const added = [], changed = [], removed = [];
      B.forEach((v, id) => { if (!A.has(id)) added.push(name(v)); else if (stable(A.get(id)) !== stable(v)) changed.push(name(v)); });
      A.forEach((v, id) => { if (!B.has(id)) removed.push(name(v)); });
      if (added.length || changed.length || removed.length) out.push({ label: LABELS[key], added, changed, removed });
    };
    const nm = (x) => x.name || x.title || (x.from ? x.from + ' → ' + x.to : x.id);
    const flat = (d) => d.days.flatMap((day) => (day.stops || []).map((s) => Object.assign({ __d: day.id }, s)));
    const strip = (d) => d.days.map((x) => Object.assign({}, x, { stops: null }));
    cmp('days', strip(oldD), strip(newD), (x) => fmtDate(x.date, { day: 'numeric', month: 'short' }) + ' · ' + (x.title || x.city || ''));
    cmp('stops', flat(oldD), flat(newD), (x) => x.name + ' (' + fmtDate(x.__d, { day: 'numeric', month: 'short' }) + ')');
    ['restaurants', 'experiences', 'stays', 'transports', 'reservations', 'info'].forEach((k) => cmp(k, oldD[k] || [], newD[k] || [], nm));
    return out;
  }

  /* Prépare un import sans rien modifier : renvoie erreurs, avertissements et aperçu. */
  function planImport(text) {
    const errors = [], warnings = [], notes = [];
    let parsed;
    try { parsed = parseText(text); }
    catch (e) { return { ok: false, errors: ['Ce texte n\'est pas un JSON lisible (' + e.message + '). Copie le bloc complet, de la première accolade à la dernière.'], warnings, changes: [] }; }
    const ops = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.operations) ? parsed.operations : [parsed]);
    const next = clone(Store.data);
    const c = makeChecker(errors, warnings);
    let forceStatus = false;
    ops.forEach((op, i) => {
      const label = ops.length > 1 ? 'Opération ' + (i + 1) + ' · ' : '';
      if (!op || typeof op !== 'object') { errors.push(label + 'élément invalide.'); return; }
      if (op.schemaVersion && String(op.schemaVersion).split('.')[0] !== '1') errors.push(label + 'schemaVersion ' + op.schemaVersion + ' n\'est pas pris en charge (attendu : 1.x).');
      if (op.forceStatus) forceStatus = true;
      applyOp(next, op, c, label);
    });
    const incomingState = next.__state; delete next.__state;
    next.days.sort((a, b) => a.date < b.date ? -1 : 1);

    const kept = next.restaurants.filter((r) => Store.state.resto[r.id] && r.status && r.status !== Store.state.resto[r.id]);
    if (kept.length && !forceStatus) notes.push('Statut déjà choisi sur ce téléphone conservé pour : ' + kept.map((r) => r.name).join(', ') + '.');
    const doneExp = next.experiences.filter((e) => Store.state.exps[e.id]).length;
    const doneStops = Object.keys(Store.state.stops).length;
    if (doneExp || doneStops) notes.push('Vos coches sont conservées (' + doneExp + ' expérience(s), ' + doneStops + ' étape(s)).');
    if (incomingState) notes.push('Ce fichier contient aussi les coches et les statuts de l\'autre téléphone : ils seront fusionnés avec les vôtres.');

    const changes = errors.length ? [] : diff(Store.data, next);
    return { ok: !errors.length, errors, warnings, notes, changes, next, incomingState, forceStatus, opCount: ops.length, operations: ops.map((o) => o && o.operation).filter(Boolean) };
  }

  function commitImport(plan) {
    if (!plan.ok) return;
    Store.data = plan.next;
    const st = Store.state;
    if (plan.forceStatus) plan.next.restaurants.forEach((r) => { if (r.status) delete st.resto[r.id]; });
    if (plan.incomingState) {
      const inc = plan.incomingState;
      ['stops', 'exps', 'resto', 'order', 'alt'].forEach((k) => { st[k] = Object.assign({}, inc[k] || {}, st[k]); });
    }
    const n = plan.changes.reduce((a, g) => a + g.added.length + g.changed.length + g.removed.length, 0);
    st.history.unshift({ at: new Date().toISOString(), operations: plan.operations, changes: n });
    st.history = st.history.slice(0, 20);
    st.updatedAt = new Date().toISOString();
    Store.save();
  }

  function exportJSON(withState) {
    const d = Store.data;
    const out = { schemaVersion: '1.0', tripId: d.trip.id, operation: 'replace_trip', exportedAt: new Date().toISOString(), trip: d.trip };
    COLLECTIONS.forEach((k) => { out[k] = d[k]; });
    out.restaurants = d.restaurants.map((r) => Object.assign({}, r, { status: restoStatus(r) }));
    if (withState) { const s = Store.state; out.state = { stops: s.stops, exps: s.exps, resto: s.resto, order: s.order, alt: s.alt }; }
    return JSON.stringify(out, null, withState ? 0 : 1);
  }

  const pendingUpdates = () => (window.SEED_UPDATES || []).filter((u) => !Store.state.applied.includes(u.id));
  window.Core = { pendingUpdates, Store, ENUMS, todayJST, fmtDate, fmtStamp, dayById, sortedDays, currentDayId, stayFor, orderedStops, findStop, restoStatus, dayStatus, experiencesFor, restaurantsFor, mapsSearch, mapsDir, planImport, commitImport, exportJSON };
})();
