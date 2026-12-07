import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [dataDir] = process.argv.slice(2);
if (!dataDir) {
  console.error('Usage: node scripts/sync-hot-papers.mjs /path/to/paper4qi/public/data');
  process.exit(1);
}

const [tqe, qce, stats] = await Promise.all(['tqe', 'qce', 'stats'].map(async (name) =>
  JSON.parse(await readFile(join(dataDir, `${name}.json`), 'utf8')),
));
if (!Array.isArray(tqe.papers) || !Array.isArray(qce.papers) || !Array.isArray(stats.topCited) ||
    !/^\d{4}-\d{2}-\d{2}T/.test(stats.generated) || tqe.generated !== stats.generated || qce.generated !== stats.generated) {
  throw new Error('Expected three files from the same paper4qi build (tqe.json, qce.json, stats.json).');
}

// QCE26 schedule entries may only have a session label in zh. These editorial
// takeaways are based on the matching abstracts, not on the award or title alone.
const takeaways = {
  'qce26:QALG-16': { category: 'QEC', zh: '发现不可靠的量子低密度奇偶校验码比特后定向回退译码，以束搜索抑制候选爆炸，逻辑错误率优于归一化最小和译码器。' },
  'qce26:QALG-49': { zh: '在 Quantinuum H2 上运行含 2,000 个双比特门的峰值线路，不到两小时给出目标比特串；该实例的经典运行时间为外推估算。' },
  'qce26:QSYS-40': { zh: '联合优化费米子映射、Pauli 调度和量子比特分配，化学基准中的跨核通信开销相对基线最高降至约 40%。' },
  'qce26:QSYS-79': { zh: '将荧光读图与原子重排合并到单块 FPGA，16×16 阵列的端到端延迟为 25.3 毫秒。' },
};
const catalog = new Map([...tqe.papers, ...qce.papers].map((p) => [p.id, p]));
for (const { id, cited_by: citations } of stats.topCited) {
  if (catalog.get(id)?.cited_by !== citations) throw new Error(`Citation data disagree for ${id}.`);
}

const hasTakeaway = (value) => value?.trim() && !/^(?:【待补充】|QCE\s*26\s*官方日程)/u.test(value.trim());
const readable = [...catalog.values()]
  .filter((p) => !p.front_matter && p.title && p.authors?.length && p.abstract?.trim())
  .map((p) => ({
    ...p,
    category: takeaways[p.id]?.category ?? p.category,
    zh: hasTakeaway(p.zh) ? p.zh.trim() : takeaways[p.id]?.zh,
  }))
  .filter((p) => p.zh);
if (!readable.length) throw new Error('No papers with authors, an abstract and a Chinese takeaway.');

const limit = 6;
const latestYear = Math.max(...readable.map((p) => p.year));
const firstYear = latestYear - 1;
const byId = (a, b) => a.id.localeCompare(b.id, 'en');
const citations = (p) => p.cited_by ?? 0;
const byCitation = (a, b) => citations(b) - citations(a) || a.year - b.year || byId(a, b);
const byRecency = (a, b) => b.year - a.year || byCitation(a, b);
const top = readable.filter((p) => p.source === 'tqe' && citations(p) > 0).sort(byCitation).slice(0, limit);
const topIds = new Set(top.map((p) => p.id));
const recent = readable.filter((p) => p.year >= firstYear && !topIds.has(p.id) &&
  ['QEC', 'ARCH', 'CRYO', 'ALG'].includes(p.category)).sort(byRecency);
const winners = recent.filter((p) => p.best > 0)
  .sort((a, b) => b.year - a.year || a.best - b.best || byId(a, b)).slice(0, 2);

function select(candidates, count = limit) {
  return [...new Map(candidates.filter(Boolean).map((p) => [p.id, p])).values()].slice(0, count);
}

const winnerIds = new Set(winners.map((p) => p.id));
const recentTqe = recent.filter((p) => p.source === 'tqe');
// Prefer distributed execution on ties, but allow fresher or more cited work to replace it.
const architecturePick = 'tqe:10.1109/tqe.2026.3675340';
const architecture = recentTqe.filter((p) => p.category === 'ARCH').sort((a, b) =>
  b.year - a.year || citations(b) - citations(a) ||
  Number(b.id === architecturePick) - Number(a.id === architecturePick) || byId(a, b),
)[0];
const latest = select([
  ...winners,
  architecture,
  recentTqe.find((p) => p.category === 'CRYO'),
  ...['QEC', 'ARCH', 'ALG', 'CRYO'].map((category) => recent.find((p) => p.category === category && !winnerIds.has(p.id))),
  ...recent,
], 4);
// Keep current and influential work visible together at the top of the default list.
const featured = select([latest[0], top[0], latest[1], latest[2], top[1], latest[3]]);
const shown = new Set([...top, ...featured].map((p) => p.id));
const focus = readable.filter((p) => ['QEC', 'ARCH'].includes(p.category) && p.year >= firstYear - 1 &&
  !shown.has(p.id)).sort(byCitation);
const focusById = new Map(focus.map((p) => [p.id, p]));
// Cover hardware control, surface codes, LDPC decoding and ML-based readout.
const picks = ['qce26:QALG-16', 'qce26:QSYS-79', 'tqe:10.1109/tqe.2025.3627918',
  'qce:10.1109/qce65121.2025.10336', 'tqe:10.1109/tqe.2025.3604712'].map((id) => focusById.get(id)).filter(Boolean);
const topics = select([
  ...picks,
  ...['QEC', 'ARCH'].map((category) => focus.find((p) => p.category === category && !picks.includes(p))),
  ...focus,
]);

const text = (value) => value.replace(/\s+/gu, ' ').trim();
function compact(p) {
  const venue = text(p.venue);
  return {
    id: p.id,
    source: p.source,
    title: text(p.title),
    year: p.year,
    venue: venue.replace(new RegExp(` ${p.year}$`), ''),
    category: p.category,
    cited_by: p.cited_by ?? null,
    zh: text(p.zh),
    authors: p.authors.map(text),
    abstract: text(p.abstract),
    doi: p.doi || null,
    arxiv: p.arxiv || null,
    best: p.best ?? null,
    track: p.track ?? null,
  };
}

const sections = { featured, top, focus: topics };
if (Object.values(sections).some((papers) => papers.length < limit)) {
  throw new Error('Not enough readable papers for all three six-paper lists.');
}
const snapshot = {
  date: stats.generated.slice(0, 10),
  yearRange: `${firstYear}–${latestYear}`,
  sections: Object.fromEntries(Object.entries(sections).map(([key, papers]) => [key, papers.map(compact)])),
};
await writeFile(new URL('../src/data/hot-papers.json', import.meta.url), `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`Hot papers: ${Object.keys(sections).length} lists of ${limit} papers (${snapshot.date}).`);
