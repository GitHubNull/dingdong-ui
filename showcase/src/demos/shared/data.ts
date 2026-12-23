/**
 * showcase 示例共享数据与样式常量（确定性生成，无随机数）
 */
import type { TreeNode } from '../../../../src/components/ui/types/index.ts'

export * from './factories'

export type InventoryStatus = 'INSTOCK' | 'LOWSTOCK' | 'OUTOFSTOCK'

export interface ProductItem {
  id: number
  code: string
  name: string
  category: string
  price: number
  date: string
  status: string
  rating: number
  quantity: number
  inventoryStatus: InventoryStatus
  image: string
  description: string
}

const NAME_POOL = [
  '无线鼠标', '机械键盘', '保温杯', '护眼台灯', '笔记本', '双肩包', '降噪耳机', '显示器',
  '办公椅', '移动电源', '咖啡杯', '实木书架', '折叠雨伞', '运动水壶', '蓝牙音箱', '高清摄像头',
  '智能手环', '快充充电器', '桌面垫', '静音台钟'
]
// 与 NAME_POOL 一一对应的本地免费开源商品图（来源/许可见 showcase/public/images/README.md）
const PRODUCT_IMAGE_SLUGS = [
  'wireless-mouse', 'mechanical-keyboard', 'insulated-mug', 'desk-lamp', 'notebook',
  'backpack', 'headphones', 'monitor', 'office-chair', 'power-bank',
  'coffee-mug', 'wooden-bookshelf', 'umbrella', 'water-bottle', 'bluetooth-speaker',
  'webcam', 'smart-band', 'fast-charger', 'desk-mat', 'desk-clock'
]
export const AVATAR_IMAGE_COUNT = 10
export function avatarImage(index: number): string {
  return `/images/avatars/avatar-${(index % AVATAR_IMAGE_COUNT) + 1}.webp`
}
const CATEGORY_POOL = ['电子产品', '家居生活', '办公用品', '服饰配件']
const STATUS_POOL = ['在售', '缺货', '停产']
const INVENTORY_POOL: InventoryStatus[] = ['INSTOCK', 'LOWSTOCK', 'OUTOFSTOCK']

export const INVENTORY_LABEL: Record<InventoryStatus, string> = {
  INSTOCK: '有货',
  LOWSTOCK: '库存紧张',
  OUTOFSTOCK: '缺货'
}

export const inventoryBadgeClass: Record<InventoryStatus, string> = {
  INSTOCK: 'bg-green-100 text-green-800',
  LOWSTOCK: 'bg-amber-100 text-amber-800',
  OUTOFSTOCK: 'bg-red-100 text-red-800'
}

export function createProducts(count: number): ProductItem[] {
  return Array.from({ length: count }, (_, i) => {
    const id = i + 1
    return {
      id,
      code: `P-${String(id).padStart(4, '0')}`,
      name: `${NAME_POOL[i % NAME_POOL.length]}${Math.floor(i / NAME_POOL.length) + 1}号`,
      category: CATEGORY_POOL[i % CATEGORY_POOL.length],
      price: ((i * 37) % 900) + 99 + (i % 100) / 100,
      date: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
      status: STATUS_POOL[i % STATUS_POOL.length],
      rating: (i % 5) + 1,
      quantity: (i * 7) % 120,
      inventoryStatus: INVENTORY_POOL[i % INVENTORY_POOL.length],
      image: `/images/products/${PRODUCT_IMAGE_SLUGS[i % PRODUCT_IMAGE_SLUGS.length]}.webp`,
      description: `这是第 ${id} 号商品的详细描述：支持行展开插槽渲染，包含库存、物流与售后说明。`
    }
  })
}

// ---------- 客户（官方 DataTable 客户表 / 多级表头样例） ----------

export type CustomerStatus = 'qualified' | 'unqualified' | 'new' | 'negotiation' | 'renewal' | 'proposal'

export const CUSTOMER_STATUS_LABEL: Record<CustomerStatus, string> = {
  qualified: '已确认',
  unqualified: '未确认',
  new: '新客户',
  negotiation: '谈判中',
  renewal: '续约',
  proposal: '已报价'
}

export const customerBadgeClass: Record<CustomerStatus, string> = {
  qualified: 'bg-green-100 text-green-800',
  unqualified: 'bg-red-100 text-red-800',
  new: 'bg-blue-100 text-blue-800',
  negotiation: 'bg-amber-100 text-amber-800',
  renewal: 'bg-teal-100 text-teal-800',
  proposal: 'bg-violet-100 text-violet-800'
}

export interface CustomerItem {
  id: number
  name: string
  countryName: string
  countryCode: string
  company: string
  date: string
  status: CustomerStatus
  activity: number
  representative: string
  balance: number
  avatar: string
  representativeAvatar: string
}

