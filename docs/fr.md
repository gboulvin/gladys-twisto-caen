# Twisto Caen

Prochains départs de tram et de bus Twisto à Caen

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Twisto Caen** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** de l'intégration :

- **Nom de l'arrêt** : l'arrêt tel qu'écrit dans l'[open data Twisto](https://data.twisto.fr/explore/dataset/horaires-tr/) (commune, tiret, arrêt), ex. `Caen-Rethel`. Le bouton **Tester l'arrêt** le vérifie.
- **Ligne** (facultatif) : ne garder qu'une ligne, ex. `T1`.
- **Seuil « départ imminent »** : minutes avant le départ où le déclencheur de scène part (5 par défaut).
- **Intervalle de rafraîchissement** : secondes entre deux lectures (120 par défaut, une minute minimum).

## Utilisation

Dans l'onglet Découverte, ajoutez l'appareil **Twisto - <arrêt>**. Il expose les minutes restantes avant le prochain départ et le suivant, ainsi qu'un texte avec la ligne et la destination du prochain. Les données viennent du portail open data gratuit de Twisto : ni compte ni clé d'API, seulement un accès à internet (cloud). Le service couvre Caen (France).

## Scènes et tableaux de bord

- **Déclencheur** _Départ imminent_ : part une fois par tram ou bus quand il passe sous le seuil ; filtre par ligne ; variables `line`, `destination`, `stop`, `minutes`, `delay_minutes`.
- **Action** _Lire le prochain départ_ : cherche un arrêt (celui de la configuration par défaut) et renvoie `found`, `minutes`, `line`, `destination`, `summary`.
- **Action** _Actualiser les départs_ : lit l'arrêt configuré tout de suite.
- **Widget** _Prochains départs_ : les cinq prochains départs avec leur retard (vert à l'heure, orange ou rouge en retard) et un bouton d'actualisation.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-twisto-caen/issues).
