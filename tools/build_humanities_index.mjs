// 山河人间更新教材清单后运行 node tools/build_humanities_index.mjs。
// 首页按册目信息绘制书衣，hash 用于在本机核对用户选取的 PDF。复用书架的学段及册次顺序，不带入课目、页码和文件信息。
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const read = name => readFile(new URL(`../scroll/${name}`, import.meta.url), 'utf8');
const target = new URL('../src/home/humanitiesIndex.json', import.meta.url);
const source = await read('data/textbooks/list.js');
const Textbooks = JSON.parse(source.replace(/^window\.Textbooks=/, ''));
const context = { window: {}, Textbooks, PrivateBooks: {}, document: { getElementById: () => null } };
runInNewContext(await read('src/textbooks/guide.js'), context, { filename: 'scroll/src/textbooks/guide.js' });
const { subjects, stages, available } = context.window.BookGuide;

// 高中综合艺术归音乐、美术两架，在索引里只存一次。
const books = [...subjects, '艺术'].flatMap(subject =>
  stages.flatMap(stage => available(subject, stage).filter(b => b.subject === subject))
);
assert.equal(new Set(books.map(b => b.key)).size, Textbooks.books.length, '教材有重号或漏册');
const meta = JSON.parse(await readFile(new URL('../src/home/folio/covers/meta.json', import.meta.url), 'utf8'));
const rows = [];
for (const {key, hash, title, edition, stage, subject, rows: lessons} of books) {
  const made = lessons.filter(r => r.status === 'done' || r.status === 'part').length;
  if (!made) continue;
  const { pages, size } = meta[key] || {};
  assert.ok(Number.isInteger(pages) && pages > 0 && size?.length === 2 && size.every(n => Number.isFinite(n) && n > 0),
    '请核对教材页数和尺寸 ' + key);
  assert.equal(hash.slice(0, 16), key, '请核对教材 ' + key);
  rows.push(JSON.stringify({ key, hash, title, edition, stage, subject, made }));
}
const json = '[\n  ' + rows.join(',\n  ') + '\n]\n';
if (process.argv.includes('--check')) {
  assert.ok(await readFile(target, 'utf8') === json, '教材有变化，请运行 node tools/build_humanities_index.mjs');
} else {
  await writeFile(target, json);
}
console.log(`山河人间 · 桌上 ${rows.length} 册，目录 ${books.length} 册，索引 ${Buffer.byteLength(json)} 字节`);
