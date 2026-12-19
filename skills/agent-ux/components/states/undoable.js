// Undo instead of "Are you sure?". DOM-free: the toast function is passed in
// (states/toaster.js exports a ready-bound version).

const lowerFirst = (s) => (s ? String(s).charAt(0).toLowerCase() + String(s).slice(1) : '');

/**
 * Apply an action at once, offer Undo for `window` ms, then commit or revert.
 *
 *   undoable({
 *     do:     () => list.remove(row),          // optimistic, local
 *     undo:   () => list.restore(row),
 *     commit: () => api.delete(row.id),        // optional: the real call, made when the window closes
 *     message: 'Deleted refund request from Camille Durand',
 *     window: 6000,
 *   })
 *
 * Resolves with { status }:
 *   'committed'  the window closed (or the toast was dismissed) and commit succeeded
 *   'undone'     the user pressed Undo
 *   'reverted'   commit failed, undo() was called, an error toast says so
 *   'failed'     do() itself threw; nothing changed
 */
export function undoable({ do: apply, undo, commit, message, window: win = 6000, undoLabel = 'Undo', failMessage, toast }) {
  return new Promise((resolve) => {
    const onUndo = () =>
      Promise.resolve()
        .then(() => undo?.())
        .then(() => resolve({ status: 'undone' }), (error) => resolve({ status: 'failed', error }));

    const onClose = (reason) => {
      if (reason === 'action') return;
      Promise.resolve()
        .then(() => commit?.())
        .then(
          () => resolve({ status: 'committed' }),
          (error) =>
            Promise.resolve()
              .then(() => undo?.())
              .catch(() => {})
              .then(() => {
                toast({ message: failMessage || `Not done, and put back: ${lowerFirst(message)}`, tone: 'error' });
                resolve({ status: 'reverted', error });
              })
        );
    };

    Promise.resolve()
      .then(() => apply?.())
      .then(
        () => toast({ message, duration: win, countdown: true, action: { label: undoLabel, onAction: onUndo }, onDismiss: onClose }),
        (error) => {
          toast({ message: failMessage || `Couldn’t do that: ${lowerFirst(message)}`, tone: 'error' });
          resolve({ status: 'failed', error });
        }
      );
  });
}
