# Architettura attuale

## Stack e avvio

- React 18 e TypeScript, build Vite; Tailwind CSS e Lucide React per la UI.
- `src/main.tsx` inizializza IndexedDB/migrazioni e dati statici, quindi monta `src/App.tsx`.
- `src/App.tsx` compone i provider, la navigazione principale e le schermate Oggi, Vasca, Squadra e Altro.

## Aree applicative

- `src/components/`: schermate e componenti UI; Vasca integra hub, Cronometro e Regia corsie.
- `src/domain/`: regole di dominio pure per atleti, piano, serie, tempi, corsie, calcoli e validazioni; i componenti le consumano senza duplicarne i modelli.
- `src/data/`: `AppContext`, storage, IndexedDB, migrazioni, backup e sincronizzazione.
- `src/lib/` e `src/hooks/`: sessione Vasca, navigazione indietro e logica riutilizzabile della UI.
- `public/data/`: record e regolamenti caricati localmente per l'uso offline.

## Persistenza e dati

- `FINPStorage` espone l'accesso sincrono alla cache gestita da `kvStore`; IndexedDB è il backend dei dati applicativi.
- Le chiavi leggere di preferenze restano in LocalStorage; la migrazione legacy è gestita da `src/data/migrations.ts`.
- Schede e backup mantengono i modelli correnti definiti in `src/types/` e validati da `src/data/backupValidate.ts`.

## Qualità e Android

- Test: Vitest (`src/**/*.test.ts(x)`); controlli statici: TypeScript ed ESLint.
- Gli script `scripts/qa/` forniscono verifiche di confinamento, rendering e asset; `scripts/build-android.mjs` azzera le variabili Firebase prima della sincronizzazione degli asset WebView.
- Le build Android sono gestite da Gradle; i controlli QA non devono usare ADB al di fuori della whitelist prevista.
