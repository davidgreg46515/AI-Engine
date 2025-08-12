
export function simpleRerank(query: string, docs: Array<{ id:any, content:string }>) {
  const q = (query || "").toLowerCase();
  const scored = docs.map(d => ({
    ...d,
    score: (d.content || "").toLowerCase().split(q).length - 1
  }));
  return scored.sort((a,b)=>b.score-a.score);
}
