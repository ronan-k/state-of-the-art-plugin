// The words the parts say on their own, in English and French: button names, counts, complaints, announcements.
// No DOM at load, so tests read it in node. data/_words.js adds the words of that folder.
//
//   {name}        filled in from what the part knows
//   one | many    chosen by {n}, the way the language counts (0 and 1 are singular in French, only 1 is in English)
//
// French says neither "tu" nor "vous", so it fits an app that uses either.
// The language is the closest `lang`, up through shadow roots. A part's `labels` prop replaces any of these, by key.

export const EN = {
  optional: '(optional)', filledBy: 'Filled by the assistant', options: 'Options', clear: 'Clear', nothingYet: 'Nothing to choose from yet', choose: 'Choose',
  // what is wrong
  enterThis: 'Enter {label}', enterValue: 'Enter a value', badEmail: 'Enter an email address, like name@example.com', badNumber: 'Enter a number, like 12 or 12.5',
  min: 'Enter {n} or more', max: 'Enter {n} or less', tooLong: 'Use {max} characters or fewer (now {n})',
  text: 'Text', ofMax: '{n} of {max}',
  // autocomplete and select
  suggest: 'Suggest', suggestThis: '{word} “{text}”', suggested: '{name} suggested', looking: 'Looking…', noMatch: 'Nothing matches “{text}”', noOption: 'No option matches', found: '{n} option | {n} options', chooseFromList: 'Choose one from the list',
  chooseThis: 'Choose {label}', chooseOption: 'Choose an option',
  tickThis: 'Tick this to go on',
  // one-time code
  code: 'One-time code', newCode: 'New code', newCodeIn: '{label} in {time}', checking: 'Checking the code', accepted: 'Code accepted', canAsk: 'You can ask for a new code', sent: 'A new code is on its way',
  // search
  search: 'Search', clearSearch: 'Clear the search',
  // date
  date: 'Date', openCalendar: 'Open the calendar', closeCalendar: 'Close the calendar', chooseDay: 'Choose a day', previousMonth: 'Previous month', nextMonth: 'Next month',
  notADay: 'Not a day. Write it like {example}', orLater: 'Choose {day} or later', orEarlier: 'Choose {day} or earlier',
  // files
  chooseFile: 'Choose a file', atMost: '{size} at most', anyFile: 'Any kind of file', letGo: 'Let go to add it', dropOne: 'Drop a file here', dropMany: 'Drop files here', files: 'Files', partOf: '{pct} % of {size}', added: 'added',
  failed: 'It did not arrive', tryAgain: 'Try {name} again', stop: 'Stop {name}', remove: 'Remove {name}', fileAdded: '{name} added', addedAll: 'Added {names}', removedAll: 'Removed {names}',
  notAccepted: 'Not accepted here. Choose {kinds}', tooLarge: 'Too large: {size}, the limit is {max}', image: 'an image', video: 'a video', audio: 'a recording', pdf: 'a PDF', kindOf: 'a {ext} file', or: ' or ', units: 'B KB MB GB',
  // chips
  addOne: 'Add one', chips: 'Added', pressAgain: '{name}: press Backspace again to remove', alreadyThere: '{names} already there',
};

