/**
 * 通过 Vite glob 加载 docs 下 Markdown（只读预览）
 */

const loaders = import.meta.glob('../../../docs/**/*.md', {
  query: '?raw',
  import: 'default'
}) as Record<string, () => Promise<string>>

/**
 * @param docPath 相对 docs/ 的路径，如 `README.md` 或 `00-项目整体规划/xxx.md`
 */
export async function loadDocMarkdown(docPath: string): Promise<string> {
  const normalized = docPath.replace(/^\/+/, '').replace(/\\/g, '/')
  if (!normalized || normalized.includes('..') || !normalized.endsWith('.md')) {
    throw new Error(`非法文档路径：${docPath}`)
  }
  const suffix = `/docs/${normalized}`
  const key = Object.keys(loaders).find((k) => k.replace(/\\/g, '/').endsWith(suffix))
  if (!key) {
    throw new Error(`未找到文档文件：docs/${normalized}`)
  }
  const content = await loaders[key]()
  return typeof content === 'string' ? content : String(content)
}
