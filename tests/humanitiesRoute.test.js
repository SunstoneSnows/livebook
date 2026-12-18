import assert from 'node:assert/strict';
import test from 'node:test';
import { humanitiesBooks, humanitiesHref, humanitiesSubjects } from '../src/home/humanitiesRoute.js';

test('书桌开卷和按科看全卷关系使用不同入口', () => {
  assert.equal(humanitiesHref(), '/scroll/');
  assert.deepEqual(humanitiesSubjects, ['语文', '历史', '音乐', '美术']);
  for (const subject of humanitiesSubjects) {
    const books = humanitiesBooks(subject);
    assert.ok(books.length);
    assert.equal(new Set(books.map(b => b.key)).size, books.length);
    for (const key of ['all', ...books.map(b => b.key)]) {
      const url = new URL(humanitiesHref(subject, key === 'all' ? '' : key), 'https://example.invalid/');
      assert.equal(url.pathname, '/scroll/progress.html');
      assert.deepEqual(Object.fromEntries(url.searchParams), { book: key, sub: subject });
    }
  }
});

test('音乐区分两种谱本，音乐和美术都可选同一册综合艺术', () => {
  const music = humanitiesBooks('音乐');
  const numbered = music.find(b => b.edition.includes('简谱'));
  const staff = music.find(b => b.title === numbered.title && b.edition.includes('五线谱'));
  assert.notEqual(numbered.key, staff.key);
  const art = subject => humanitiesBooks(subject).filter(b => b.subject === '艺术').map(b => b.key);
  assert.ok(art('音乐').length);
  assert.deepEqual(art('音乐'), art('美术'));
  assert.deepEqual(art('语文'), []);
  assert.deepEqual(art('历史'), []);
});

test('书桌为每册入卷教材提供书衣信息和尺寸，共用艺术按教材标识去重', async () => {
  const { readFile } = await import('node:fs/promises');
  const meta = JSON.parse(await readFile(new URL('../src/home/folio/covers/meta.json', import.meta.url), 'utf8'));
  const labels = new Set();
  const source = await readFile(new URL('../scroll/data/textbooks/list.js', import.meta.url), 'utf8');
  const { books } = JSON.parse(source.replace(/^window\.Textbooks=/, ''));
  const byKey = new Map(humanitiesSubjects.flatMap(humanitiesBooks).map(b => [b.key, b]));
  for (const b of books) {
    const made = b.rows.filter(r => ['done', 'part'].includes(r.status)).length;
    const onDesk = byKey.get(b.key);
    assert.equal(!!onDesk, made > 0, b.title);
    if (!onDesk) continue;
    const { pages, size } = meta[b.key];
    assert.ok(pages > 0 && size.length === 2 && size.every(n => n > 0));
    const fields = ['stage', 'edition', 'subject', 'title'];
    const label = fields.map(k => onDesk[k]);
    assert.deepEqual(label, fields.map(k => b[k]));
    assert.ok(!labels.has(label.join(' ')), '书衣文字重复 ' + label.join(' '));
    labels.add(label.join(' '));
    assert.equal(onDesk.hash, b.hash);
    assert.equal(onDesk.key, b.hash.slice(0, 16));
    assert.equal(onDesk.made, made);
    assert.ok(!('file' in onDesk || 'rows' in onDesk));
    byKey.delete(b.key);
  }
  assert.equal(byKey.size, 0);
});
