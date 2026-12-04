import { resolve } from 'node:path'
import ts from 'typescript'
import { expect, it } from 'vitest'

it('public basic types accept actual contracts and reject unimplemented fields', () => {
  const program = ts.createProgram([resolve(process.cwd(), 'test/basic/typeContracts.ts')], {
    noEmit: true, strict: true, skipLibCheck: true, target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.NodeJs, types: []
  })
  const errors = ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
  expect(errors).toEqual([])
})
