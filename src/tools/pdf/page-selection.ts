export function parsePageGroups(selection: string, pageCount: number) {
  if (!pageCount) throw new Error("This PDF contains no pages.");
  const seen = new Set<number>();
  return selection.split(",").map((part) => {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part.trim());
    if (!match) throw new Error("Enter page numbers or ascending ranges separated by commas, such as 2, 4-6.");
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || start > end || end > pageCount) {
      throw new Error(`Enter ascending page ranges between 1 and ${pageCount}.`);
    }
    const group: number[] = [];
    for (let page = start; page <= end; page++) {
      if (seen.has(page)) throw new Error(`Page ${page} appears more than once.`);
      seen.add(page);
      group.push(page - 1);
    }
    return group;
  });
}

export function parsePageOrder(selection: string, pageCount: number) {
  const indices = parsePageGroups(selection, pageCount).flat();
  if (indices.length !== pageCount) throw new Error(`Include all ${pageCount} pages exactly once.`);
  return indices;
}
