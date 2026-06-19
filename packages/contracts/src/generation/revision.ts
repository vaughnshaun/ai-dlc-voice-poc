export function createScriptRevisionId(script: string): string {
  const normalized = script.replace(/\r\n/g, "\n").trim();
  let hash = 0;

  for (let index = 0; index < normalized.length; index += 1) {
    hash = (hash * 31 + normalized.charCodeAt(index)) >>> 0;
  }

  return `rev-${hash.toString(16).padStart(8, "0")}-${normalized.length}`;
}
