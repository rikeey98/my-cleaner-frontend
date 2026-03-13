import { useState, useRef } from 'react'
import { Tag, Input, Button } from 'antd'
import { PlusOutlined, UnorderedListOutlined, CloseOutlined } from '@ant-design/icons'

interface PathTagInputProps {
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
  color?: 'green' | 'red' | 'default'
  bulkPlaceholder?: string
}

export default function PathTagInput({
  values,
  onChange,
  placeholder = '경로를 입력하고 Enter를 누르세요',
  color = 'default',
  bulkPlaceholder = '여러 경로를 한 줄에 하나씩 입력하거나 붙여넣기 하세요:',
}: PathTagInputProps) {
  const [inputValue, setInputValue] = useState('')
  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkText, setBulkText] = useState('')
  const inputRef = useRef<any>(null)

  const addValue = (val: string) => {
    const trimmed = val.trim()
    if (trimmed && !values.includes(trimmed)) {
      onChange([...values, trimmed])
    }
  }

  const removeValue = (val: string) => {
    onChange(values.filter(v => v !== val))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addValue(inputValue)
      setInputValue('')
    }
  }

  const handleBulkAdd = () => {
    const lines = bulkText
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !values.includes(l))
    onChange([...values, ...lines])
    setBulkText('')
    setBulkOpen(false)
  }

  const tagColor =
    color === 'green' ? '#f0fdf4' : color === 'red' ? '#fff1f0' : undefined
  const tagBorderColor =
    color === 'green' ? '#86efac' : color === 'red' ? '#fca5a5' : undefined
  const tagTextColor =
    color === 'green' ? '#15803d' : color === 'red' ? '#b91c1c' : undefined

  return (
    <div>
      {/* 입력 모드 버튼 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <Button
          size="small"
          icon={<PlusOutlined />}
          onClick={() => { setBulkOpen(false); inputRef.current?.focus() }}
        >
          개별 입력
        </Button>
        <Button
          size="small"
          icon={<UnorderedListOutlined />}
          onClick={() => setBulkOpen(v => !v)}
        >
          여러 경로 추가
        </Button>
      </div>

      {/* 여러 경로 추가 textarea */}
      {bulkOpen && (
        <div style={{ marginBottom: 8, border: '1px solid #d9d9d9', borderRadius: 6, padding: 8 }}>
          <div style={{ marginBottom: 4, color: '#888', fontSize: 12 }}>{bulkPlaceholder}</div>
          <Input.TextArea
            rows={4}
            value={bulkText}
            onChange={e => setBulkText(e.target.value)}
            placeholder={'/var/log/app\n/tmp/cache\n/home/user/old-files'}
          />
          {values.length > 0 && (
            <div style={{ marginTop: 6, fontSize: 12, color: '#666' }}>
              현재 추가된 경로 ({values.length}개):
              <div style={{ marginTop: 4 }}>
                {values.map(v => (
                  <Tag key={v} closable onClose={() => removeValue(v)} style={{ marginBottom: 4 }}>
                    {v}
                  </Tag>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <Button
              type="primary"
              size="small"
              onClick={handleBulkAdd}
              disabled={!bulkText.trim()}
            >
              {bulkText.trim().split('\n').filter(l => l.trim()).length}개 경로 추가
            </Button>
            <Button size="small" onClick={() => { setBulkOpen(false); setBulkText('') }}>
              취소
            </Button>
          </div>
        </div>
      )}

      {/* 태그 목록 + 개별 입력 필드 */}
      <div
        style={{
          minHeight: 38,
          border: '1px solid #d9d9d9',
          borderRadius: 6,
          padding: '4px 8px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 4,
          cursor: 'text',
          background: '#fff',
        }}
        onClick={() => inputRef.current?.focus()}
      >
        {values.map(v => (
          <Tag
            key={v}
            closable
            onClose={e => { e.preventDefault(); removeValue(v) }}
            style={{
              background: tagColor,
              borderColor: tagBorderColor,
              color: tagTextColor,
              margin: 0,
            }}
          >
            {v}
          </Tag>
        ))}
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={values.length === 0 ? placeholder : ''}
          bordered={false}
          style={{ flex: 1, minWidth: 140, padding: 0, height: 24 }}
        />
      </div>

      <div style={{ marginTop: 4, fontSize: 12, color: '#888' }}>
        💡 경로를 입력 후 <kbd>Enter</kbd> 키를 누르면 추가됩니다.
      </div>
    </div>
  )
}
