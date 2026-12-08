# Ticket router: architecture notes (invented example)

- Employees open a support request from the intranet form or from the chat bot.
- Both channels send the request to the router service.
- The router first checks the employee's identity and department with the directory
  service. Unknown employees get a link to the manual form, no automatic routing.
- The router reads a routing table (one row per request type: team, priority, fields
  to collect). The table is reviewed by the support leads every month.
- If the request type is found, the router creates the ticket in the right team's
  queue and sends the ticket number back to the employee.
- If no row matches, the request goes to the triage team, who route it by hand.
- Everything the router decides is written to an audit log.
- Target: 40% of requests routed automatically within 3 months (to confirm).
