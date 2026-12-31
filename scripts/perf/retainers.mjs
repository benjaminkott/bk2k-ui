// The shortest path from the roots of the heap to an element that left the page: it names what keeps the element.
/** @returns {Promise<string[]>} one path for each tag in `tags` */
export async function retainers(cdp, tags) {
  const chunks = [], onChunk = (e) => chunks.push(e.chunk);
  cdp.on("HeapProfiler.addHeapSnapshotChunk", onChunk);
  await cdp.send("HeapProfiler.takeHeapSnapshot", { reportProgress: false });
  cdp.off("HeapProfiler.addHeapSnapshotChunk", onChunk);
  const { snapshot: { meta }, nodes, edges, strings } = JSON.parse(chunks.join(""));
  const NF = meta.node_fields.length, EF = meta.edge_fields.length, nName = meta.node_fields.indexOf("name"), nEdges = meta.node_fields.indexOf("edge_count"), nDetached = meta.node_fields.indexOf("detachedness");
  const types = meta.edge_types[0], first = new Uint32Array(nodes.length / NF + 1);
  for (let i = 0; i < nodes.length / NF; i++) first[i + 1] = first[i] + nodes[i * NF + nEdges];
  const from = new Int32Array(nodes.length / NF).fill(-1), by = new Int32Array(nodes.length / NF), queue = [0];
  from[0] = 0;
  const wanted = new Map(tags.map((t) => [t, undefined]));
  for (let q = 0; q < queue.length; q++) {
    const n = queue[q], name = strings[nodes[n * NF + nName]];
    if (nodes[n * NF + nDetached] === 2) for (const t of tags) if (!wanted.get(t) && name.startsWith(`<${t}`) || !wanted.get(t) && name === `Detached <${t}>`) wanted.set(t, n);
    for (let e = first[n]; e < first[n + 1]; e++) {
      const type = types[edges[e * EF]], to = edges[e * EF + 2] / NF;
      if (type === "weak" || from[to] !== -1) continue;
      from[to] = n; by[to] = e; queue.push(to);
    }
  }
  return [...wanted].map(([t, n]) => {
    if (!n) return `${t}: not found`;
    const path = [];
    while (n && path.length < 24) { const e = by[n], type = types[edges[e * EF]], label = edges[e * EF + 1]; path.unshift(`${type === "element" || type === "hidden" ? `[${label}]` : strings[label]}→${strings[nodes[n * NF + nName]].slice(0, 60)}`); n = from[n]; }
    return `${t}: ${path.join("  ")}`;
  });
}
