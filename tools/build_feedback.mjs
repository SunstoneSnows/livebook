import {readFile, writeFile} from 'node:fs/promises';

let worker = await readFile('server/feedback-worker.js', 'utf8');
const file = process.env.LIVEBOOK_FEEDBACK_FILE;
if (file) {
  // 只在服务器端脚本中注入表格定位信息。不要复制用户配置或把密钥写进构建产物。
  const {FEISHU_BASE_TOKEN, FEISHU_TABLE_ID} = JSON.parse(await readFile(file, 'utf8'));
  const valid = value => typeof value === 'string' && /^[a-zA-Z0-9_-]+$/.test(value);
  if (!valid(FEISHU_BASE_TOKEN) || !valid(FEISHU_TABLE_ID)) {
    throw new Error('请核对本机反馈配置中的 FEISHU_BASE_TOKEN 和 FEISHU_TABLE_ID。');
  }
  const marker = 'const feedbackTarget = {};';
  if (!worker.includes(marker)) throw new Error('未找到反馈表配置位置。');
  worker = worker.replace(marker, 'const feedbackTarget = ' + JSON.stringify({FEISHU_BASE_TOKEN, FEISHU_TABLE_ID}) + ';');
}
await writeFile('dist/_worker.js', worker);
await writeFile('dist/_routes.json', JSON.stringify({version:1,include:['/api/*'],exclude:[]}));
