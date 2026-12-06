// Complète app.json avec ce qui dépend de l'environnement de compilation (GitHub Actions).
module.exports = ({ config }) => ({
  ...config,
  ios: {
    ...config.ios,
    // Identifiant unique de l'appli chez Apple : variable IOS_BUNDLE_ID du dépôt GitHub.
    bundleIdentifier: process.env.IOS_BUNDLE_ID || config.ios.bundleIdentifier,
    // Chaque envoi sur TestFlight doit avoir un numéro de build plus grand.
    buildNumber: process.env.BUILD_NUMBER || config.ios.buildNumber || '1',
  },
});
