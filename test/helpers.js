// Shared fixtures: no test touches the network.
export const NOW = new Date('2026-12-15T15:20:00Z'); // 16:20:00 in Paris (UTC+1)

const record = (over) => ({
  numero_course_tripid: '1',
  date_du_jour: '2026-12-15',
  horaire_depart_theorique: '16:25:00',
  horaire_de_depart_reel: '16:27:10',
  nom_de_l_arret_stop_name: 'Caen-Rethel',
  destination_stop_headsign: 'HEROUVILLE St-Clair',
  ligne: 'T1',
  ...over,
});

export const RECORDS = [
  record({
    numero_course_tripid: '3',
    horaire_depart_theorique: '16:40:00',
    horaire_de_depart_reel: null,
    ligne: 'T3',
  }),
  record({ numero_course_tripid: '1' }),
  record({
    numero_course_tripid: '2',
    horaire_depart_theorique: '16:22:00',
    horaire_de_depart_reel: '16:22:00',
  }),
  record({
    numero_course_tripid: '0',
    horaire_depart_theorique: '16:10:00',
    horaire_de_depart_reel: '16:10:00',
  }),
  record({ numero_course_tripid: '9', nom_de_l_arret_stop_name: 'Caen-Rethelais' }),
];

export const mockFetch = (t, records = RECORDS) =>
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    status: 200,
    json: async () => ({ results: records }),
  }));
