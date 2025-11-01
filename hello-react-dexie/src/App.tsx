import './App.css'
import type { MyForm } from './types'
import { useDraft } from './useDraft'

// ID は戦略的な設計をされたい. 互換破壊を発生させたら版を上げるとか.
// 雑案:
// prod:hearing-sheet:{tenantId}:{userId}:{caseId}:v3
// prod:hearing-sheet:{tenantId}:{userId}:temp-{uuid}:v3
const DRAFT_ID = 'hearing-sheet:v1'

const initialForm: MyForm = {
  customerName: '',
  phone: '',
  category: '見積り依頼',
  notes: ''
}

export default function App() {
  const { value, setValue, loaded, clearDraft } = useDraft(DRAFT_ID, initialForm)

  const onChange =
    <K extends keyof MyForm>(field: K) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const v = e.target.value
        setValue(prev => ({ ...prev, [field]: v }))
      }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fakeApiSave(value)
    await clearDraft()
    alert('保存しました(ドラフト削除済み)')
  }

  if (!loaded) return <div style={{ padding: 24 }}>読み込み中…</div>

  return (
    <div style={{ padding: 24, maxWidth: 720 }}>
      <h1>ヒアリングシート</h1>
      <form onSubmit={onSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>
            顧客名:
            <input
              type='text'
              value={value.customerName}
              onChange={onChange('customerName')}
              placeholder='山田 太郎'
            />
          </label>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label>
            電話番号:
            <input
              type='tel'
              value={value.phone}
              onChange={onChange('phone')}
              placeholder='0x0-xxxx-xxxx'
            />
          </label>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label>
            要件分類:
            <select value={value.category} onChange={onChange('category')}>
              <option value='見積り依頼'>見積り依頼</option>
              <option value='製品質問'>製品質問</option>
              <option value='障害連絡'>障害連絡</option>
              <option value='その他'>その他</option>
            </select>
          </label>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label>
            メモ:
            <textarea
              rows={6}
              value={value.notes}
              onChange={onChange('notes')}
              placeholder='メモしを入力(自動保存)'
            />
          </label>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type='submit'>登録(API保存)</button>
          <button
            type='button'
            onClick={async () => {
              await clearDraft()
              setValue(initialForm)
            }}
          >
            下書きを破棄
          </button>
        </div>
      </form>

      <p style={{ marginTop: 16, fontSize: 12, opacity: 0.7 }}>
        入力は数百ミリ秒ごとに自動保存されます。ページ遷移やリロードでも復元されます。
      </p>
    </div>
  )
}

function fakeApiSave(payload: MyForm) {
  return new Promise<void>(res => setTimeout(res, 600))
}
