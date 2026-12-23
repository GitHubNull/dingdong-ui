import { computed, reactive, type Ref } from 'vue'
import type { RadialMenuItem } from '../../types/feedback'
import { applyCodec } from '../httpUtils/httpCodecs'
import { pathOfNode } from '../httpUtils/httpPathOfNode'
import { splitHeadBody } from '../httpUtils/httpTokenizer'
import type { CodecDirection, CodecKind, FoldNode } from '../httpUtils/httpTypes'

export interface HttpPanelExtrasOptions {
  t: (key: string) => string
  isPretty: () => boolean
  sniffType: () => string
  selectedNode: Ref<FoldNode | null>
  selectionText: Ref<string>
  contentText: () => string
}

const CODEC_KINDS: CodecKind[] = ['base64', 'url', 'htmlEntity', 'unicode', 'hex']
const CODEC_LABEL_KEYS: Record<CodecKind, string> = {
  base64: 'ui.httpViewer.codec.base64',
  url: 'ui.httpViewer.codec.url',
  htmlEntity: 'ui.httpViewer.codec.htmlEntity',
  unicode: 'ui.httpViewer.codec.unicode',
  hex: 'ui.httpViewer.codec.hex'
}

/** 面板右键径向菜单：编解码弹窗 + JSON/XML 路径筛选弹窗 */
export function useHttpPanelExtras(options: HttpPanelExtrasOptions) {
  const { t } = options
  const codecModal = reactive({ visible: false, label: '', result: '', error: '' })
  const pathModal = reactive<{ visible: boolean; lang: 'json' | 'xml'; body: string; expression: string }>({
    visible: false, lang: 'json', body: '', expression: ''
  })

  const canPathFilter = computed(() => {
    if (!options.isPretty() || !options.selectedNode.value) return false
    return options.sniffType() === 'json' || options.sniffType() === 'xml'
  })

  function runCodec(kind: CodecKind, direction: CodecDirection): void {
    const r = applyCodec(kind, direction, options.selectionText.value)
    codecModal.label = `${t(CODEC_LABEL_KEYS[kind])} ${direction === 'encode' ? t('ui.httpViewer.codec.encode') : t('ui.httpViewer.codec.decode')}`
    codecModal.result = r.result
    codecModal.error = r.ok ? '' : (r.error ?? t('ui.httpViewer.codec.failed'))
    codecModal.visible = true
  }

  function openPathFilter(lang: 'json' | 'xml', node: FoldNode): void {
    pathModal.lang = lang
    pathModal.body = splitHeadBody(options.contentText()).body
    pathModal.expression = pathOfNode(node, lang)
    pathModal.visible = true
  }

  const radialItems = computed<RadialMenuItem[]>(() => {
    const items: RadialMenuItem[] = []
    const hasSelection = options.selectionText.value !== ''
    const directions: CodecDirection[] = ['encode', 'decode']
    for (const dir of directions) {
      items.push({
        id: `codec-${dir}`,
        label: `${t('ui.httpViewer.codec.menu')} · ${dir === 'encode' ? t('ui.httpViewer.codec.encode') : t('ui.httpViewer.codec.decode')}`,
        disabled: !hasSelection,
        children: CODEC_KINDS.map(kind => ({
          id: `codec-${dir}-${kind}`,
          label: t(CODEC_LABEL_KEYS[kind]),
          command: () => runCodec(kind, dir)
        }))
      })
    }
    if (canPathFilter.value && options.selectedNode.value) {
      const lang = options.sniffType() === 'json' ? 'json' : 'xml'
      items.push({
        id: 'path-filter',
        label: lang === 'json' ? t('ui.httpViewer.pathFilter.jsonPath') : t('ui.httpViewer.pathFilter.xpath'),
        command: () => openPathFilter(lang, options.selectedNode.value!)
      })
    }
    return items
  })

  return { codecModal, pathModal, radialItems }
}
