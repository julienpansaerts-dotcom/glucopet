/**
 * Conseils généraux, sans danger, y compris pour les personnes sous insuline.
 * Ils reprennent des recommandations largement partagées (Fédération Française
 * des Diabétiques, Assurance Maladie, American Diabetes Association) et ne
 * remplacent jamais l'avis d'un professionnel de santé.
 */
import type { DiabetesStatus } from '../game/insights';

export interface Tip {
  id: string;
  title: string;
  text: string;
  /** Précision ajoutée pour les personnes sous insuline. */
  insulinNote?: string;
}

export const TIPS: Record<string, Tip> = {
  foodOrder: {
    id: 'foodOrder',
    title: "Commencer par les légumes",
    text: "Manger d'abord les légumes et les protéines, puis les féculents en fin de repas, aide souvent à limiter le pic qui suit.",
  },
  pairCarbs: {
    id: 'pairCarbs',
    title: 'Ne jamais laisser un féculent tout seul',
    text: 'Associe pain, pâtes ou riz à des fibres (légumes, légumineuses), des protéines ou un peu de bonnes graisses : le sucre passe plus doucement dans le sang.',
  },
  wholeGrains: {
    id: 'wholeGrains',
    title: 'Féculents complets et légumineuses',
    text: "Pain complet ou de seigle, riz basmati, pâtes al dente, lentilles, pois chiches : ils font en général moins monter que le pain blanc, la purée ou les céréales sucrées.",
  },
  drinks: {
    id: 'drinks',
    title: "L'eau plutôt que les jus",
    text: "Jus de fruits et sodas font monter très vite, même « sans sucres ajoutés ». Un fruit entier, avec ses fibres, est une meilleure option.",
  },
  walkAfterMeal: {
    id: 'walkAfterMeal',
    title: 'Une petite marche après manger',
    text: "10 à 15 minutes de marche après le repas aident les muscles à utiliser le sucre et adoucissent la courbe.",
    insulinNote: "Sous insuline, l'activité peut faire baisser la glycémie : vois avec ton équipe soignante comment l'adapter.",
  },
  savoryBreakfast: {
    id: 'savoryBreakfast',
    title: 'Un petit-déjeuner plus salé',
    text: "Œufs, fromage, yaourt nature, pain complet : un petit-déjeuner riche en protéines fait souvent moins monter que céréales, viennoiseries ou confiture.",
  },
  regularMeals: {
    id: 'regularMeals',
    title: 'Des repas réguliers',
    text: "Manger à heures à peu près fixes, sans sauter de repas ni grignoter en continu, aide la glycémie à rester plus stable.",
    insulinNote: "Sous insuline, garde le lien entre tes repas et ton traitement tel que défini avec ton équipe soignante.",
  },
  sleep: {
    id: 'sleep',
    title: 'Le sommeil compte aussi',
    text: "Une nuit courte ou agitée et le stress peuvent faire monter la glycémie le lendemain. Rien d'anormal : c'est bon à savoir pour lire ta courbe.",
  },
  dawn: {
    id: 'dawn',
    title: "Le phénomène de l'aube",
    text: "En fin de nuit, le corps libère des hormones qui font un peu monter la glycémie au réveil. C'est un phénomène normal et fréquent.",
  },
  keepGoing: {
    id: 'keepGoing',
    title: 'Continue comme ça',
    text: "Tes habitudes actuelles réussissent bien à ta glycémie. Glouki te dit merci !",
  },
};

/** Texte sur les valeurs basses, adapté à la situation (jamais une consigne de traitement). */
export function lowsAdvice(status: DiabetesStatus, night: boolean): string {
  const delay =
    "GlucoPet voit les mesures avec environ 3 h de retard : pour agir sur le moment, fie-toi toujours à l'appli Dexcom.";
  if (status === 'none') {
    return [
      "Sans diabète, des valeurs basses ponctuelles sur un capteur sont fréquentes : souvent de « fausses basses » quand on dort appuyé sur le capteur, ou dans les heures qui suivent sa pose.",
      "Si tu as ressenti des signes (sueurs, tremblements, faim soudaine, vertiges) et que ça se répète, parles-en à un médecin.",
      delay,
    ].join(' ');
  }
  const base =
    status === 'unspecified'
      ? "Si tu es diabétique, suis le protocole de resucrage défini avec ton équipe soignante. Sinon, des basses ponctuelles sur un capteur sont souvent de « fausses basses » (capteur comprimé pendant le sommeil)."
      : 'Suis le protocole de resucrage défini avec ton équipe soignante.';
  const share = night
    ? 'Les basses de la nuit sont à signaler à ton équipe soignante.'
    : 'Note ce qui s\'est passé avant (repas, activité, traitement) pour en parler à ta prochaine consultation.';
  return [base, share, delay].join(' ');
}

/** Texte sur les valeurs hautes répétées. */
export function highsAdvice(status: DiabetesStatus): string {
  if (status === 'none') {
    return "Sans diabète, passer souvent au-dessus de 180 mg/dL n'est pas habituel. Ça vaut le coup d'en parler à ton médecin : une simple prise de sang permet de faire le point.";
  }
  if (status === 'unspecified') {
    return "Si ça se répète, parles-en à ton médecin ou à ton équipe soignante, avec les moments concernés.";
  }
  return 'Note les moments concernés et partage-les avec ton équipe soignante.';
}
