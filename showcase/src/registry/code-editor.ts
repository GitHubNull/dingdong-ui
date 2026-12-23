import type { ShowcaseEntry } from './types'

const entry: ShowcaseEntry = {
  name: 'GCodeEditor',
  category: '表单',
  route: 'code-editor',
  intro: '代码编辑器：语法高亮（含 HTTP 报文）、右侧 Minimap、行移动/删除快捷键、查找替换、多级右键菜单、可配图标颜色的行标记与导入导出。',
  importCode: `import { GCodeEditor } from 'dingdong-ui'`,
  examples: [
    {
      title: '语法高亮与完整编辑能力',
      description:
        '`language` 支持 css/js/html/vue3/go/python/json/xml/http 高亮；右侧 Minimap 可点击/拖动定位；工具栏提供撤销重做、复制粘贴、导入导出、软换行、不可打印字符、查找替换与显示设置；支持 Ctrl+↑/↓ 移动行、Ctrl+D 删除行、Ctrl+滚轮 / Ctrl+Shift+± 字号缩放、标尺列、行号悬停复制与带图标/颜色/注释的标记、选中文本背景高亮与编码转换/二维码右键菜单。',
      component: () => import('../demos/legacy/GCodeEditor.vue'),
      code: () => import('../demos/legacy/GCodeEditor.vue?raw')
    },
    {
      title: '自定义右键菜单与标记',
      description:
        '`contextMenu` 可整体替换右键菜单，`contextMenuExtra` 在默认菜单后追加自定义项（支持 `action(context, api)` 与最多 5 级子菜单）；`v-model:bookmarks` 双向同步带注释标记，每个标记可覆盖图标与颜色，悬停已标记图标显示注释与编辑提示；`v-model:highlights` 支持多色背景块、取消与编辑跟随；`shortcuts` 可配置移动行/删除行/缩放等快捷键；`searchNavigation` 配置搜索导航方向键。',
      component: () => import('../demos/legacy/GCodeEditorCustom.vue'),
      code: () => import('../demos/legacy/GCodeEditorCustom.vue?raw')
    },
    {
      title: '折叠、分屏对照、Hex/大小写、多标签与编码存取',
      description:
        '`foldable` 支持 JSON/XML/Go/JS 折叠；`splitLayout`（horizontal/vertical/off）与 `splitScrollMode`（linked/independent/locked）支持同文档分屏对照，锁定图标与提示可配；右键「编码转换」支持可配前缀/分隔符/大小写的 Hex 与 Unhex，「大小写转换」与快捷键作用于选区；`multiTab` 最多 5 个标签并支持跨标签搜索替换；工具栏支持按 `openEncoding`（含 GBK 读取）打开、`saveEncoding`（UTF-8/BOM/UTF-16LE/BE/Latin-1，不支持 GBK 写出）另存并 emit `save-as`（含字节数组）。',
      component: () => import('../demos/legacy/GCodeEditorEnhance.vue'),
      code: () => import('../demos/legacy/GCodeEditorEnhance.vue?raw')
    }
  ]
}

export default entry
