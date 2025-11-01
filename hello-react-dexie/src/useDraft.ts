import { useEffect, useMemo, useState } from 'react'
import { loadDraft, removeDraft, saveDraft } from './db'
import type { MyForm } from './types'
import { debounce } from './utils/debounce'

export function useDraft(draftId: string, initialValue: MyForm) {
  const [value, setValue] = useState<MyForm>(initialValue)
  const [loaded, setLoaded] = useState(false)

  const debouncedSave = useMemo(
    () =>
      debounce((...args: unknown[]) => {
        const v = args[0] as MyForm
        saveDraft(draftId, v).catch((e) => {
          console.warn('Failed to save draft', e)
        })
      }, 500),
    [draftId]
  )

  useEffect(() => {
    if (loaded) debouncedSave(value)
  }, [value, loaded, debouncedSave])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const rec = await loadDraft(draftId)
        if (alive && rec?.data) setValue(rec.data)
      } catch (e) {
        console.warn('Failed to load draft', e)
      } finally {
        if (alive) setLoaded(true)
      }
    })()
    return () => {
      alive = false
    }
  }, [draftId])

  const clearDraft = async () => {
    try {
      await removeDraft(draftId)
    } finally {
      // no-op
    }
  }

  return { value, setValue, loaded, clearDraft }
}
