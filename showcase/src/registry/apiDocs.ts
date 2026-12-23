import basicDocs from '../../../doc/参考/基础.md?raw'
import formDocs from '../../../doc/参考/表单.md?raw'
import displayDocs from '../../../doc/参考/展示.md?raw'
import httpViewerDocs from '../../../doc/参考/展示-报文.md?raw'
import screenshotAnnotatorDocs from '../../../doc/参考/展示-标注.md?raw'
import binaryEditorDocs from '../../../doc/参考/展示-二进制.md?raw'
import dataTableDocs from '../../../doc/参考/数据表格.md?raw'
import treeListDocs from '../../../doc/参考/树与列表.md?raw'
import navigationDocs from '../../../doc/参考/导航.md?raw'
import feedbackDocs from '../../../doc/参考/反馈.md?raw'
import layoutDocs from '../../../doc/参考/布局.md?raw'
import iconDocs from '../../../doc/参考/图标.md?raw'

const sources = [
  basicDocs,
  formDocs,
  displayDocs,
  httpViewerDocs,
  screenshotAnnotatorDocs,
  binaryEditorDocs,
  dataTableDocs,
  treeListDocs,
  navigationDocs,
  feedbackDocs,
  layoutDocs,
  iconDocs
]

/** 从 doc/参考 各分包页抽取 `## <name>` 小节正文（到下一个二级标题为止） */
export function componentApiSection(name: string): string | undefined {
  const heading = new RegExp(`^## ${name}(?:[（(].*)?$`)
  for (const md of sources) {
    const lines = md.split('\n')
    const start = lines.findIndex((line) => heading.test(line.trim()))
    if (start < 0) continue
    let end = lines.findIndex((line, index) => index > start && /^## /.test(line))
    if (end < 0) end = lines.length
    const section = lines.slice(start + 1, end).join('\n').trim()
    if (section) return section
  }
  return undefined
}
