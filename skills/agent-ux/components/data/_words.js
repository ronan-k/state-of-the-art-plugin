// The words the data parts say on their own, in English and French. How it works: inputs/_words.js.
import { langOf, speaker } from '../inputs/_words.js';

export const EN = {
  list: 'List', remove: 'Remove {name}', notCertain: '(not certain)',
  // bars
  alert: 'Alert', ok: 'Done', info: 'Note', warn: 'Watch out',
  // check list
  clear: 'Remove what is ticked', empty: 'Nothing on the list yet.', ofTotal: '{n} of {total}', all: 'all {n}', allTicked: 'All {n} ticked', removed: 'Removed {n} line | Removed {n} lines',
  // rows, tables, terms
  noRows: 'Nothing here yet.', nothing: 'Nothing to show.', none: 'none', notGiven: 'not given',
  // steps
  progress: 'Progress', done: 'done', current: 'now', todo: 'to come', allDone: '{label}: all done', at: '{label}: {step}',
  // cards and covers
  keep: 'Keep {name} in favourites', kept: '{name} is in your favourites', unkept: '{name} is no longer in your favourites', count: '{n} {what}', items: 'item | items', noItems: 'No {what} yet',
  // week
  week: 'Week', nothingPlanned: 'nothing planned', emptySlot: 'Nothing planned', add: 'Add', change: 'Change', addTo: 'Add: {where}', changeThis: 'Change {name}: {where}',
};

export const FR = {
  list: 'Liste', remove: 'Retirer {name}', notCertain: '(incertain)',
  alert: 'Alerte', ok: 'C’est fait', info: 'À noter', warn: 'Attention',
  clear: 'Retirer ce qui est coché', empty: 'Rien dans la liste pour l’instant.', ofTotal: '{n} sur {total}', all: '{n} sur {n}', allTicked: 'Tout est coché ({n})', removed: '{n} ligne retirée | {n} lignes retirées',
  noRows: 'Rien ici pour l’instant.', nothing: 'Rien à afficher.', none: 'aucun', notGiven: 'non renseigné',
  progress: 'Avancement', done: 'fait', current: 'en cours', todo: 'à venir', allDone: '{label}\u00a0: tout est fait', at: '{label}\u00a0: {step}',
  keep: 'Garder {name} dans les favoris', kept: 'Dans les favoris\u00a0: {name}', unkept: 'Plus dans les favoris\u00a0: {name}', count: '{n} {what}', items: 'élément | éléments', noItems: 'Vide pour l’instant',
  week: 'Semaine', nothingPlanned: 'rien de prévu', emptySlot: 'Rien de prévu', add: 'Ajouter', change: 'Modifier', addTo: 'Ajouter\u00a0: {where}', changeThis: 'Modifier {name}\u00a0: {where}',
};

/** What an element says a key as. */
export const word = (el, key, vars) => speaker(el._speaks ?? langOf(el), el.labels, { en: EN, fr: FR })(key, vars);
