
/**
 * Swarm damping, as a plain function with no dependency on the graph.
 *
 * Idea: similar claims that land close together in time are treated as one
 * origin (a bot flood and a community session look the same from here). The
 * first one counts in full, the rest count for a small and shrinking fraction,
 * so a cluster adds close to one, never close to N.
 *
 * Keeping it separate from the scorer means it can be tested with plain
 * objects. `score` then asks it for weights instead of counting claims.
 */

export interface SwarmItem {
  id: string;
  /** ISO timestamp. */
  createdAt: string;
  /** The text compared for "says the same thing". */
  text: string;
}

export interface SwarmOptions {
  /** Two items can only be one swarm if they land within this many ms. */
  windowMs: number;
  /** ...and only if their text is at least this alike (0 to 1). */
  minSimilarity: number;
  /** Each later member of a swarm counts this fraction of the one before. */
  decay: number;
}

// All three numbers are guesses. They're yours to design and to defend.
export const DEFAULT_SWARM: SwarmOptions = {
  windowMs: 10 * 60_000,
  minSimilarity: 0.8,
  decay: 0.1,
};

type Similarity = (a: string, b: string) => number;

/**
 * Groups of ids that count as one origin, earliest member first inside each
 * group, groups ordered by their earliest member.
 *
 * Two items are linked when they are close in time AND say the same thing.
 * Links chain (A~B and B~C puts all three together), so a slow drip where
 * each claim is near the last one is still one swarm.
 */
export function clusterSwarms(
  items: readonly SwarmItem[],
  similarity: Similarity,
  options: SwarmOptions = DEFAULT_SWARM,
): string[][] {
  const sorted = [...items].sort(
    (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
  );
  const parent = sorted.map((_, i) => i);
  const find = (i: number): number => {
    const p = parent[i];
    return p === undefined || p === i ? i : find(p);
  };

  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i];
    if (!a) continue;
    for (let j = i + 1; j < sorted.length; j++) {
      const b = sorted[j];
      if (!b) continue;
      const gap = Date.parse(b.createdAt) - Date.parse(a.createdAt);
      if (gap > options.windowMs) break; // sorted, so nothing later is closer
      if (similarity(a.text, b.text) >= options.minSimilarity)
        parent[find(j)] = find(i);
    }
  }

  const groups = new Map<number, string[]>();
  sorted.forEach((item, i) => {
    const root = find(i);
    const group = groups.get(root);
    if (group) group.push(item.id);
    else groups.set(root, [item.id]);
  });
  return [...groups.values()];
}

/**
 * How much each item counts as agreement. The first in a swarm counts 1, the
 * next `decay`, the next `decay^2`, and so on. An item alone counts 1.
 */
export function swarmWeights(
  items: readonly SwarmItem[],
  similarity: Similarity,
  options: SwarmOptions = DEFAULT_SWARM,
): Map<string, number> {
  const weights = new Map<string, number>();
  for (const group of clusterSwarms(items, similarity, options)) {
    group.forEach((id, k) => weights.set(id, options.decay ** k));
  }
  return weights;
}

/** Total agreement after damping: close to the number of swarms, not claims. */
export const dampedCount = (
  items: readonly SwarmItem[],
  similarity: Similarity,
  options: SwarmOptions = DEFAULT_SWARM,
): number =>
  [...swarmWeights(items, similarity, options).values()].reduce(
    (sum, w) => sum + w,
    0,
  );
