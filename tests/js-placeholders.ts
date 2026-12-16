import ts from 'typescript';

/** Articles whose own text holds "[[" as code (a Python array). */
export const ALLOWED_ARTICLES = ['inter-annotator-agreement'];

/**
 * Every piece of text in built JavaScript that holds "[[", except in the
 * allowed articles. Only text counts (strings and templates): "[[" is also
 * ordinary JavaScript, in nested arrays and patterns, and libraries use it.
 */
export function findPlaceholders(js: string): string[] {
  const found: string[] = [];
  const add = (text: string) => {
    for (const match of text.matchAll(/\[\[/g)) found.push(text.slice(Math.max(0, match.index - 40), match.index + 40));
  };
  const visit = (node: ts.Node): void => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      if (node.text.includes('[[')) add(withoutAllowedArticles(node.text));
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('bundle.js', js, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS));
  return found;
}

/** The articles are in the bundle as one JSON string; takes the allowed ones out of it. */
function withoutAllowedArticles(text: string): string {
  try {
    const posts = JSON.parse(text);
    if (Array.isArray(posts)) return posts.filter(post => !ALLOWED_ARTICLES.includes(post?.slug)).map(post => JSON.stringify(post)).join('\n');
  } catch { /* ordinary text */ }
  return text;
}
