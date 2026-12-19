// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import { applyCodec } from '@/components/ui/display/httpUtils/httpCodecs'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('httpCodecs', () => {
  describe('base64', () => {
    it('ASCII 往返', () => {
      const enc = applyCodec('base64', 'encode', 'hello')
      expect(enc).toEqual({ ok: true, result: 'aGVsbG8=' })
      expect(applyCodec('base64', 'decode', enc.result)).toEqual({ ok: true, result: 'hello' })
    })

    it('UTF-8 中文往返', () => {
      const enc = applyCodec('base64', 'encode', '叮咚')
      expect(enc.ok).toBe(true)
      expect(applyCodec('base64', 'decode', enc.result)).toEqual({ ok: true, result: '叮咚' })
    })

    it('非法输入返回错误', () => {
      const r = applyCodec('base64', 'decode', '!!!')
      expect(r.ok).toBe(false)
      expect(r.error).toBeTruthy()
    })
  })

  describe('url', () => {
    it('往返含特殊字符与中文', () => {
      const enc = applyCodec('url', 'encode', 'a=b&c=叮')
      expect(enc.result).toBe('a%3Db%26c%3D%E5%8F%AE')
      expect(applyCodec('url', 'decode', enc.result).result).toBe('a=b&c=叮')
    })

    it('非法百分号序列报错', () => {
      expect(applyCodec('url', 'decode', '%zz').ok).toBe(false)
    })
  })

  describe('htmlEntity', () => {
    it('编码五个基本实体', () => {
      expect(applyCodec('htmlEntity', 'encode', `<a b="c">'&`).result).toBe(
        '&lt;a b=&quot;c&quot;&gt;&#39;&amp;'
      )
    })

    it('解码命名实体与数字实体', () => {
      expect(applyCodec('htmlEntity', 'decode', '&lt;&amp;&#65;&#x42;').result).toBe('<&AB')
    })

    it('未知实体保持原样', () => {
      expect(applyCodec('htmlEntity', 'decode', '&unknown;').result).toBe('&unknown;')
    })
  })

  describe('unicode', () => {
    it('往返中文', () => {
      const enc = applyCodec('unicode', 'encode', '叮咚')
      expect(enc.result).toBe('\\u53ee\\u549a')
      expect(applyCodec('unicode', 'decode', enc.result).result).toBe('叮咚')
    })

    it('代理对（emoji）编码为两个 \\u', () => {
      const enc = applyCodec('unicode', 'encode', '😀')
      expect(enc.result).toBe('\\ud83d\\ude00')
      expect(applyCodec('unicode', 'decode', enc.result).result).toBe('😀')
    })
  })

  describe('hex', () => {
    it('编码为空格分隔双位 hex', () => {
      expect(applyCodec('hex', 'encode', 'AB').result).toBe('41 42')
    })

    it('解码容忍空格/逗号分隔', () => {
      expect(applyCodec('hex', 'decode', '41 42').result).toBe('AB')
      expect(applyCodec('hex', 'decode', '41,42').result).toBe('AB')
      expect(applyCodec('hex', 'decode', '4142').result).toBe('AB')
    })

    it('奇数位或非法字符报错', () => {
      expect(applyCodec('hex', 'decode', '412').ok).toBe(false)
      expect(applyCodec('hex', 'decode', 'zz').ok).toBe(false)
    })
  })
})
