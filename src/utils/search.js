// Search keyword generation.
//
// Every connector stores a `searchKeywords` array holding every word, every
// punctuation-free form ("DT04-2P" -> "dt042p") and every suffix of those
// tokens. A query term then becomes an anchored regex (/^term/) on that indexed
// field, which MongoDB answers with an index range scan. Suffixes make this a
// substring search: "042p" finds "DT04-2P".

const MAX_TOKEN = 40;

export function normalize(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');
}

function tokensOf(value) {
  const text = normalize(value);
  const tokens = new Set(text.split(/[^a-z0-9]+/).filter(Boolean));
  const compact = text.replace(/[^a-z0-9]/g, '');
  if (compact) tokens.add(compact);
  return tokens;
}

function addWithSuffixes(set, token) {
  const t = token.slice(0, MAX_TOKEN);
  for (let i = 0; i < t.length; i++) set.add(t.slice(i));
}

export function textsOfNode(node) {
  const texts = [node.name, node.type];
  for (const a of node.attributes ?? []) texts.push(a.key, a.value);
  return texts.filter((t) => t !== undefined && t !== null && t !== '');
}

export function buildKeywords(connector) {
  const set = new Set();
  const texts = [...textsOfNode(connector)];
  for (const part of connector.parts ?? []) texts.push(...textsOfNode(part));
  for (const text of texts) for (const token of tokensOf(text)) addWithSuffixes(set, token);
  return [...set];
}

// Splits a query into normalized, punctuation-free terms: "DT04-2P lead" -> ["dt042p", "lead"]
export function queryTerms(q) {
  return normalize(q)
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean)
    .slice(0, 8);
}

export function queryFilter(terms) {
  if (!terms.length) return {};
  return { $and: terms.map((t) => ({ searchKeywords: { $regex: `^${t}` } })) };
}

// How many query terms are found in the node's own text (used to highlight matching parts).
export function nodeMatchCount(node, terms) {
  const set = new Set();
  for (const text of textsOfNode(node)) for (const token of tokensOf(text)) addWithSuffixes(set, token);
  const keys = [...set];
  return terms.filter((term) => keys.some((k) => k.startsWith(term))).length;
}
