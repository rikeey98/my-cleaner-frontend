import { useState, useEffect } from 'react'
import { Card, Slider, Button, message, Spin, Alert } from 'antd'
import {
  MailOutlined, BellOutlined, FolderOpenOutlined, StopOutlined, SaveOutlined,
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import { useAppStore } from '../store/appStore'
import PathTagInput from '../components/PathTagInput'

export default function SettingsPage() {
  const { selectedDiskId } = useAppStore()
  const queryClient = useQueryClient()
  const [messageApi, contextHolder] = message.useMessage()

  const { data: disk, isLoading } = useQuery({
    queryKey: ['disk', selectedDiskId],
    queryFn: () => api.getDisk(selectedDiskId!),
    enabled: !!selectedDiskId,
  })

  const [recipients, setRecipients] = useState<string[]>([])
  const [ccRecipients, setCcRecipients] = useState<string[]>([])
  const [thresholdPct, setThresholdPct] = useState(80)
  const [includePaths, setIncludePaths] = useState<string[]>([])
  const [excludePaths, setExcludePaths] = useState<string[]>([])

  useEffect(() => {
    if (disk) {
      setRecipients(disk.recipients ? disk.recipients.split(',').map(s => s.trim()).filter(Boolean) : [])
      setCcRecipients(disk.cc_recipients ? disk.cc_recipients.split(',').map(s => s.trim()).filter(Boolean) : [])
      setThresholdPct(disk.threshold_pct)
      setIncludePaths(disk.include_paths)
      setExcludePaths(disk.exclude_paths)
    }
  }, [disk])

  const mutation = useMutation({
    mutationFn: () =>
      api.updateDisk(selectedDiskId!, {
        recipients: recipients.join(','),
        cc_recipients: ccRecipients.join(','),
        threshold_pct: thresholdPct,
        include_paths: includePaths,
        exclude_paths: excludePaths,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['disk', selectedDiskId] })
      queryClient.invalidateQueries({ queryKey: ['disks'] })
      messageApi.success('설정이 저장되었습니다.')
    },
    onError: () => {
      messageApi.error('저장에 실패했습니다.')
    },
  })

  if (!selectedDiskId) {
    return (
      <Alert
        message="디스크를 먼저 선택해주세요"
        description="Dashboard 탭에서 디스크를 선택한 후 환경설정을 변경할 수 있습니다."
        type="info"
        showIcon
      />
    )
  }

  if (isLoading) return <Spin style={{ display: 'block', marginTop: 60 }} />

  return (
    <div style={{ maxWidth: 720 }}>
      {contextHolder}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>환경설정</h2>
        <p style={{ margin: '4px 0 0', color: '#888' }}>디스크 정리 앱의 동작 방식을 설정합니다.</p>
      </div>

      {/* 이메일 알림 */}
      <Card
        title={<span><MailOutlined style={{ color: '#3b82f6', marginRight: 6 }} />이메일 알림 설정</span>}
        style={{ marginBottom: 16 }}
      >
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>수신자 (To)</div>
          <PathTagInput
            values={recipients}
            onChange={setRecipients}
            placeholder="이메일 주소를 입력하고 Enter를 누르세요"
            bulkPlaceholder="여러 이메일을 한 줄에 하나씩 입력하거나 붙여넣기 하세요:"
          />
          <div style={{ marginTop: 4, fontSize: 12, color: '#888' }}>
            디스크 용량 경고 이메일을 받을 주소입니다.
          </div>
        </div>

        <div>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>참조 (CC)</div>
          <PathTagInput
            values={ccRecipients}
            onChange={setCcRecipients}
            placeholder="이메일 주소를 입력하고 Enter를 누르세요"
            bulkPlaceholder="여러 이메일을 한 줄에 하나씩 입력하거나 붙여넣기 하세요:"
          />
          <div style={{ marginTop: 4, fontSize: 12, color: '#888' }}>
            참조로 받을 이메일 주소입니다.
          </div>
        </div>
      </Card>

      {/* 알람 임계값 */}
      <Card
        title={<span><BellOutlined style={{ color: '#f59e0b', marginRight: 6 }} />알람 임계값</span>}
        style={{ marginBottom: 16 }}
      >
        <div style={{ fontWeight: 500, marginBottom: 12 }}>
          디스크 사용률 임계값: <strong>{thresholdPct}%</strong>
        </div>
        <Slider
          min={0}
          max={100}
          value={thresholdPct}
          onChange={setThresholdPct}
          marks={{ 0: '0%', 50: '50%', 100: '100%' }}
        />
        <div style={{ marginTop: 8, fontSize: 12, color: '#888' }}>
          디스크 사용률이 이 값 이상이 되면 경고 알림이 발송됩니다.
        </div>
      </Card>

      {/* 포함 경로 */}
      <Card
        title={<span><FolderOpenOutlined style={{ color: '#22c55e', marginRight: 6 }} />포함 경로 (Include Paths)</span>}
        style={{ marginBottom: 16 }}
      >
        <div style={{ fontWeight: 500, marginBottom: 8 }}>정리할 디렉토리 경로</div>
        <PathTagInput
          values={includePaths}
          onChange={setIncludePaths}
          placeholder="/var/log"
          color="green"
          bulkPlaceholder="여러 경로를 한 줄에 하나씩 입력하거나 붙여넣기 하세요:"
        />
        <div style={{ marginTop: 4, fontSize: 12, color: '#888' }}>
          Python 스크립트가 파일을 삭제할 대상 디렉토리입니다. 여러 경로를 추가할 수 있습니다.
        </div>
      </Card>

      {/* 제외 경로 */}
      <Card
        title={<span><StopOutlined style={{ color: '#ef4444', marginRight: 6 }} />제외 경로 (Exclude Paths)</span>}
        style={{ marginBottom: 24 }}
      >
        <div style={{ fontWeight: 500, marginBottom: 8 }}>정리에서 제외할 경로</div>
        <PathTagInput
          values={excludePaths}
          onChange={setExcludePaths}
          placeholder="/var/log/important"
          color="red"
          bulkPlaceholder="여러 경로를 한 줄에 하나씩 입력하거나 붙여넣기 하세요:"
        />
        <div style={{ marginTop: 4, fontSize: 12, color: '#888' }}>
          포함 경로 내에서도 삭제하지 않을 디렉토리나 파일 경로입니다. 중요한 파일을 보호할 수 있습니다.
        </div>
      </Card>

      {/* 저장 버튼 */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          size="large"
          loading={mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          설정 저장
        </Button>
      </div>
    </div>
  )
}