const CUSTOMER_NAMES = ['张伟', '王芳', '李强', '刘敏', '陈杰', '杨帆', '赵蕾', '周涛', '吴磊', '徐静']
const COMPANY_POOL = ['星河科技', '云帆数据', '北辰软件', '锐进网络', '恒泰咨询', '蓝湾传媒', '光谷电子', '天工制造', '海川物流', '启明教育']
const COUNTRY_POOL = [
  { name: '中国', code: 'CN' },
  { name: '美国', code: 'US' },
  { name: '德国', code: 'DE' },
  { name: '日本', code: 'JP' },
  { name: '法国', code: 'FR' },
  { name: '英国', code: 'GB' },
  { name: '巴西', code: 'BR' },
  { name: '澳大利亚', code: 'AU' }
]
const CUSTOMER_STATUS_POOL: CustomerStatus[] = ['qualified', 'unqualified', 'new', 'negotiation', 'renewal', 'proposal']

export function createCustomers(count: number): CustomerItem[] {
  return Array.from({ length: count }, (_, i) => {
    const country = COUNTRY_POOL[i % COUNTRY_POOL.length]
    return {
      id: i + 1,
      name: CUSTOMER_NAMES[i % CUSTOMER_NAMES.length],
      countryName: country.name,
      countryCode: country.code,
      company: COMPANY_POOL[i % COMPANY_POOL.length],
      date: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
      status: CUSTOMER_STATUS_POOL[i % CUSTOMER_STATUS_POOL.length],
      activity: (i * 13) % 100,
      representative: CUSTOMER_NAMES[(i + 3) % CUSTOMER_NAMES.length],
      balance: ((i * 173) % 5000) + 120,
      avatar: avatarImage(i),
      representativeAvatar: avatarImage(i + 3)
    }
  })
}

// ---------- 时间线 / 活动流 ----------

export type TimelineKind = 'order' | 'payment' | 'delivery' | 'return' | 'user'

export interface TimelineEventItem {
  id: string
  kind: TimelineKind
  title: string
  date: string
  description: string
}

export function createTimelineEvents(): TimelineEventItem[] {
  return [
    { id: 'e1', kind: 'order', title: '订单已创建', date: '2026-11-28 09:24', description: '订单 #10248 已创建，等待支付。' },
    { id: 'e2', kind: 'payment', title: '支付成功', date: '2026-11-28 09:31', description: '微信支付 ¥1,286.00 已到账。' },
    { id: 'e3', kind: 'delivery', title: '商品已发货', date: '2026-11-29 14:02', description: '顺丰速运 SF1320000001 已揽收。' },
    { id: 'e4', kind: 'user', title: '配送员接单', date: '2026-11-29 16:40', description: '配送员林师傅正在派送。' },
    { id: 'e5', kind: 'return', title: '售后申请', date: '2026-11-30 10:15', description: '用户申请更换配件，客服已受理。' }
  ]
}

export interface ActivityFeedItem {
  id: string
  kind: TimelineKind
  who: string
  action: string
  date: string
  avatarImage: string
}

export function createActivityFeed(): ActivityFeedItem[] {
  const kinds: TimelineKind[] = ['order', 'payment', 'delivery', 'return', 'user']
  const actions = ['提交了新订单', '完成了一笔支付', '签收了包裹', '发起了售后申请', '更新了收货地址']
  return Array.from({ length: 8 }, (_, i) => ({
    id: `a${i + 1}`,
    kind: kinds[i % kinds.length],
    who: CUSTOMER_NAMES[i % CUSTOMER_NAMES.length],
    action: actions[i % actions.length],
    date: `2026-11-${String(24 + (i % 6)).padStart(2, '0')} ${String(9 + (i % 10)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`,
    avatarImage: avatarImage(i)
  }))
}

export const statusBadgeClass: Record<string, string> = {
  在售: 'bg-green-100 text-green-800',
  缺货: 'bg-amber-100 text-amber-800',
  停产: 'bg-gray-200 text-gray-600'
}

