import { Modal, Tag, Alert, Button } from 'antd'
import { MailOutlined, BellOutlined, FolderOpenOutlined, StopOutlined, PlayCircleOutlined } from '@ant-design/icons'
import type { Disk } from '../types'

interface ConfirmModalProps {
  open: boolean
  disk: Disk | null
  onCancel: () => void
  onConfirm: () => void
  loading?: boolean
}

export default function ConfirmModal({ open, disk, onCancel, onConfirm, loading }: ConfirmModalProps) {
  if (!disk) return null

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      title={
        <div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>정리 작업 확인</div>
          <div style={{ fontWeight: 400, fontSize: 13, color: '#888', marginTop: 2 }}>{disk.disk_path}</div>
        </div>
      }
      width={520}
      centered
    >
      <Alert
        message={
          <span>
            <strong>주의:</strong> 아래 설정에 따라 파일이 영구적으로 삭제됩니다. 설정을 확인하고 진행하세요.
          </span>
        }
        type="warning"
        style={{ marginBottom: 16 }}
      />

      {/* 이메일 알림 */}
      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>
          <MailOutlined style={{ color: '#3b82f6' }} /> 이메일 알림
        </div>
        <div style={{ color: '#555', marginTop: 4 }}>
          수신자: {disk.recipients || '—'}
        </div>
      </div>

      {/* 알람 임계값 */}
      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>
          <BellOutlined style={{ color: '#f59e0b' }} /> 알람 임계값
        </div>
        <div style={{ color: '#555', marginTop: 4 }}>
          디스크 사용률 <strong>{disk.threshold_pct}%</strong> 이상 시 알림
        </div>
      </div>

      {/* 정리 대상 경로 */}
      <div style={sectionStyle}>
        <div style={sectionTitleStyle}>
          <FolderOpenOutlined style={{ color: '#22c55e' }} /> 정리 대상 경로
        </div>
        <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {disk.include_paths.length > 0
            ? disk.include_paths.map(p => (
                <Tag key={p} style={{ background: '#f0fdf4', borderColor: '#86efac', color: '#15803d' }}>
                  {p}
                </Tag>
              ))
            : <span style={{ color: '#aaa' }}>없음</span>
          }
        </div>
      </div>

      {/* 제외 경로 */}
      <div style={{ ...sectionStyle, marginBottom: 0 }}>
        <div style={sectionTitleStyle}>
          <StopOutlined style={{ color: '#ef4444' }} /> 제외 경로
        </div>
        <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {disk.exclude_paths.length > 0
            ? disk.exclude_paths.map(p => (
                <Tag key={p} style={{ background: '#fff1f0', borderColor: '#fca5a5', color: '#b91c1c' }}>
                  {p}
                </Tag>
              ))
            : <span style={{ color: '#aaa' }}>없음</span>
          }
        </div>
      </div>

      {/* 버튼 */}
      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        <Button style={{ flex: 1 }} onClick={onCancel} disabled={loading}>
          취소
        </Button>
        <Button
          type="primary"
          danger
          style={{ flex: 1, background: '#dc2626', borderColor: '#dc2626' }}
          icon={<PlayCircleOutlined />}
          onClick={onConfirm}
          loading={loading}
        >
          정리 시작
        </Button>
      </div>
    </Modal>
  )
}

const sectionStyle: React.CSSProperties = {
  border: '1px solid #f0f0f0',
  borderRadius: 8,
  padding: '12px 16px',
  marginBottom: 12,
}

const sectionTitleStyle: React.CSSProperties = {
  fontWeight: 600,
  fontSize: 14,
  display: 'flex',
  alignItems: 'center',
  gap: 6,
}
