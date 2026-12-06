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
- ⏳ **Lecture Apple Santé** : prochaine étape (voir plus bas).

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

## Lancer l'appli

Il faut un ordinateur (Mac, Windows ou Linux) avec Node.js, et l'appli **Expo Go** sur l'iPhone.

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
src/game/petEngine.ts        règles du jeu (humeur, énergie, XP, expressions…)
src/state/usePet.ts          relie source + moteur + sauvegarde locale
src/components/              Pet (SVG animé), GlucoseChart, StatBar, SettingsSheet
```

Le reste de l'appli ne connaît que l'interface `GlucoseSource`. Pour passer aux vraies données, il suffit
d'en écrire une seconde implémentation et de la renvoyer dans `makeSource()` (`src/state/usePet.ts`).

## Prochaine étape : Apple Santé

1. Dans l'appli Dexcom ONE+ : activer le partage vers **Santé** (Glycémie).
2. Ajouter une bibliothèque HealthKit compatible Expo (par ex. `@kingstinct/react-native-healthkit`) et son
   *config plugin* dans `app.json`, avec le texte d'autorisation `NSHealthShareUsageDescription`.
3. Écrire `AppleHealthGlucoseSource` : lecture des échantillons `bloodGlucose` en mg/dL, `delayMinutes = 180`.
4. HealthKit n'est **pas disponible dans Expo Go**. Il faut un *development build* installé sur l'iPhone
   (`npx eas-cli build --profile development --platform ios`), ce qui demande un compte Apple Developer.
