import type { Context } from "./_types.js";

export type Options = Readonly<Record<string, unknown>>;

function isOptions(value: unknown): value is Options {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A rule's options object, its first option, or `{}` when it has none. oxlint checks it against the rule's `meta.schema` before the rule runs. */
export function getOptions(context: Context): Options {
  const options = context.options[0];
  return isOptions(options) ? options : {};
}

export function getBoolean(options: Options, key: string): boolean {
  return options[key] === true;
}

/**
 * A pattern option, a regex source or an array of them, as one predicate that tests a text against each of them (`false` when there are none). A loop
 * rather than `.some`, so no `RegExp` (mutable, through `lastIndex`) is ever a parameter.
 */
export function getPatternMatcher(options: Options, key: string): (text: string) => boolean {
  const value = options[key];
  const sources = typeof value === "string" ? [value] : Array.isArray(value) ? value.filter((source: unknown) => typeof source === "string") : [];
  const regExps = sources.map((source) => new RegExp(source));
  return (text) => {
    for (const regExp of regExps) {
      if (regExp.test(text)) {
        return true;
      }
    }
    return false;
  };
}
