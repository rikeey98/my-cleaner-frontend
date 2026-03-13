import { Select, Card, Descriptions, Progress, Button, Tag, Typography } from 'antd'
import {
  SettingOutlined, MailOutlined, BellOutlined,
  FolderOpenOutlined, StopOutlined, PlayCircleOutlined,
  EditOutlined, InfoCircleOutlined,
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { api } from '../api'
import { useAppStore } from '../store/appStore'

const { Text } = Typography

function formatBytes(bytes: number): string {
  const gb = bytes / 1024 ** 3
  if (gb >= 1) return `${gb.toFixed(0)} GB`
  const mb = bytes / 1024 ** 2
  return `${mb.toFixed(0)} MB`
}

export default function DashboardPage() {
  const { selectedDiskId, setSelectedDiskId, setActiveTab, setConfirmModalOpen } = useAppStore()

  const { data: disks = [] } = useQuery({
    queryKey: ['disks'],
    queryFn: api.getDisks,
  })

  const { data: disk } = useQuery({
    queryKey: ['disk', selectedDiskId],
    queryFn: () => api.getDisk(selectedDiskId!),
    enabled: !!selectedDiskId,
  })

  const usagePct = disk?.usage_pct ?? 0
  const usageColor = usagePct >= (disk?.threshold_pct ?? 80) ? '#ef4444' : '#3b82f6'

  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
      {/* ── 좌측 패널 ── */}
      <div style={{ flex: '1 1 0', minWidth: 0 }}>

        {/* 디스크 선택 */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8, fontWeight: 500, color: '#555' }}>디스크 선택</div>
          <Select
            style={{ width: '100%' }}
            placeholder="디스크를 선택하세요"
            value={selectedDiskId}
            onChange={setSelectedDiskId}
            options={disks.map(d => ({
              value: d.disk_id,
              label: (
                <span>
                  <strong>{d.disk_name}</strong>
                  <Text type="secondary" style={{ marginLeft: 8, fontSize: 12 }}>
                    {d.disk_path} · {d.usage_pct.toFixed(0)}% 사용
                  </Text>
                </span>
              ),
            }))}
          />
        </Card>

        {/* 디스크 상세 정보 */}
        <Card title="디스크 상세 정보" style={{ marginBottom: 16 }}>
          {disk ? (
            <Descriptions column={1} size="small" labelStyle={{ color: '#888', width: 110 }}>
              <Descriptions.Item label="디스크">{disk.disk_path}</Descriptions.Item>
              <Descriptions.Item label="마운트 포인트">{disk.disk_path}</Descriptions.Item>
              <Descriptions.Item label="전체 용량">{formatBytes(disk.total_bytes)}</Descriptions.Item>
              <Descriptions.Item label="사용됨">{formatBytes(disk.used_bytes)}</Descriptions.Item>
              <Descriptions.Item label="사용 가능">{formatBytes(disk.free_bytes)}</Descriptions.Item>
              <Descriptions.Item label="사용률">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                  <Progress
                    percent={Math.round(usagePct)}
                    strokeColor={usageColor}
                    style={{ flex: 1 }}
                    size="small"
                  />
                  <span style={{ fontWeight: 600, color: usageColor, whiteSpace: 'nowrap' }}>
                    {usagePct.toFixed(0)}%
                  </span>
                </div>
              </Descriptions.Item>
            </Descriptions>
          ) : (
            <div style={{ color: '#aaa', textAlign: 'center', padding: '20px 0' }}>
              디스크를 선택해주세요
            </div>
          )}
        </Card>

        {/* 파일 정리 */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>파일 정리</div>
              <div style={{ color: '#888', fontSize: 13 }}>오른쪽 패널의 설정에 따라 파일들을 삭제합니다.</div>
            </div>
            <Button
              type="primary"
              danger
              size="large"
              icon={<PlayCircleOutlined />}
              disabled={!disk}
              onClick={() => setConfirmModalOpen(true)}
              style={{ background: '#dc2626', borderColor: '#dc2626', minWidth: 120 }}
            >
              정리 시작
            </Button>
          </div>
        </Card>
      </div>

      {/* ── 우측 패널 ── */}
      <div style={{ width: 300, flexShrink: 0 }}>
        <Card
          title={
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <SettingOutlined style={{ color: '#3b82f6' }} /> 현재 설정
            </span>
          }
          extra={
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => setActiveTab('settings')}
            >
              편집
            </Button>
          }
          style={{ marginBottom: 12 }}
        >
          {disk ? (
            <>
              {/* 이메일 알림 */}
              <div style={settingSection}>
                <div style={settingTitle}>
                  <MailOutlined style={{ color: '#3b82f6' }} /> 이메일 알림
                </div>
                <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>
                  수신자:<br />
                  <span style={{ fontFamily: 'monospace' }}>{disk.recipients || '—'}</span>
                </div>
              </div>

              {/* 알람 임계값 */}
              <div style={settingSection}>
                <div style={settingTitle}>
                  <BellOutlined style={{ color: '#f59e0b' }} /> 알람 임계값
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                  <Progress
                    percent={disk.threshold_pct}
                    strokeColor="#f59e0b"
                    style={{ flex: 1 }}
                    size="small"
                    showInfo={false}
                  />
                  <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{disk.threshold_pct}%</span>
                </div>
                <div style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>디스크 사용률 기준</div>
              </div>

              {/* 포함 경로 */}
              <div style={settingSection}>
                <div style={settingTitle}>
                  <FolderOpenOutlined style={{ color: '#22c55e' }} /> 포함 경로
                </div>
                <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {disk.include_paths.length > 0
                    ? disk.include_paths.map(p => (
                        <Tag key={p} style={{ background: '#f0fdf4', borderColor: '#86efac', color: '#15803d', fontSize: 11 }}>
                          {p}
                        </Tag>
                      ))
                    : <span style={{ fontSize: 12, color: '#aaa' }}>없음</span>
                  }
                </div>
              </div>

              {/* 제외 경로 */}
              <div style={{ ...settingSection, marginBottom: 0 }}>
                <div style={settingTitle}>
                  <StopOutlined style={{ color: '#ef4444' }} /> 제외 경로
                </div>
                <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {disk.exclude_paths.length > 0
                    ? disk.exclude_paths.map(p => (
                        <Tag key={p} style={{ background: '#fff1f0', borderColor: '#fca5a5', color: '#b91c1c', fontSize: 11 }}>
                          {p}
                        </Tag>
                      ))
                    : <span style={{ fontSize: 12, color: '#aaa' }}>없음</span>
                  }
                </div>
              </div>
            </>
          ) : (
            <div style={{ color: '#aaa', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>
              디스크를 선택하면 설정이 표시됩니다.
            </div>
          )}
        </Card>

        {/* 팁 */}
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: 8,
            padding: '10px 14px',
            fontSize: 12,
            color: '#78350f',
            display: 'flex',
            gap: 6,
          }}
        >
          <InfoCircleOutlined style={{ marginTop: 1, flexShrink: 0 }} />
          <span>정리 시작 버튼을 누르면 현재 설정을 다시 확인할 수 있습니다.</span>
        </div>
      </div>
    </div>
  )
}

const settingSection: React.CSSProperties = {
  borderLeft: '3px solid #e5e7eb',
  paddingLeft: 10,
  marginBottom: 14,
}

const settingTitle: React.CSSProperties = {
  fontWeight: 600,
  fontSize: 13,
  display: 'flex',
  alignItems: 'center',
  gap: 6,
}
