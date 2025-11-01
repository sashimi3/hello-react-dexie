import type { Table } from 'dexie'
import Dexie from 'dexie'
import type { MyForm } from './types'

export type Draft = {
  id: string
  data: MyForm
  updatedAt: number
}

class DB extends Dexie {
  drafts!: Table<Draft, string>

  constructor() {
    super('hearing-app')
    this.version(1).stores({
      drafts: 'id, updatedAt'
    })
  }
}

export const db = new DB()

export const saveDraft = async (id: string, data: MyForm) => {
  const rec: Draft = { id, data, updatedAt: Date.now() }
  await db.drafts.put(rec)
}

export const loadDraft = (id: string) => db.drafts.get(id)

export const removeDraft = async (id: string) => {
  await db.drafts.delete(id)
}
