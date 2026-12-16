/** « Comment lire ce graphique » : le même texte partout où le graphique apparaît. */
export const LIRE = {
  courbe: [
    'En bas, il y a les années. Le temps va de gauche à droite.',
    'À gauche, il y a les sommes. Plus la ligne est haute, plus la somme est grande.',
    'La ligne monte : le placement gagne de la valeur.',
    'La ligne descend : le placement perd de la valeur.',
    'Touchez la courbe pour lire une somme.',
  ],
  baisses: [
    'La ligne du haut est à 0. Elle veut dire : le placement est à son plus haut.',
    'La ligne descend : le placement vaut moins que son plus haut.',
    'Plus la ligne est basse, plus la perte est grande.',
    'La ligne revient à 0 : la perte est effacée.',
  ],
  chandeliers: [
    'Chaque bougie est une période : une semaine, 3 mois ou un an.',
    'Le gros rectangle va du prix du début au prix de la fin.',
    'Vert : le prix a monté. Rouge : le prix a baissé.',
    'Le trait fin montre le prix le plus haut et le prix le plus bas.',
    'Touchez une bougie pour lire ses 4 prix.',
    'Les bougies montrent le passé. Elles ne disent pas ce qui va arriver.',
  ],
  log: [
    'Les nombres de gauche ne montent pas de façon régulière : 100, 200, 500, 1 000.',
    'Une même hauteur veut dire : la somme est multipliée par le même nombre.',
    'Passer de 100 à 200 prend la même hauteur que passer de 500 à 1 000.',
    'Les anciennes baisses se voient mieux. Les gains récents paraissent plus petits.',
  ],
  change: [
    'En bas, il y a les années. Le temps va de gauche à droite.',
    'À gauche, il y a le prix de 1 €, en dollars.',
    'La ligne monte : 1 € achète plus de dollars.',
    'La ligne descend : 1 € achète moins de dollars. Le dollar vaut plus cher.',
    'Touchez la courbe pour lire un prix.',
  ],
} as const;
export type Lecture = keyof typeof LIRE;
