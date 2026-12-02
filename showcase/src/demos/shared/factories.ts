/**
 * showcase 示例共享数据工厂（第二部分）
 *
 * 从 data.ts 拆出以满足单文件 ≤500 行约束；统一经 data.ts 再导出，
 * 演示代码只从 '../shared/data' 导入。
 */
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'

// ---------- 多级表头销售数据 ----------

export interface SalesRow {
  id: number
  product: string
  lastYearSales: number
  lastYearProfit: number
  thisYearSales: number
  thisYearProfit: number
  lastYearQ1: number
  lastYearQ2: number
  lastYearQ3: number
  lastYearQ4: number
}

export function createSalesRows(): SalesRow[] {
  return ['无线鼠标', '机械键盘', '显示器', '办公椅', '降噪耳机', '移动电源'].map((product, i) => ({
    id: i + 1,
    product,
    lastYearSales: 120 + i * 37,
    lastYearProfit: 24 + i * 6,
    thisYearSales: 150 + i * 41,
    thisYearProfit: 30 + i * 7,
    lastYearQ1: 28 + i * 3,
    lastYearQ2: 31 + i * 4,
    lastYearQ3: 34 + i * 5,
    lastYearQ4: 37 + i * 6
  }))
}

// ---------- 车辆（万行虚拟滚动） ----------

export interface VehicleItem {
  vin: string
  brand: string
  year: number
  color: string
}

const VEHICLE_BRANDS = ['比亚迪', '蔚来', '小鹏', '理想', '极氪', '问界', '零跑', '埃安']
const VEHICLE_COLORS = ['珍珠白', '曜石黑', '星空蓝', '熔岩橙', '钛金灰', '翡翠绿']

export function createVehicles(count: number): VehicleItem[] {
  return Array.from({ length: count }, (_, i) => ({
    vin: `VIN${String(i + 1).padStart(7, '0')}`,
    brand: VEHICLE_BRANDS[i % VEHICLE_BRANDS.length],
    year: 2018 + (i % 8),
    color: VEHICLE_COLORS[i % VEHICLE_COLORS.length]
  }))
}

// ---------- InputTags 建议 ----------

export function createTagSuggestions(): string[] {
  return ['中国', '美国', '德国', '日本', '法国', '英国', '巴西', '澳大利亚']
}

export function createGroupedTagSuggestions(): { label: string; items: string[] }[] {
  return [
    { label: '前端框架', items: ['Vue', 'React', 'Svelte', 'Angular'] },
    { label: '构建工具', items: ['Vite', 'Webpack', 'Rollup', 'esbuild'] },
    { label: '测试工具', items: ['Vitest', 'Jest', 'Cypress', 'Playwright'] }
  ]
}

// ---------- SpeedDial 动作 ----------

export function createSpeedDialActions(): { label: string; icon: string }[] {
  return [
    { label: '编辑', icon: 'fas fa-pen' },
    { label: '收藏', icon: 'fas fa-star' },
    { label: '下载', icon: 'fas fa-download' },
    { label: '分享', icon: 'fas fa-share' },
    { label: '删除', icon: 'fas fa-trash' }
  ]
}

// ---------- 分页画廊 ----------

export interface GalleryItem {
  id: number
  title: string
  tone: string
}

const GALLERY_TONES = [
  'from-sky-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-violet-500 to-purple-600',
  'from-cyan-500 to-blue-600',
  'from-lime-500 to-green-600',
  'from-fuchsia-500 to-rose-600'
]

export function createGalleryItems(count: number): GalleryItem[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: `作品 ${i + 1}`,
    tone: GALLERY_TONES[i % GALLERY_TONES.length]
  }))
}

// ---------- 文件树（Tree 官方 FileNode 风格） ----------

export function createFileTreeNodes(): TreeNode[] {
  return [
    {
      key: '0',
      label: '应用',
      children: [
        { key: '0-0', label: '日历' },
        { key: '0-1', label: '邮件' },
        { key: '0-2', label: '备忘录' }
      ]
    },
    {
      key: '1',
      label: '文档',
      children: [
        {
          key: '1-0',
          label: '工作',
          children: [
            { key: '1-0-0', label: '预算.xlsx' },
            { key: '1-0-1', label: '会议纪要.docx' }
          ]
        },
        { key: '1-1', label: '发票.pdf' }
      ]
    },
    { key: '2', label: '下载' }
  ]
}

/** 递归收集所有节点 key（Select All 演示用） */
export function collectKeys(nodes: TreeNode[]): string[] {
  const keys: string[] = []
  const walk = (list: TreeNode[]): void => {
    for (const node of list) {
      if (node.key !== undefined) keys.push(String(node.key))
      if (node.children?.length) walk(node.children)
    }
  }
  walk(nodes)
  return keys
}