export const FR = {
  optional: '(facultatif)', filledBy: 'Rempli par l’assistant', options: 'Choix possibles', clear: 'Effacer', nothingYet: 'Aucun choix pour l’instant', choose: 'Choisir',
  enterThis: 'À remplir\u00a0: {label}', enterValue: 'À remplir', badEmail: 'Saisir une adresse e-mail, comme nom@example.com', badNumber: 'Saisir un nombre, comme 12 ou 12,5',
  min: 'Saisir {n} ou plus', max: 'Saisir {n} ou moins', tooLong: '{max} caractères au maximum ({n} actuellement)',
  text: 'Texte', ofMax: '{n} sur {max}',
  suggest: 'Proposer', suggestThis: '{word} «\u00a0{text}\u00a0»', suggested: 'Proposition envoyée\u00a0: {name}', looking: 'Recherche…', noMatch: 'Aucun résultat pour «\u00a0{text}\u00a0»', noOption: 'Aucun résultat', found: '{n} résultat | {n} résultats', chooseFromList: 'Choisir dans la liste',
  chooseThis: 'À choisir\u00a0: {label}', chooseOption: 'Faire un choix',
  tickThis: 'À cocher pour continuer',
  code: 'Code à usage unique', newCode: 'Nouveau code', newCodeIn: '{label} dans {time}', checking: 'Vérification du code', accepted: 'Code accepté', canAsk: 'Un nouveau code peut être demandé', sent: 'Un nouveau code arrive',
  search: 'Rechercher', clearSearch: 'Effacer la recherche',
  date: 'Date', openCalendar: 'Ouvrir le calendrier', closeCalendar: 'Fermer le calendrier', chooseDay: 'Choisir un jour', previousMonth: 'Mois précédent', nextMonth: 'Mois suivant',
  notADay: 'Date non reconnue. Écrire par exemple {example}', orLater: 'Choisir le {day} ou après', orEarlier: 'Choisir le {day} ou avant',
  chooseFile: 'Choisir un fichier', atMost: '{size} au maximum', anyFile: 'Tous les types de fichiers', letGo: 'Relâcher pour ajouter', dropOne: 'Déposer un fichier ici', dropMany: 'Déposer des fichiers ici', files: 'Fichiers', partOf: '{pct}\u00a0% de {size}', added: 'ajouté',
  failed: 'L’envoi a échoué', tryAgain: 'Réessayer {name}', stop: 'Arrêter {name}', remove: 'Retirer {name}', fileAdded: '{name} ajouté', addedAll: 'Ajout\u00a0: {names}', removedAll: 'Retrait\u00a0: {names}',
  notAccepted: 'Format non accepté. Choisir {kinds}', tooLarge: 'Trop lourd\u00a0: {size}, la limite est de {max}', image: 'une image', video: 'une vidéo', audio: 'un enregistrement', pdf: 'un PDF', kindOf: 'un fichier {ext}', or: ' ou ', units: 'o Ko Mo Go',
  addOne: 'Ajouter', chips: 'Ajouts', pressAgain: '{name}\u00a0: appuyer encore sur Retour arrière pour retirer', alreadyThere: 'Déjà dans la liste\u00a0: {names}',
};

/** 'fr' for any French, else 'en'. */
export const known = (lang) => (/^fr\b/i.test(String(lang || '')) ? 'fr' : 'en');

/** The closest `lang` above an element, through shadow roots; '' when there is none. `below`: leave the page's own out. */
export function langOf(el, below = false) {
  let at = el;
  while (at) {
    const has = at.closest?.('[lang]');
    if (has) return below && has === has.ownerDocument?.documentElement ? '' : has.getAttribute('lang') || '';
    at = at.getRootNode?.()?.host;
  }
  return '';
}

/** One phrase, filled in. `one | many` goes by {n}. */
export function phrase(text, vars = {}, lang = 'en') {
  let t = String(text);
  if (t.includes(' | ')) {
    const [one, many] = t.split(' | ');
    t = new Intl.PluralRules(lang).select(Number(vars.n) || 0) === 'one' ? one : many;
  }
  return t.replace(/\{(\w+)\}/g, (all, k) => (vars[k] === undefined ? all : String(vars[k])));
}

/** A function that says a key: speaker('fr')('clear') is "Effacer". `own` is a part's `labels`. */
export function speaker(lang = 'en', own = null, dicts = { en: EN, fr: FR }) {
  const l = known(lang);
  const say = (key, vars) => {
    const mine = own && typeof own === 'object' ? own[key] : undefined;
    return phrase(mine ?? dicts[l][key] ?? dicts.en[key] ?? key, vars, l);
  };
  say.lang = l;
  return say;
}

/** What an element says a key as. A date part speaks the language of its `locale` when it has one. */
export const word = (el, key, vars) => speaker(el._speaks ?? langOf(el), el.labels)(key, vars);
