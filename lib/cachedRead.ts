import { unstable_cache } from "next/cache";

/** Tag of every cached read of the law tables; admin edits expire it. */
export const LAWS_TAG = "laws";

/**
 * Remember the result of a read of the law tables, so pages do not ask the
 * database again on each click. Edits in /admin expire it at once (LAWS_TAG);
 * changes made outside the site (import scripts) show after about 10 minutes.
 *
 * Results are stored as JSON: select the fields needed, and no Date fields.
 * `name` must be unique; the arguments are part of the key.
 */
export const cachedRead = <A extends unknown[], R>(name: string, read: (...args: A) => Promise<R>) =>
  unstable_cache(read, [name], { tags: [LAWS_TAG], revalidate: 600 });
