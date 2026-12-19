// The refund-desk scenario used by the docs page, the tests and the live demo.
// It is a complete example of the mock agent's script format (see README.md, "Script format").

export const refundDeskGoal = 'Camille Durand says her lamp arrived cracked (ticket #9912). Sort it out.';

export const refundDeskScript = {
  agent: 'Refund agent',
  estimate: { ms: 9000, cost: 0.08, currency: 'EUR' },
  budget: { limit: { cost: 0.5 }, currency: 'EUR' },
  approvalExpiryMs: 60000,
  preApproved: [], // e.g. ['email'] lets autonomy "alone" send the email without asking
  steps: [
    {
      id: 'history', label: 'Read order history', tool: 'orders.search', tier: 'read',
      targets: ['Camille Durand'], args: { customer: 'Camille Durand', limit: 12 },
      reason: 'To find the order this ticket is about',
      durationMs: 900, cost: 0.01,
      result: { orders: 12, match: 'order #4821', total: 84, currency: 'EUR', deliveredAt: '2026-12-09' },
      text: 'Found order #4821: a desk lamp, 84,00 €, delivered on 9 December. The ticket says it arrived cracked.',
    },
    {
      id: 'policy', label: 'Check refund policy', tool: 'policy.lookup', tier: 'read',
      targets: ['Refund policy v7'], args: { topic: 'Damaged on arrival' },
      durationMs: 700, cost: 0.01,
      result: { eligible: true, window: '30 days', rule: 'Damaged on arrival: full refund, no return needed under 100 €' },
    },
    {
      question: {
        id: 'compensation',
        prompt: 'The policy allows a full refund without a return. How should Camille be compensated?',
        options: [
          { id: 'refund', label: 'Refund to her card', detail: '84,00 €, arrives in 3 to 5 days' },
          { id: 'replace', label: 'Send a replacement instead', detail: 'No refund; I only label the ticket', skipSteps: ['refund', 'email'] },
        ],
        allowOther: true,
      },
    },
    {
      id: 'label', label: 'Label ticket as “Damaged item”', tool: 'tickets.label', tier: 'write',
      targets: ['Ticket #9912'], args: { ticket: 9912, label: 'Damaged item' },
      durationMs: 500, cost: 0.01,
      result: { labels: ['Damaged item'] },
      receipt: { action: 'Labelled ticket as “{label}”', target: 'Ticket #9912', href: '#ticket-9912', undoMs: 90000 },
    },
    {
      id: 'refund', label: 'Refund order #4821', tool: 'payments.refund', tier: 'costly', taskType: 'refund',
      targets: ['Camille Durand', 'order #4821'],
      args: { order: 4821, amount: 84, currency: 'EUR', reason: 'Damaged on arrival' },
      approval: {
        title: 'Refund {amount} € to Camille Durand',
        fields: [
          { name: 'amount', label: 'Amount (€)', type: 'number', min: 1, max: 84 },
          { name: 'reason', label: 'Reason shown to the customer', type: 'text' },
        ],
        expiresInMs: 60000,
      },
      onCancel: 'continue',
      durationMs: 1200, cost: 0.02,
      result: { refundId: 'rf_20931', amount: '{amount}', status: 'accepted' },
      receipt: { action: 'Refunded order #4821', target: 'Camille Durand · {amount} €', href: '#refund-rf_20931', noUndoReason: 'Refunds can be reversed by Finance only' },
    },
    {
      id: 'email', label: 'Email Camille Durand', tool: 'email.send', tier: 'costly', taskType: 'email',
      targets: ['camille.durand@example.com'],
      requires: ['refund'],
      args: {
        to: 'camille.durand@example.com',
        subject: 'Your refund for order #4821',
        body: 'Hello Camille, we are sorry the lamp arrived cracked. We have refunded {refund.amount} € to your card; it should arrive within 3 to 5 days. You can keep or recycle the lamp.',
      },
      approval: {
        title: 'Email Camille Durand: “{subject}”',
        fields: [
          { name: 'subject', label: 'Subject', type: 'text' },
          { name: 'body', label: 'Message', type: 'textarea' },
        ],
      },
      durationMs: 600, cost: 0.02,
      result: { messageId: 'msg_7741', delivered: true },
      receipt: { action: 'Emailed Camille Durand', target: '“{subject}”', noUndoReason: 'Sent emails can’t be recalled' },
    },
  ],
  summary: ({ steps }) => {
    const parts = ['Ticket #9912 is labelled “Damaged item”.'];
    if (steps.refund?.status === 'done') parts.push(`Order #4821 is refunded: ${steps.refund.args.amount} € to Camille Durand’s card.`);
    else parts.push('No refund was made.');
    parts.push(steps.email?.status === 'done' ? 'She has been told by email.' : 'No email was sent.');
    return parts.join(' ');
  },
};
