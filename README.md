# GlucoPet 🩸

Un tamagotchi pour iPhone qui vit au rythme de ta glycémie (capteur Dexcom ONE+).

> ⚠️ GlucoPet est un jeu, **pas un dispositif médical**. Les alertes et toute décision de traitement
> passent par l'appli Dexcom officielle.

## État actuel

- ✅ **Données simulées** réalistes : repas, phénomène de l'aube, baisses, perte de signal. 4 scénarios
  (Bien équilibré, Journée type, Montagnes russes, Tendance basse).
- ✅ **Retard d'Apple Santé simulé** : l'appli Dexcom n'écrit dans Santé qu'avec **environ 3 h de retard**,
  la créature vit donc « dans le passé ». On peut couper ce retard dans les réglages.
- ✅ Créature animée avec 6 humeurs, jauges, XP et niveaux, série de bons jours, courbe sur 24 h.
- ✅ **Le carnet de Glouki** : remarques sur les 7 derniers jours (pics après les repas, valeurs basses ou
  hautes, variabilité, phénomène de l'aube, bravo), conseils généraux et idées de recettes. Les conseils sont
  adaptés à la réponse « Es-tu diabétique ? » posée au premier lancement.
- ✅ **Lecture Apple Santé** (HealthKit) : dans l'appli installée via TestFlight, Réglages → Apple Santé.
- ✅ **Compilation iPhone sans Mac** : GitHub Actions compile et envoie l'appli sur TestFlight.

## Règles du jeu

| Élément | Calcul |
|---|---|
| **Expression** | Selon la dernière mesure : bas → étourdi·e, haut → lourd·e et assoiffé·e, cible → content·e ou calme. Sans données récentes → endormi·e. |
| **Humeur** | % du temps dans la cible (70–180 mg/dL) sur les 6 dernières heures. |
| **Énergie** | Stabilité : coefficient de variation sur 24 h (≤ 20 % = 100, ≥ 45 % = 0). |
| **Santé** | % dans la cible sur 24 h, le temps sous la cible compte double (triple sous 54). |
| **XP** | +1 par mesure dans la cible, +2 entre 80 et 140. Chaque mesure n'est comptée qu'une fois. |
| **Série 🔥** | Jours complets consécutifs avec ≥ 70 % dans la cible. |

Toute la logique est dans `src/game/petEngine.ts`. Ce sont des fonctions pures, testées.

### Le carnet : règles de prudence
- **Seulement des analyses du passé** : avec ~3 h de retard, GlucoPet ne donne jamais de consigne « sur le
  moment ». Il renvoie vers l'appli Dexcom pour agir.
- **Seulement des conseils généraux** : ordre des aliments, fibres, féculents complets, marche après le repas…
  Ils sont sans danger, y compris sous insuline. Les conseils liés à l'activité rappellent de voir avec
  l'équipe soignante.
- **Jamais de dose, ni de quantité de sucre à prendre** : un test vérifie que ces textes n'en contiennent pas.
  Pour les valeurs basses, l'appli renvoie au protocole défini avec le médecin.
- Les recettes ne donnent volontairement pas de quantité de glucides.
- Le contenu se trouve dans `src/content/` (conseils et recettes) et la détection dans `src/game/insights.ts`.

## Styles graphiques

Réglages > Style. Six habillages, la créature et les données restent les mêmes :

| Style | En bref |
| --- | --- |
| Classique (par défaut) | Le style d'origine, goutte lisse. |
| A · Écran LCD | Console de poche des années 90 : 4 tons de vert, police VT323, jauges en blocs. |
| B · Pixel cosy | Paysage en pixels (de nuit quand Glouki dort), fenêtres façon RPG, jauges en cœurs. |
| C · Risographie | Deux encres (rose et bleu) décalées, papier crème avec du grain. |
| E · 3D low-poly | Goutte en facettes calculée en 3D, île flottante. |
| F · Voxel 3D | La grille pixel de Glouki extrudée en cubes, posée sur une île d'herbe. |

Les sprites pixel et voxel sont générés par du code (`src/pixel/`), pas par des images : une seule grille 20 × 20 par
expression sert aux styles LCD, cosy et voxel.

## Lancer l'appli

Pour développer (données simulées), il faut un ordinateur (Mac, Windows ou Linux) avec Node.js et
l'appli **Expo Go** sur l'iPhone. Apple Santé ne marche que dans l'appli compilée (voir plus bas).

```bash
cd glucopet
npm install
npx expo start      # scanne le QR code avec l'appareil photo de l'iPhone
npm test            # tests du moteur de jeu et du simulateur
npm run typecheck
npx expo start --web  # version navigateur
```

## Architecture

```
App.tsx                      écran principal
src/data/types.ts            GlucoseReading + interface GlucoseSource
src/data/simulatedSource.ts  simulateur (déterministe : le passé ne change pas)
src/data/appleHealth.ios.ts  lecture Apple Santé (HealthKit) ; appleHealth.ts = version web/Android vide
src/game/petEngine.ts        règles du jeu (humeur, énergie, XP, expressions…)
src/state/usePet.ts          relie source + moteur + sauvegarde locale
src/components/              Pet (SVG animé), GlucoseChart, StatBar, SettingsSheet
```

Le reste de l'appli ne connaît que l'interface `GlucoseSource`. `makeSource()` (`src/state/usePet.ts`)
choisit la source selon les réglages.

```
.github/workflows/ci.yml              tests à chaque push
.github/workflows/apple-setup.yml     configuration Apple (une fois)
.github/workflows/ios-testflight.yml  compilation iOS + envoi TestFlight
scripts/apple-setup.mjs               appels à l'API App Store Connect
fastlane/Fastfile                     signature, compilation, envoi
app.config.js                         identifiant et numéro de build depuis GitHub
```

## Compiler pour iPhone (sans Mac)

Tout se passe dans le navigateur (ça marche depuis l'iPhone). GitHub compile sur un Mac dans le cloud et
envoie l'appli sur **TestFlight**. Les minutes de compilation macOS sont gratuites quand le dépôt est
**public**.

### 1. Clé API App Store Connect (une fois)
1. [App Store Connect](https://appstoreconnect.apple.com) → **Utilisateurs et accès** → **Intégrations** →
   **API App Store Connect** → **Clés d'équipe** → **+**, accès **Admin**.
2. Note le **Key ID** et l'**Issuer ID** (en haut de la page).
3. Télécharge la clé `AuthKey_XXXX.p8`. On ne peut la télécharger qu'une fois ! Sur iPhone, elle arrive dans
   *Fichiers → Téléchargements*. Renomme-la en `.txt` pour l'ouvrir, puis copie tout son contenu.

### 2. Jeton GitHub pour enregistrer le certificat (une fois)
github.com → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** →
**Generate new token** :
- *Repository access* : **Only select repositories** → ce dépôt ;
- *Permissions* → **Secrets** : **Read and write** ;
- une expiration courte (7 jours) suffit : il ne sert qu'à l'étape 4.

### 3. Secrets et variable du dépôt
Dépôt → **Settings** → **Secrets and variables** → **Actions** :

| Onglet | Nom | Valeur |
|---|---|---|
| Secrets | `ASC_KEY_ID` | le Key ID |
| Secrets | `ASC_ISSUER_ID` | l'Issuer ID |
| Secrets | `ASC_KEY_P8` | tout le contenu du fichier `.p8` |
| Secrets | `GH_SECRETS_TOKEN` | le jeton de l'étape 2 |
| Variables | `IOS_BUNDLE_ID` | un identifiant unique, ex. `com.tonprenom.glucopet` |

### 4. Configuration Apple automatique (une fois)
Onglet **Actions** → **Configuration Apple (une seule fois)** → **Run workflow**. Ce workflow :
- enregistre l'identifiant de l'appli et active **HealthKit** ;
- crée un certificat de distribution et le range dans les secrets du dépôt (`IOS_DIST_*`).

### 5. Créer la fiche de l'appli (une fois)
App Store Connect → **Apps** → **+** → **Nouvelle app** : plateforme iOS, un nom (s'il est déjà pris sur
l'App Store, ajoute un mot), langue Français, l'identifiant choisi à l'étape 3, SKU `glucopet`.

### 6. Compiler et installer
1. **Actions** → **iOS → TestFlight** → **Run workflow** (≈ 20–30 min). Pousser un tag `v1.0.1` le lance aussi.
2. App Store Connect → ton appli → **TestFlight** : crée un groupe de **test interne** et ajoute-toi.
3. Installe l'appli **TestFlight** sur l'iPhone. GlucoPet y apparaît après le traitement par Apple
   (souvent 5 à 15 min).
4. Dans l'appli **Dexcom ONE+**, active le partage de la glycémie vers **Santé**. Dans **GlucoPet** :
   Réglages → **Apple Santé (Dexcom ONE+)** → autorise « Glycémie ».

### En cas de souci
- Le workflow s'arrête au début avec « Configuration incomplète » : un secret ou la variable manque (son nom
  est indiqué).
- « limite de certificats » : révoque un ancien certificat *Distribution* sur developer.apple.com →
  Certificates, puis relance l'étape 4.
- Aucune mesure dans GlucoPet : Réglages iPhone → **Santé** → **Accès aux données et appareils** →
  GlucoPet → active **Glycémie**. Les mesures arrivent avec environ 3 h de retard.

### Sécurité
- Les secrets sont chiffrés par GitHub et jamais affichés dans les journaux.
- Les workflows qui utilisent les secrets ne se lancent qu'à la main ou par un tag. Seules les personnes avec
  un droit d'écriture peuvent le faire, et les *pull requests* venant d'autres comptes n'y ont pas accès.
- Ne colle jamais la clé `.p8` dans un fichier du dépôt ni dans une issue.
