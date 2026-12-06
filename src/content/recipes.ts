export type RecipeMoment = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Recipe {
  id: string;
  name: string;
  moment: RecipeMoment;
  minutes: number;
  why: string;
  ingredients: string[];
  steps: string[];
}

/** Recettes simples, riches en fibres et en protéines, avec des féculents à index glycémique modéré. */
export const RECIPES: Recipe[] = [
  {
    id: 'omelette-epinards',
    name: 'Omelette épinards-feta et pain complet',
    moment: 'breakfast',
    minutes: 10,
    why: 'Protéines et légumes dès le matin : un réveil tout en douceur pour la glycémie.',
    ingredients: ['2 œufs', '1 poignée de jeunes pousses d\'épinards', '30 g de feta', '1 tranche de pain complet', 'Huile d\'olive, poivre'],
    steps: [
      'Fais tomber les épinards 1 min dans une poêle huilée.',
      'Verse les œufs battus, émiette la feta, laisse prendre 2 à 3 min.',
      'Sers avec la tranche de pain complet.',
    ],
  },
  {
    id: 'yaourt-grec',
    name: 'Yaourt grec, fruits rouges et noix',
    moment: 'breakfast',
    minutes: 3,
    why: 'Le yaourt nature et les noix ralentissent le sucre des fruits.',
    ingredients: ['1 yaourt grec nature', '1 poignée de fruits rouges', '1 poignée de noix', '1 c. à café de graines de chia'],
    steps: ['Verse le yaourt dans un bol.', 'Ajoute les fruits, les noix concassées et le chia.'],
  },
  {
    id: 'tartine-avocat',
    name: 'Tartine de seigle, avocat et œuf mollet',
    moment: 'breakfast',
    minutes: 10,
    why: 'Pain de seigle, bonnes graisses et protéines : rassasiant et stable.',
    ingredients: ['1 tranche de pain de seigle', '½ avocat', '1 œuf', 'Citron, sel, piment d\'Espelette'],
    steps: [
      'Plonge l\'œuf 6 min dans l\'eau bouillante, puis dans l\'eau froide.',
      'Écrase l\'avocat avec un filet de citron sur le pain grillé.',
      'Ajoute l\'œuf écalé coupé en deux et une pincée de piment.',
    ],
  },
  {
    id: 'salade-lentilles',
    name: 'Salade de lentilles, carottes et feta',
    moment: 'lunch',
    minutes: 15,
    why: 'Les lentilles apportent fibres et protéines : un féculent qui monte peu.',
    ingredients: ['150 g de lentilles cuites', '1 carotte râpée', '¼ d\'oignon rouge', '40 g de feta', 'Persil', 'Moutarde, vinaigre, huile de colza'],
    steps: [
      'Mélange lentilles, carotte, oignon émincé et persil.',
      'Fouette 1 c. à café de moutarde, 1 c. de vinaigre et 2 c. d\'huile.',
      'Assaisonne et émiette la feta par-dessus.',
    ],
  },
  {
    id: 'bowl-quinoa',
    name: 'Bowl quinoa, pois chiches rôtis et sauce yaourt',
    moment: 'lunch',
    minutes: 25,
    why: 'Beaucoup de légumes, des légumineuses et une petite part de céréales.',
    ingredients: ['60 g de quinoa (cru)', '½ boîte de pois chiches', '1 poignée de crudités (concombre, tomates, chou)', '2 c. à soupe de yaourt nature', 'Citron, cumin, huile d\'olive'],
    steps: [
      'Cuis le quinoa 12 min. Rôtis les pois chiches 15 min à 200 °C avec cumin et huile.',
      'Mélange yaourt, jus de citron, sel.',
      'Remplis le bol : moitié crudités, puis quinoa et pois chiches, nappe de sauce.',
    ],
  },
  {
    id: 'saumon-brocolis',
    name: 'Saumon au four, brocolis et riz basmati',
    moment: 'dinner',
    minutes: 25,
    why: 'Le basmati monte moins que le riz blanc classique, et les brocolis remplissent l\'assiette.',
    ingredients: ['1 pavé de saumon', '200 g de brocolis', '50 g de riz basmati (cru)', 'Citron, aneth, huile d\'olive'],
    steps: [
      'Enfourne le saumon 15 min à 180 °C avec citron et aneth.',
      'Cuis le riz et les brocolis à la vapeur.',
      'Sers en mettant les brocolis en premier dans l\'assiette… et dans la bouche !',
    ],
  },
  {
    id: 'poelee-poulet',
    name: 'Poêlée de poulet, courgettes et boulgour',
    moment: 'dinner',
    minutes: 20,
    why: 'Le boulgour est un féculent à index glycémique plutôt bas.',
    ingredients: ['120 g de blanc de poulet', '1 courgette', '½ poivron', '50 g de boulgour (cru)', 'Ail, herbes de Provence'],
    steps: [
      'Cuis le boulgour 10 min.',
      'Fais dorer le poulet en dés, ajoute courgette et poivron, puis ail et herbes.',
      'Mélange avec le boulgour.',
    ],
  },
  {
    id: 'soupe-pois',
    name: 'Soupe de légumes aux pois cassés',
    moment: 'dinner',
    minutes: 40,
    why: 'Une soupe épaisse et riche en fibres, qui cale sans faire grimper.',
    ingredients: ['80 g de pois cassés', '1 carotte', '1 poireau', '1 oignon', '1 l de bouillon de légumes'],
    steps: [
      'Fais revenir l\'oignon, ajoute légumes coupés, pois cassés et bouillon.',
      'Laisse mijoter 35 min, puis mixe.',
    ],
  },
  {
    id: 'pomme-amandes',
    name: 'Pomme et poignée d\'amandes',
    moment: 'snack',
    minutes: 1,
    why: 'Un fruit entier avec des oléagineux : un en-cas qui ne fait pas le yoyo.',
    ingredients: ['1 pomme', '1 petite poignée d\'amandes'],
    steps: ['Croque la pomme avec la peau, accompagnée des amandes.'],
  },
  {
    id: 'houmous-legumes',
    name: 'Houmous et bâtonnets de légumes',
    moment: 'snack',
    minutes: 5,
    why: 'Pois chiches et crudités : fibres et protéines pour tenir jusqu\'au repas.',
    ingredients: ['3 c. à soupe de houmous', 'Carotte, concombre, radis'],
    steps: ['Coupe les légumes en bâtonnets et trempe-les dans le houmous.'],
  },
];

export const RECIPE_NOTE =
  "Si tu comptes tes glucides (traitement par insuline), calcule-les avec tes outils habituels : ces recettes ne donnent volontairement pas de valeurs.";

/** Choisit une recette du moment indiqué, qui change chaque jour. */
export function recipeOfTheDay(moment: RecipeMoment | null, dayIndex: number): Recipe {
  const pool = moment ? RECIPES.filter((r) => r.moment === moment) : RECIPES;
  return pool[((dayIndex % pool.length) + pool.length) % pool.length];
}
