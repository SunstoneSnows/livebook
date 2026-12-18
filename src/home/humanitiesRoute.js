import books from './humanitiesIndex.json' with { type: 'json' };

export const humanitiesSubjects = ['语文', '历史', '音乐', '美术'];

export function humanitiesBooks(subject) {
  if (!humanitiesSubjects.includes(subject)) return [];
  const includeArt = subject === '音乐' || subject === '美术';
  return books
    .filter(b => b.made > 0 && (b.subject === subject || (includeArt && b.subject === '艺术')))
    .map(b => ({ ...b, hasContent: b.made > 0 }));
}

const root = (import.meta.env?.VITE_SHANHE_URL?.trim() || '/scroll/').replace(/\/+$/, '') + '/';

// 综合艺术共用同一册，必须保留老师从哪一科进来。
export function humanitiesHref(subject = '', bookKey = '') {
  if (!subject && !bookKey) return root;
  const query = new URLSearchParams({ book: bookKey || 'all', sub: subject });
  return `${root}progress.html?${query}`;
}
