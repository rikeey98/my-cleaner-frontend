import { useState } from 'react'
import { Layout, Button, message } from 'antd'
import { HddOutlined, SettingOutlined, DashboardOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import { useAppStore } from './store/appStore'
import DashboardPage from './pages/DashboardPage'
import SettingsPage from './pages/SettingsPage'
import ConfirmModal from './components/ConfirmModal'
import ProgressModal from './components/ProgressModal'

const { Header, Content } = Layout

export default function App() {
  const queryClient = useQueryClient()
  const [messageApi, contextHolder] = message.useMessage()

  const {
    selectedDiskId,
    activeTab,
    setActiveTab,
    activeTaskId,
    setActiveTaskId,
    confirmModalOpen,
    setConfirmModalOpen,
    progressModalOpen,
    setProgressModalOpen,
  } = useAppStore()

  const { data: disk } = useQuery({
    queryKey: ['disk', selectedDiskId],
    queryFn: () => api.getDisk(selectedDiskId!),
    enabled: !!selectedDiskId,
  })

  const createTaskMutation = useMutation({
    mutationFn: () => api.createTask(selectedDiskId!),
    onSuccess: task => {
      setActiveTaskId(task.task_id)
      setConfirmModalOpen(false)
      setProgressModalOpen(true)
      queryClient.invalidateQueries({ queryKey: ['disks'] })
    },
    onError: () => {
      messageApi.error('작업 생성에 실패했습니다.')
    },
  })

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      {contextHolder}

      {/* 헤더 */}
      <Header
        style={{
          background: '#fff',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 32px',
          height: 56,
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        {/* 로고 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <HddOutlined style={{ fontSize: 22, color: '#3b82f6' }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>Disk Cleanup Manager</span>
        </div>

        {/* 탭 */}
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            type={activeTab === 'dashboard' ? 'primary' : 'text'}
            icon={<DashboardOutlined />}
            onClick={() => setActiveTab('dashboard')}
            style={
              activeTab === 'dashboard'
                ? { background: '#dbeafe', color: '#1d4ed8', borderColor: '#bfdbfe' }
                : {}
            }
            ghost={activeTab === 'dashboard'}
          >
            Dashboard
          </Button>
          <Button
            type={activeTab === 'settings' ? 'primary' : 'text'}
            icon={<SettingOutlined />}
            onClick={() => setActiveTab('settings')}
            style={
              activeTab === 'settings'
                ? { background: '#dbeafe', color: '#1d4ed8', borderColor: '#bfdbfe' }
                : {}
            }
            ghost={activeTab === 'settings'}
          >
            환경설정
          </Button>
        </div>
      </Header>

      {/* 콘텐츠 */}
      <Content style={{ padding: '28px 32px', maxWidth: 1200, width: '100%', margin: '0 auto' }}>
        {activeTab === 'dashboard' ? <DashboardPage /> : <SettingsPage />}
      </Content>

      {/* 확인 모달 */}
      <ConfirmModal
        open={confirmModalOpen}
        disk={disk ?? null}
        onCancel={() => setConfirmModalOpen(false)}
        onConfirm={() => createTaskMutation.mutate()}
        loading={createTaskMutation.isPending}
      />

      {/* 진행 모달 */}
      <ProgressModal
        open={progressModalOpen}
        taskId={activeTaskId}
        diskPath={disk?.disk_path ?? ''}
        onClose={() => setProgressModalOpen(false)}
      />
    </Layout>
  )
}
