/**
 * Linear middleware execution.
 * Rules:
 * - Executes before handler
 * - Runs in order
 * - Synchronous
 */

export function runChain(client, middlewares, onFinish) {
  let index = 0;

  const next = () => {
    if (index < middlewares.length) {
      const mw = middlewares[index++];
      mw(client, next);
    } else {
      onFinish();
    }
  };

  next();
}
