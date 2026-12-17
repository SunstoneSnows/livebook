// 发布脚本用：比较 <base> 和 HEAD（或给定的 <head>）的 src/style.css，改到的规则如果都只作用于首页，打印 home，否则打印 all。
// 只作用于首页 = 这条规则的每个选择器里，都至少有一个类名只在 src/home/ 的代码里出现（别处的代码生成不出带这个类的元素，活页页面就匹配不到）。
// 用法：node tools/css-scope.mjs <base> [<head>，默认 HEAD]
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const base = process.argv[2], head = process.argv[3] || 'HEAD';
const css = (rev) => execFileSync('git', ['show', `${rev}:src/style.css`], { encoding: 'utf8' });

// 拆成规则：键 = 所在的 @media 等 + 选择器，值 = 这个键依次出现的声明块（同一选择器可以写好几处）
function rules(text) {
  const out = new Map(), ctx = [];
  text = text.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0, start = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '{') {
      const prelude = text.slice(start, i).trim().replace(/\s+/g, ' ');
      if (/^@(media|supports|container|layer)\b/.test(prelude)) { ctx.push(prelude); start = ++i; continue; }
      let depth = 1, j = i + 1;
      while (j < text.length && depth) { if (text[j] === '{') depth++; else if (text[j] === '}') depth--; j++; }
      const key = [...ctx, prelude].join(' | ');
      out.set(key, [...(out.get(key) || []), text.slice(i + 1, j - 1).replace(/\s+/g, ' ').trim()]);
      i = start = j;
    } else if (c === '}') { ctx.pop(); start = ++i; }
    else { if (c === ';') start = i + 1; i++; }
  }
  return out;
}

// 首页代码和其余代码（活页、阅读器、外壳、index.html）
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(join(dir, e.name)) : /\.(js|mjs|html)$/.test(e.name) ? [join(dir, e.name)] : []);
const all = [...files('src'), 'index.html'];
const homeCode = all.filter((f) => f.startsWith('src/home/')).map((f) => readFileSync(f, 'utf8')).join('\n');
const otherCode = all.filter((f) => !f.startsWith('src/home/')).map((f) => readFileSync(f, 'utf8')).join('\n');
const homeOnlyClass = (name) => homeCode.includes(name) && !otherCode.includes(name);
const homeOnlySelector = (sel) => [...sel.matchAll(/\.([A-Za-z_][\w-]*)/g)].some((m) => homeOnlyClass(m[1]));

const a = rules(css(base)), b = rules(css(head));
const changed = [...new Set([...a.keys(), ...b.keys()])].filter((k) => JSON.stringify(a.get(k)) !== JSON.stringify(b.get(k)));
const wide = changed.filter((k) => !k.split(' | ').at(-1).split(',').every(homeOnlySelector));
for (const k of wide) console.error(`  不只作用于首页：${k}`);
console.log(wide.length ? 'all' : 'home');
