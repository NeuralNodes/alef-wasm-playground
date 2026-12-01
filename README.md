# ALEF SMI + Merlin WASM Playground

Interactieve browser-playground en Proof of Concept voor het **client-side uitvoeren, inspecteren en testen van ALEF / RegelSpraak-modellen in WebAssembly (`wasm-gc`)**, direct gekoppeld aan de **SMI JSON-representatie** (`modelNaarJson`).

> **Geen backend, geen JVM, geen build nodig om de demo te draaien:** een gecompileerde TeaVM `0.17.0` `wasm-gc` bundel (`spa/wasm/merlin.wasm`, 731 KB / 284 KB gzipped met 7 echte ALEF-modellen) en een echte SMI-export (`samples/smi_SMI_ALEF_Testen.json`, 103 rootnodes + 46 `TestSet`s) zijn direct meegeleverd.

---

## Live demo / Snel starten

### Optie 1 — Lokaal starten (0 dependencies, alleen Python 3)

```bash
git clone git@github.com:NeuralNodes/alef-wasm-playground.git
cd alef-wasm-playground
python3 serve.py --port 8780
```

Open daarna **[http://127.0.0.1:8780/](http://127.0.0.1:8780/)** in een moderne browser met WebAssembly GC-ondersteuning (**Chrome / Edge 119+**, **Firefox 120+**, **Safari 18.2+**).

### Optie 2 — GitHub Pages (statische hosting)

Zet in GitHub onder **Settings → Pages** de source op **`Deploy from a branch` → `main` → `/ (root)`**. De root `index.html` verwijst direct door naar `spa/`, waar alle paden (`./wasm/...`, `../samples/...`) relatief worden opgelost.

---

## Wat kun je in de playground uitproberen?

### 1. SMI Viewer (`SMI Viewer`-tab)
- **Volledige weergave van ALEF SMI JSON** (`ObjectModel`, `ObjectType`, `FeitType`, `Regelgroep`, `RegelgroepBundel`, `Beslistabel`, `Parameterset`, `Dagsoort`, `Service`, berichtmappings en `TestSet`s).
- **Linguïstische regelweergave:** rendert `linguistics.template` inclusief geneste `{{o0:... {{t0:...}} ...}}` markers met klikbare kruisverwijzingen naar attributen, parameters, objecttypen en dagsoorten.
- **Service-scope filter:** beperk het model met één klik tot de forward-sluiting van één `Service` (bijv. `werkdagenservice`).
- **Context & Back-references:** zie in het rechterpaneel waar elk concept wordt gebruikt (*"Gebruikt door"*) en kopieer elke `smi_key` met één klik.
- **Eigen SMI laden:** sleep een willekeurig `smi_*.json` bestand op het venster of gebruik **Laad SMI JSON**.

### 2. Unit-Test & Lazy Debug Runner (`Unit-Test & Debug Runner`-tab)
Draait de echte **Merlin Java-rekenengine** gecompileerd naar **TeaVM `wasm-gc`** in een geïsoleerde **Web Worker** — volledig op basis van **SMI-keys** (zonder SOAP/REST/Jackson/Jakarta):

- **MPS-gegenereerde `TestSet`s direct uitvoeren:** laad bijv. `WerkdagenTest` (uit `samples/smi_SMI_ALEF_Testen.json`) en draai de unit-tests live in de browser.
- **7 ingebouwde WASM-scenario's** die de volledige breedte van tijdloze ALEF/Merlin-constructies bewijzen:
  1. **Werkdagen & Dagsoorten** (`RegelsMetDagsoorten`) — datumrekenen, dagsoorten (`werkdag`, `feestdag`, `Bevrijdingsdag`), parametersets & consistentieregels.
  2. **Meervoudige objecten, rollen & `ObjectCreatie`** (`TestModel 1` — `Persoon` ↔ `Reis`) — bidirectionele `MFactType`-rollen, `MCreationRule` en enumeraties (`StringToEnumReader`).
  3. **Geneste objectcreatie & aggregaties** (`TestModel 2`) — ketens van gecreëerde objecten en rollen volgen in de live inspector.
  4. **Consistentiecontrole** (`Huis`) — `MConsistencyRule` en live `getViolations()`.
  5. **Kenmerken & tellingen** (`SamengesteldeCondities`) — `MKenmerkKey` en `Count`-expressies.
  6. **Beslistabellen** (`Beslistabellen_Test.ALEF2112`) — `beslistabelspraak` uitvoering.
  7. **Verdelingsregels** (`VerdelingMeerdereSnoeppotten`) — `MDistributionRule` en `Verdeling`.
- **Live Lazy Debug Inspector:** inspecteer per object welke attributen `input`, `created`, `not_evaluated` of `evaluated` zijn, en evalueer afzonderlijke attributen, kenmerken of rollen *on-demand* zonder het hele universum door te rekenen.
- **WASM Protocol Inspector:** bekijk rechts elke JSON-request, response en uitvoertijd (typisch `< 1–5 ms` per call) in real time.

---

## Architectuur in vogelvlucht

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Browser (SPA — vanilla ES modules, 0 npm dependencies)                  │
│                                                                         │
│  SMI Viewer  ◄── smi_key ──►  Unit-Test & Lazy Debug Runner             │
│       │                                  │                              │
│       │ (samples/smi_*.json)             │ postMessage (JSON)           │
│       ▼                                  ▼                              │
│  smi-index.js                 Web Worker (merlin-worker.js)             │
│  smi-renderer.js                         │ @JSExport (JSON in/out)      │
│                                          ▼                              │
│                            TeaVM 0.17.0 wasm-gc (merlin.wasm)           │
│                            ├─ MerlinSessionManager + SmiModelRegistry   │
│                            ├─ Ongewijzigde alefRuntime + merlin JARs    │
│                            └─ Gegenereerde ALEF-regels (TC/ReGr/ReCo/…) │
└─────────────────────────────────────────────────────────────────────────┘
```

### Belangrijkste ontwerpprincipes
- **SMI-key als enige koppelvlak:** objecttypen, attributen, kenmerken, rollen, feittypen, regelgroepen en parametersets worden overal geïdentificeerd via hun stabiele SMI-key (`modelUUID_modelNaam__nodeId`), niet via gegenereerde Java-klassennamen.
- **Zero wijzigingen aan `merlin` & `alefRuntime`:** de bestaande Merlin- en ALEF-runtime-JARs blijven ongewijzigd; de WASM-laag zit eromheen via een kleine, JSON-gebaseerde `MerlinSessionManager` + `SmiModelRegistry`.
- **Stateful `MerlinSession` Web Worker API:**
  `getCapabilities`, `createSession`, `checkExpectations`, `listObjects`, `inspectObject`, `inspectAttribute`, `inspectFeature`, `inspectRole`, `checkConsistency`, `getViolations`, `disposeSession`.

---

## Mapstructuur

| Pad | Beschrijving |
| :--- | :--- |
| `index.html` | Redirect naar `./spa/` voor directe GitHub Pages-hosting |
| `serve.py` | Zero-dependency Python HTTP-server met `application/wasm` MIME-type, COOP/COEP-headers en `Cache-Control: no-store` |
| `spa/` | Vanilla JS/HTML/CSS 3-pane SPA (`smi-index.js`, `smi-renderer.js`, `merlin-client.js`, `merlin-worker.js`, `test-runner-ui.js`, `app.js`) |
| `spa/wasm/` | Kant-en-klare gecompileerde TeaVM `0.17.0` `wasm-gc` demo-bundel (`merlin.wasm` + `merlin.wasm-runtime.js`) |
| `samples/` | Echte MPS `modelNaarJson` SMI-export (`smi_SMI_ALEF_Testen.json`) met 103 rootnodes en 46 `TestSet`s |
| `poc-merlin-wasm/` | Standalone Maven + TeaVM `0.17.0` PoC-project waarmee de 7-modellen demo-`.wasm` is gebouwd |

---

## Eigen TeaVM WASM-bundel bouwen (optioneel)

De demo in `spa/wasm/` werkt direct zonder te bouwen. Wil je de `poc-merlin-wasm`-bundel zelf opnieuw compileren (vereist Java 17+, Maven 3.9+, en de lokale ALEF-artefacten `alefRuntime`, `merlin` en `merlin-wasm` in `~/.m2`):

```bash
cd poc-merlin-wasm
mvn -B package
cp target/wasm/merlin.wasm target/wasm/merlin.wasm-runtime.js ../spa/wasm/
```

Je kunt ook iedere andere door MPS (`merlinWasm`) gegenereerde `merlin.wasm` + `merlin.wasm-runtime.js` in `spa/wasm/` plaatsen (of via de WASM-balk in de UI laden).
