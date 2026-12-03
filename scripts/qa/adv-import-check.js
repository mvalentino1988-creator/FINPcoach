// Test avversari su FINPStorage.importBackup (validation layer).
// Richiede pagina app caricata via CDP. Ritorna JSON dei risultati.
(async () => {
  const S = window.__FINP_STORAGE;
  if (!S) return JSON.stringify({ errore: 'no __FINP_STORAGE' });
  const atleta = (id, extra = {}) => ({ id, nome: 'N' + id, cognome: 'C' + id, ...extra });
  const casi = {
    troncato: '{"version":"1.1","atleti":[{"id":1,',
    non_json: 'questo non e json',
    tipi_sbagliati: JSON.stringify({ version: '1.1', atleti: 'non-un-array', tempi: { a: 1 } }),
    numeri_enormi: JSON.stringify({ version: '1.1', atleti: [atleta(1), atleta(2)], tempi: [{ id: 1, atletaId: 1, data: '2026-01-01', distanzaMetri: 1e400, centesimi: -5 }] }),
    id_negativo: JSON.stringify({ version: '1.1', atleti: [atleta(-3), atleta(0), atleta(1.5)] }),
    id_duplicati: JSON.stringify({ version: '1.1', atleti: [atleta(1), atleta(1), atleta(2)] }),
    orfani: JSON.stringify({ version: '1.1', atleti: [atleta(1)], tempi: [{ id: 1, atletaId: 99999, data: '2026-01-01', distanzaMetri: 50, centesimi: 3000 }], logSedute: [{ id: 1, atletaId: 88888, data: '2026-01-01', presente: true, durataMin: 10, metriEffettivi: 100 }] }),
    versione_futura: JSON.stringify({ version: '9.9', atleti: [atleta(1)] }),
    versione_ignota: JSON.stringify({ version: '0.5', atleti: [atleta(1)] }),
    date_futuro_e_borde: JSON.stringify({ version: '1.1', atleti: [atleta(1, { dataNascita: '2999-12-31' }), atleta(2, { dataNascita: '1900-01-01' })], assenze: [{ id: 1, atletaId: 1, dal: '2026-02-30', al: '2026-13-40' }] }),
    campi_extra_e_vuoti: JSON.stringify({ version: '1.1', atleti: [], 'x<script>': 1, evil: '"><img src=x onerror=alert(1)>' }),
    nan_letterale: '{"version":"1.1","atleti":[{"id":NaN}]}',
    oggetto_al_posto_array: JSON.stringify([1, 2, 3]),
    null_sezioni: JSON.stringify({ version: '1.1', atleti: null, tempi: null, logSedute: null }),
  };
  const out = {};
  for (const [nome, json] of Object.entries(casi)) {
    try {
      const r = S.importBackup(json);
      out[nome] = { ok: r.ok, errors: (r.errors || []).slice(0, 3), nErr: (r.errors || []).length, nWarn: (r.warnings || []).length, warn0: (r.warnings || [])[0]?.slice(0, 80) };
    } catch (e) {
      out[nome] = { ok: false, errore: String(e).slice(0, 120) };
    }
  }
  return JSON.stringify(out, null, 1);
})()
