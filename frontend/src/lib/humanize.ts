/**
 * Turn engine wording into traveller wording: node ids become task names,
 * "300 min" becomes "5 h", "1 contract(s)" becomes "1 contract".
 */
export function makeHumanize(names: Record<string, string>) {
  return (text: string): string =>
    text
      .replace(/\b[a-z]+(?:_[a-z0-9]+)+\b/g, (id) => names[id] ?? id.replace(/_/g, " "))
      .replace(/\b(\d+) min\b/g, (m, n) => {
        const v = Number(n);
        return v >= 60 ? `${Math.round((v / 60) * 10) / 10} h` : m;
      })
      .replace(/\b(\d+) (\w+?)\(s\)/g, (_, n, w) => `${n} ${w}${n === "1" ? "" : "s"}`);
}

/**
 * Rewrite an engine event summary (already id-humanized) as a plain noun phrase:
 * "weather storm on Weather day 3" -> "a storm on day 3".
 * Returns null when the text is not an event summary.
 */
export function eventPhrase(text: string): string | null {
  const t = text.trim();
  let m: RegExpMatchArray | null;
  if ((m = t.match(/^weather storm on Weather day (\d+)$/i))) return `a storm on day ${m[1]}`;
  if ((m = t.match(/^(.+?) delayed by (.+)$/))) return `a ${m[2]} delay to ${m[1]}`;
  if ((m = t.match(/^flight cancellation on (.+)$/i))) return `the cancellation of ${m[1]}`;
  if ((m = t.match(/^hotel overbooked on (.+)$/i))) return `${m[1]} being overbooked`;
  if ((m = t.match(/^(.+?) price \+?(-?[\d.]+)%$/))) return `a ${m[2].replace("-", "")}% price ${m[2].startsWith("-") ? "drop" : "rise"} on ${m[1]}`;
  return null;
}

/** "storm … — breaks 1 contract; regenerated 2 tasks" -> "A storm on day 3 broke 1 contract, so 2 tasks were regenerated." */
export function replanSentence(message: string): string {
  const [head, tail] = message.split(/\s+—\s+/);
  const phrase = eventPhrase(head);
  if (!phrase || !tail) return message;
  const m = tail.match(/breaks (\d+) (contracts?);\s*regenerated (\d+) (tasks?)/);
  const cap = phrase[0].toUpperCase() + phrase.slice(1);
  return m ? `${cap} broke ${m[1]} ${m[2]}, so ${m[3]} ${m[4]} ${m[3] === "1" ? "was" : "were"} regenerated.` : `${cap}: ${tail}`;
}
