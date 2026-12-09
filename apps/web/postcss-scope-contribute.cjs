/**
 * Keeps the content layer's stylesheets inside their screens (P9).
 *
 * Their CSS (`apps/capture-web`) was written for a page of its own: it styles
 * `body`, `main`, `h1`–`h3` and `a`. Loaded as it is, it would restyle every
 * page of the site, and stay loaded after a visitor leaves `/contribute`. So
 * for files under `apps/capture-web` only, this puts every rule under
 * `.sagas-contribute`, the element their screens render in
 * (`src/features/contribute/ContributeScreens.tsx`). `:root`, `html` and
 * `body` become that element itself. Every other stylesheet is left alone.
 */
const SCOPE = '.sagas-contribute';
const THEIRS = /[\\/]apps[\\/]capture-web[\\/]/;
const PAGE = new Set([':root', 'html', 'body']);

/**
 * One selector, put under the scope.
 * @param {string} selector
 * @returns {string}
 */
function scoped(selector) {
  const trimmed = selector.trim();
  return PAGE.has(trimmed) ? SCOPE : `${SCOPE} ${trimmed}`;
}

/** @returns {import('postcss').Plugin} */
const scopeContribute = () => ({
  postcssPlugin: 'scope-contribute',
  Once(root, { result }) {
    const file = root.source?.input.file ?? result.opts.from ?? '';
    if (!THEIRS.test(file)) return;
    root.walkRules((rule) => {
      // Keyframe steps (`from`, `50%`) are not selectors.
      const parent = rule.parent;
      if (parent?.type === 'atrule' && /keyframes$/i.test(/** @type {import('postcss').AtRule} */ (parent).name)) {
        return;
      }
      rule.selectors = rule.selectors.map(scoped);
    });
  },
});
module.exports = Object.assign(scopeContribute, { postcss: true });