/** TreeTable：约 23 个节点的文件树（字段直接挂在节点上）；传 count 时生成 count 个根文件夹（分页/滚动演示） */
export function createTreeTableNodes(count?: number): TreeNode[] {
  if (count !== undefined) {
    return Array.from({ length: count }, (_, i) => ({
      key: `root-${i}`,
      name: `项目 ${i + 1}`,
      size: `${(i % 9) + 1}MB`,
      type: '文件夹',
      owner: CUSTOMER_NAMES[i % CUSTOMER_NAMES.length],
      children: [
        { key: `root-${i}-a`, name: `需求-${i + 1}.docx`, size: '120KB', type: '文档', owner: '张三' },
        { key: `root-${i}-b`, name: `设计-${i + 1}.fig`, size: '860KB', type: '设计稿', owner: '李四' }
      ]
    }))
  }
  let seq = 0
  const file = (name: string, size: string, type: string, owner: string, children?: TreeNode[]): TreeNode => {
    seq += 1
    return { key: `n${seq}`, name, size, type, owner, ...(children ? { children } : {}) }
  }
  return [
    file('项目文档', '2.4MB', '文件夹', '张三', [
      file('需求说明书.docx', '320KB', '文档', '张三'),
      file('架构设计.docx', '780KB', '文档', '李四'),
      file('会议纪要', '96KB', '文件夹', '王五', [
        file('周会-1117.md', '12KB', '文档', '王五'),
        file('周会-1124.md', '15KB', '文档', '王五')
      ]),
      file('验收报告.pdf', '1.1MB', '文档', '张三'),
      file('发布清单.xlsx', '210KB', '表格', '赵六')
    ]),
    file('设计资源', '18MB', '文件夹', '李四', [
      file('首页稿.fig', '6.2MB', '设计稿', '李四'),
      file('图标库', '4.8MB', '文件夹', '李四', [
        file('outline.zip', '2.1MB', '压缩包', '李四'),
        file('filled.zip', '2.7MB', '压缩包', '李四')
      ]),
      file('品牌规范.pdf', '5.5MB', '文档', '王五'),
      file('宣传图.png', '1.5MB', '图片', '赵六')
    ]),
    file('代码仓库', '64MB', '文件夹', '赵六', [
      file('src', '40MB', '文件夹', '赵六', [
        file('components', '22MB', '文件夹', '赵六'),
        file('utils', '3MB', '文件夹', '张三'),
        file('main.ts', '4KB', '代码', '张三')
      ]),
      file('README.md', '8KB', '文档', '张三'),
      file('CHANGELOG.md', '22KB', '文档', '李四'),
      file('pnpm-lock.yaml', '900KB', '配置', '王五')
    ])
  ]
}

/** GTree：15 个节点的组织树 */
export function createTreeNodes(): TreeNode[] {
  return [
    {
      key: 'hq',
      label: '总公司',
      icon: 'fas fa-home',
      children: [
        {
          key: 'rd',
          label: '研发中心',
          icon: 'fas fa-code',
          children: [
            { key: 'fe', label: '前端组', icon: 'fas fa-code' },
            { key: 'be', label: '后端组', icon: 'fas fa-server' },
            { key: 'qa', label: '测试组', icon: 'fas fa-bug' }
          ]
        },
        {
          key: 'ops',
          label: '运营中心',
          icon: 'fas fa-tachometer-alt',
          children: [
            { key: 'market', label: '市场部', icon: 'fas fa-star' },
            { key: 'sales', label: '销售部', icon: 'fas fa-user' }
          ]
        },
        {
          key: 'hr',
          label: '人力资源',
          icon: 'fas fa-user',
          children: [
            { key: 'recruit', label: '招聘组', icon: 'fas fa-user' },
            { key: 'training', label: '培训组', icon: 'fas fa-file-alt' }
          ]
        }
      ]
    },
    {
      key: 'branch',
      label: '华东分公司',
      icon: 'fas fa-database',
      children: [
        { key: 'sh', label: '上海办事处', icon: 'fas fa-folder' },
        { key: 'hz', label: '杭州办事处', icon: 'fas fa-folder' },
        {
          key: 'nj',
          label: '南京办事处',
          icon: 'fas fa-folder',
          children: [{ key: 'nj-1', label: '客服一组', icon: 'fas fa-user' }]
        }
      ]
    }
  ]
}

/** GTree DnD 独立数据 */
export function createDndTreeNodes(): TreeNode[] {
  return [
    {
      key: 'inbox',
      label: '收件箱',
      icon: 'fas fa-inbox',
      children: [
        { key: 'mail-1', label: '周报提醒', icon: 'fas fa-file-alt' },
        { key: 'mail-2', label: '系统通知', icon: 'fas fa-file-alt' }
      ]
    },
    {
      key: 'archive',
      label: '归档',
      icon: 'fas fa-folder',
      children: [{ key: 'mail-3', label: '上月总结', icon: 'fas fa-file-alt' }]
    },
    { key: 'trash', label: '回收站', icon: 'fas fa-trash' }
  ]
}

/** 组织架构：ceo → 2 vp → 各 2 员工 */
export function createOrgData(): TreeNode {
  return {
    key: 'ceo',
    label: '总经理 · 陈总',
    children: [
      {
        key: 'vp-tech',
        label: '技术 VP · 刘工',
        children: [
          { key: 't-1', label: '前端主管 · 小王', children: [] },
          { key: 't-2', label: '后端主管 · 小李', children: [] }
        ]
      },
      {
        key: 'vp-biz',
        label: '业务 VP · 周总',
        children: [
          { key: 'b-1', label: '市场经理 · 小赵', children: [] },
          { key: 'b-2', label: '销售经理 · 小钱', children: [] }
        ]
      }
    ]
  }
}

/** 通用按钮/输入样式（避免新增全局 CSS） */
export const btnClass =
  'rounded border border-gray-300 bg-white px-3 py-1 text-sm text-gray-700 hover:bg-gray-100 active:bg-gray-200'
export const btnActiveClass =
  'rounded border border-blue-600 bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700'
export const inputClass =
  'rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none'
