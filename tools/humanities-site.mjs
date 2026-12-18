// 长卷有自己的经典脚本、相对链接和公开文件清单。只接入网页导出物，原目录不交给 Vite。
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { appendFile, copyFile, lstat, mkdir, readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { loadEnv, send } from 'vite';

const run = promisify(execFile);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};

// 在模块转换和 SPA 回退之前接管这一段路径，缺文件时不能回落到原稿或书桌。
function serveSite(getDirectory) {
  return async (req, res, next) => {
    const [url] = req.url.split('?', 1);
    if (url !== '/scroll' && !url.startsWith('/scroll/')) return next();
    const missing = () => res.writeHead(404).end();
    if (!getDirectory || !['GET', 'HEAD'].includes(req.method)) return missing();
    if (url === '/scroll') return res.writeHead(308, { Location: '/scroll/' + req.url.slice(url.length) }).end();
    let name;
    try { name = decodeURIComponent(url.slice('/scroll/'.length)); } catch { return missing(); }
    if (name.endsWith('/') || name === '') name += 'index.html';
    if (name.includes('\\') || name.includes('\0') || name.split('/').some(part => !part || part.startsWith('.'))) return missing();
    try {
      const file = path.join(await getDirectory(), name);
      const data = await readFile(file);
      send(req, res, data, types[path.extname(name)] || 'application/octet-stream', {});
    } catch (error) {
      if (['ENOENT', 'EISDIR', 'ENOTDIR'].includes(error.code)) return missing();
      next(error);
    }
  };
}

export function humanitiesSite() {
  let script, temporary, exporting, media;
  async function exportSite(dir) {
    const extra = media ? ['--readings-from', path.join(media, 'scroll')] : [];
    await run('python3', ['-B', script, '--build-web', dir, ...extra]);
    if (media) {
      // 只取本次书桌已收录的书衣，绝不递归复制发布机的素材目录。
      const books = JSON.parse(await readFile(new URL('../src/home/humanitiesIndex.json', import.meta.url), 'utf8'));
      await mkdir(path.join(dir, 'covers'));
      for (const { key } of books) {
        if (!/^[0-9a-f]{16}$/.test(key)) throw new Error('无效的课本标识');
        const src = path.join(media, 'src/home/folio/covers', key + '.jpg');
        const info = await lstat(src);
        if (!info.isFile() || !info.size) throw new Error('缺少书衣 ' + key);
        await copyFile(src, path.join(dir, 'covers', key + '.jpg'));
      }
    }
    return dir;
  }
  function devDirectory() {
    temporary ??= mkdtempSync(path.join(tmpdir(), 'livebook-shanhe-'));
    // 多个首屏请求共用一次导出。临时缺文件时，下一次访问允许重试。
    return exporting ??= exportSite(path.join(temporary, 'scroll')).catch(error => {
      exporting = undefined;
      throw error;
    });
  }
  return {
    name: 'livebook-humanities',
    config({ root = process.cwd() }, { mode, command }) {
      const web = mode !== 'offline';
      const external = web && loadEnv(mode, root, 'VITE_SHANHE_URL').VITE_SHANHE_URL?.trim();
      const source = path.resolve(root, 'scroll/serve.py');
      if (web && !external && existsSync(source)) script = source;
      if (web && command === 'build' && process.env.LIVEBOOK_SCROLL_MEDIA) {
        if (!script) throw new Error('正式站需要同站 /scroll/ 入口');
        media = path.resolve(process.env.LIVEBOOK_SCROLL_MEDIA);
      }
      if (web && !external && !script) console.warn('缺少 scroll/serve.py，已隐藏山河人间入口。可设置 VITE_SHANHE_URL 指向独立站点。');
      return {
        define: { __HAS_SHANHE__: Boolean(external || script), __SHANHE_SITE_COVERS__: Boolean(media) },
        optimizeDeps: { entries: ['index.html'] },
        server: {
          watch: { ignored: ['**/scroll/**'] },
          // Vite 的 deny 会覆盖默认值。保留原有保护，同时阻止 /@fs/ 读取长卷的原稿和预览。
          fs: { deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**', '**/scroll/**'] },
        },
      };
    },
    configureServer(server) {
      server.middlewares.use(serveSite(script && devDirectory));
    },
    configurePreviewServer({ config, middlewares }) {
      const dir = path.resolve(config.root, config.build.outDir, 'scroll');
      middlewares.use(serveSite(() => dir));
    },
    writeBundle: {
      sequential: true, // 等书桌先写入站点根目录的 _headers
      async handler({ dir }) {
        if (!script) return;
        const target = await exportSite(path.join(dir, 'scroll'));
        const headers = path.join(target, '_headers');
        const rules = (await readFile(headers, 'utf8')).replace(/^\//gm, '/scroll/');
        await appendFile(path.join(dir, '_headers'), '\n/scroll/\n  Cache-Control: public, max-age=0, must-revalidate\n' + rules);
        await unlink(headers);
      },
    },
    async closeBundle() {
      if (!temporary) return;
      await exporting.catch(() => {});
      rmSync(temporary, { recursive: true, force: true });
    },
  };
}
