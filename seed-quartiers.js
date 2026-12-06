/* Quartiers affichés dans le bandeau du jour : la maille des guides (grands quartiers), pas chaque rue. */
(function () {
  const Q = { '2026-12-06': ['Harajuku', 'Omotesandō', 'Shibuya'], '2026-12-07': ['Tsukiji', 'Asakusa'], '2026-12-08': ['Yanaka', 'Ueno', 'Akihabara'],
    '2026-12-09': ['Parc de la Paix'], '2026-12-16': ['Nakameguro', 'Daikanyama', 'Ebisu'], '2026-12-17': ['Marunouchi', 'Ginza', 'Roppongi'] };
  const ops = Object.keys(Q).map((id) => ({ operation: 'patch_day', day: { id, date: id, areas: Q[id] } }));
  window.SEED_OPS = (window.SEED_OPS || []).concat(ops);
  window.SEED_UPDATES = (window.SEED_UPDATES || []).concat([{ id: 'quartiers-1', label: 'Quartiers du jour affichés dans le bandeau', ops }]);
})();
