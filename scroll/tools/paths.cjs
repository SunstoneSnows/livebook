// 传入长卷的站内相对网址。构建工具和 serve.py 共用映射，书签和离线资源名保持不变。
const path = require('node:path')
const routes = require('./paths.json')
const root = path.resolve(__dirname, '..')

function sourceFile(url) {
  const name = path.posix.normalize(url)
  if (name.startsWith('/') || name === '..' || name.startsWith('../')) throw Error('无效的站内路径 ' + url)
  const { dir, base, ext } = path.posix.parse(name)
  const exact = routes[name] || routes[name + '/']
  if (typeof exact === 'string') return path.join(root, exact)
  const group = routes[dir + '/*' + ext]
  if (group) return path.join(root, group, base)
  for (let part = dir; part && part !== '.'; part = path.posix.dirname(part)) {
    if (routes[part + '/']) return path.join(root, routes[part + '/'], name.slice(part.length + 1))
  }
  return path.join(root, name)
}

module.exports = { sourceFile }
