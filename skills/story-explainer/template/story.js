// The story as data: parts, chapters, scenes. Texts are { en, fr }.
// Positions are on a grid: x runs down-right, y runs down-left.
// This file is an EXAMPLE with an invented project ("Expense Helper"). Replace it
// with your project's story: see references/story-format.md in the skill.

const L = (en, fr) => ({ en, fr });

export const PARTS = [
  { title: L('01. The big picture', "01. Vue d'ensemble"), tone: 'poppy', items: [
    { id: 'question-journey', title: L('How a question travels', "Le parcours d'une question") },
    { id: 'one-core', title: L('One core, many teams', 'Un socle, plusieurs équipes') },
  ] },
  { title: L('02. Safety', '02. La sécurité'), tone: 'ink', items: [
    { id: 'code-gates', title: L('Code gates', 'Contrôles par le code') },
  ] },
];

const questionJourney = {
  id: 'question-journey',
  title: L('How a question travels', "Le parcours d'une question"),
  sub: L(
    'From a question about expenses to an answer, or a request to the finance team.',
    "D'une question sur les notes de frais à une réponse, ou une demande à l'équipe finance.",
  ),
  status: L('Example story', "Histoire d'exemple"),
  source: L(
    'invented example shipped with the skill. Replace with your source documents.',
    "exemple inventé, fourni avec le skill. À remplacer par vos documents sources.",
  ),
  points: [
    L('One helper inside the app', "Un seul assistant dans l'appli"),
    L('Policy cards decide, the policy book explains', 'Les fiches décident, le guide explique'),
    L('Most questions end with an answer', 'La plupart des questions finissent par une réponse'),
    L('A request only with a yes', 'Une demande seulement avec un oui'),
  ],
  pointsAt: [2, 3, 4, 5],
  stats: [
    { id: 'channels', label: L('Channels', 'Canaux') },
    { id: 'sources', label: L('Sources', 'Sources') },
    { id: 'routes', label: L('Routes shown', 'Routes vues') },
  ],
  legend: [
    ['req', L('question', 'question')],
    ['data', L('knowledge', 'connaissance')],
    ['ok', L('answer or yes', 'réponse ou oui')],
    ['ticket', L('request', 'demande')],
  ],
  zones: [
    { id: 'z-svc', x0: 3.9, y0: 6.5, x1: 7.0, y1: 9.6, tone: 'poppy', label: L('Helper service', 'Service assistant'), labelFrom: 0.4 },
  ],
  entities: [
    { id: 'users', type: 'crowd', x: 0.0, y: 8, w: 1.7, d: 1.9, people: 6, label: L('Employees', 'Collaborateurs'), sub: L('with a receipt in hand', 'un justificatif à la main'), labelPos: 'top', labelAt: [0, -26] },
    { id: 'app', x: 2.2, y: 8, w: 1, d: 1, h: 20, tone: 'steel', icon: 'window', label: L('Expense app', 'Appli de frais'), labelAt: [-16, 2] },
    { id: 'helper', x: 5.4, y: 8, w: 2, d: 2, h: 40, tone: 'poppy', icon: 'bolt', label: L('Expense helper', 'Assistant frais'), sub: L('model + read-only tools', 'modèle, lecture seule'), labelAt: [-40, 0] },
    { id: 'cards', x: 4.8, y: 4.6, w: 1.3, d: 1.3, h: 26, tone: 'violet', icon: 'cards', label: L('Policy cards', 'Fiches règles'), sub: L('decide the route', 'décident de la route'), labelPos: 'top' },
    { id: 'book', type: 'db', x: 6.3, y: 2.6, r: 0.56, h: 20, count: 2, tone: 'violet', label: L('Policy book', 'Guide des frais'), sub: L('dated copy', 'copie datée'), labelPos: 'top', labelAt: [14, 0] },
    { id: 'finance', x: 9.2, y: 8, w: 1.6, d: 1.6, h: 34, tone: 'amber', icon: 'ticket', label: L('Finance queue', 'File finance'), sub: L('request as the user', "demande au nom de l'utilisateur") },
  ],
  links: [
    { id: 'u-app', pts: [[0.9, 8], [1.62, 8]] },
    { id: 'app-helper', pts: [[2.78, 8], [4.32, 8]] },
    { id: 'helper-cards', pts: [[4.8, 6.92], [4.8, 5.34]], both: true, dashed: true },
    { id: 'helper-book', pts: [[6.3, 6.92], [6.3, 3.26]], both: true, dashed: true },
    { id: 'helper-fin', pts: [[6.48, 8], [8.32, 8]] },
  ],
  steps: [
    {
      short: L('The question', 'La question'), tag: L('CONTEXT', 'CONTEXTE'),
      title: L('An employee has a question about an expense', 'Un collaborateur a une question sur une note de frais'),
      body: [
        L(
          'Can I claim this taxi? Which receipt do I need? Today the employee writes to finance and waits.',
          "Puis-je déclarer ce taxi ? Quel justificatif faut-il ? Aujourd'hui, le collaborateur écrit à la finance et il attend.",
        ),
        L(
          'The goal: answer on the spot, inside the expense app.',
          "L'objectif : répondre tout de suite, dans l'appli de frais.",
        ),
      ],
      fresh: [L('Employees', 'Les collaborateurs'), L('The expense app', "L'appli de frais")],
      add: ['users', 'app', 'u-app'],
      spot: ['users'],
      stats: { channels: 1 },
      loop: 3200,
      flows: [{ kind: 'req', label: L('question', 'question'), legs: ['u-app'], count: 3, gap: 800, speed: 45 }],
    },
    {
      short: L('One helper', 'Un assistant'), tag: L('DESIGN', 'CONCEPTION'),
      title: L('One helper behind the app', "Un seul assistant derrière l'appli"),
      body: [
        L(
          'The app sends the question to one helper service. The helper has a model and tools that only read.',
          "L'appli envoie la question à un seul service assistant. L'assistant a un modèle et des outils qui lisent seulement.",
        ),
      ],
      note: L(
        'Read-only means the model can never change data by itself.',
        'Lecture seule : le modèle ne peut jamais modifier une donnée tout seul.',
      ),
      fresh: [L('The helper service', 'Le service assistant')],
      add: ['z-svc', 'helper', 'app-helper'],
      loop: 3800,
      flows: [{ kind: 'req', label: L('question', 'question'), legs: ['u-app', 'app-helper'], count: 2, gap: 1500, speed: 105 }],
    },
    {
      short: L('Knowledge', 'Connaissance'), tag: L('KNOWLEDGE', 'CONNAISSANCE'),
      title: L('Cards decide, the policy book explains', 'Les fiches décident, le guide explique'),
      body: [
        L(
          '<b>Policy cards</b>: one short reviewed card per kind of question. A card says the rule and the route.',
          '<b>Fiches règles</b> : une fiche courte et relue par type de question. Une fiche donne la règle et la route.',
        ),
        L(
          '<b>Policy book</b>: the full expense policy, as a dated copy. It gives the detail and the link.',
          '<b>Guide des frais</b> : la politique complète, en copie datée. Il donne le détail et le lien.',
        ),
      ],
      fresh: [L('Policy cards', 'Fiches règles'), L('Policy book', 'Guide des frais')],
      add: ['cards', 'book', 'helper-cards', 'helper-book'],
      stats: { sources: 2 },
      card: {
        icon: 'cards',
        title: L('One policy card', 'Une fiche règle'),
        caption: L('Invented example', 'Exemple inventé'),
        rows: [
          [L('Question', 'Question'), L('taxi at night', 'taxi de nuit')],
          [L('Rule', 'Règle'), L('allowed after 22:00', 'autorisé après 22 h')],
          [L('Receipt', 'Justificatif'), L('required', 'obligatoire')],
          [L('Route', 'Route'), L('answer', 'répondre'), 'ok'],
        ],
      },
      loop: 5400,
      flows: [
        { kind: 'req', label: L('question', 'question'), legs: ['u-app', 'app-helper'], speed: 130 },
        { kind: 'data', label: L('card', 'fiche'), at: 1500, legs: ['helper-cards', { hold: 300 }, '-helper-cards'], speed: 110 },
        { kind: 'data', label: L('pages', 'pages'), at: 2800, legs: ['helper-book', { hold: 300 }, '-helper-book'], speed: 140 },
      ],
    },
    {
      short: L('Answer', 'Réponse'), tag: L('ROUTE 1', 'ROUTE 1'),
      title: L('Route 1: answer, with the link', 'Route 1 : répondre, avec le lien'),
      body: [
        L(
          'Most questions end here: the helper gives the rule and the link to the policy page.',
          "La plupart des questions s'arrêtent ici : l'assistant donne la règle et le lien vers la page du guide.",
        ),
      ],
      fresh: [L('The answer goes back to the employee', "La réponse revient au collaborateur")],
      view: ['users', 'app', 'helper', 'z-svc'],
      spot: ['helper'],
      stats: { routes: 1 },
      loop: 4600,
      flows: [
        { kind: 'req', label: L('question', 'question'), legs: ['u-app', 'app-helper'], speed: 130 },
        { kind: 'ok', label: L('answer + link', 'réponse + lien'), at: 2200, legs: ['-app-helper', '-u-app'], speed: 110 },
      ],
    },
    {
      short: L('Request', 'Demande'), tag: L('ROUTE 2', 'ROUTE 2'),
      title: L('Route 2: a request to finance, only with a yes', 'Route 2 : une demande à la finance, seulement avec un oui'),
      body: [
        L(
          'Some cases need a person, for example a lost receipt. The helper shows a preview of the request first.',
          "Certains cas demandent une personne, par exemple un justificatif perdu. L'assistant montre d'abord un aperçu de la demande.",
        ),
        L(
          'Only when the employee says yes does code send it to the finance queue.',
          "C'est seulement quand le collaborateur dit oui que le code l'envoie à la file finance.",
        ),
      ],
      note: L(
        'The yes is checked by code, not by the model.',
        'Le oui est vérifié par le code, pas par le modèle.',
      ),
      fresh: [L('The finance queue', 'La file finance')],
      add: ['finance', 'helper-fin'],
      spot: ['finance'],
      stats: { routes: 2 },
      card: {
        icon: 'ticket',
        title: L('Before the request is sent', "Avant l'envoi de la demande"),
        caption: L('What the employee sees', 'Ce que voit le collaborateur'),
        rows: [
          [L('Preview', 'Aperçu'), L('shown', 'affiché')],
          [L('Employee says yes', 'Le collaborateur dit oui'), L('request sent', 'demande envoyée'), 'ok'],
          [L('No answer', 'Pas de réponse'), L('nothing sent', 'rien envoyé'), 'warn'],
        ],
      },
      loop: 5600,
      flows: [
        { kind: 'req', label: L('question', 'question'), legs: ['u-app', 'app-helper'], speed: 130 },
        { kind: 'ok', label: L('yes', 'oui'), at: 1800, legs: ['u-app', 'app-helper'], speed: 140 },
        { kind: 'ticket', label: L('request', 'demande'), at: 3400, legs: ['helper-fin'], speed: 90 },
      ],
    },
  ],
};

export const CHAPTERS = [questionJourney];
