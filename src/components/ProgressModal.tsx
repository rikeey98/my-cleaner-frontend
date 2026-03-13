import { useEffect, useRef, useState } from 'react'
import { Modal, Progress, Statistic, Row, Col } from 'antd'
import { LoadingOutlined, FileOutlined, DeleteOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useTaskProgress } from '../hooks/useTaskProgress'
import type { Task } from '../types'

interface LogEntry {
  time: string
  message: string
  type: 'info' | 'success' | 'warn'
}

interface ProgressModalProps {
  open: boolean
  taskId: number | null
  diskPath: string
  onClose: () => void
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const gb = bytes / 1024 ** 3
  if (gb >= 1) return `${gb.toFixed(2)} GB`
  const mb = bytes / 1024 ** 2
  if (mb >= 1) return `${mb.toFixed(1)} MB`
  return `${(bytes / 1024).toFixed(0)} KB`
}

function now(): string {
  return new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function ProgressModal({ open, taskId, diskPath, onClose }: ProgressModalProps) {
  const { data: task } = useTaskProgress(taskId)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const prevPathRef = useRef<string | null>(null)
  const prevStatusRef = useRef<string | null>(null)
  const logEndRef = useRef<HTMLDivElement>(null)

  // 초기 로그
  useEffect(() => {
    if (open && taskId) {
      setLogs([{ time: now(), message: `${diskPath}에서 파일 스캔 시작...`, type: 'info' }])
      prevPathRef.current = null
      prevStatusRef.current = null
    }
  }, [open, taskId, diskPath])

  // 폴링 결과 → 로그 항목 추가
  useEffect(() => {
    if (!task) return

    const newLogs: LogEntry[] = []

    if (task.total_files > 0 && prevStatusRef.current !== 'scanned') {
      newLogs.push({ time: now(), message: `스캔 완료: 총 ${task.total_files.toLocaleString()}개 파일`, type: 'success' })
      prevStatusRef.current = 'scanned'
    }

    if (task.current_path && task.current_path !== prevPathRef.current) {
      newLogs.push({ time: now(), message: `${task.current_path} 처리 중...`, type: 'info' })
      prevPathRef.current = task.current_path
    }

    if (task.status === 'DONE' && prevStatusRef.current !== 'done') {
      newLogs.push({
        time: now(),
        message: `완료: ${task.deleted_files.toLocaleString()}개 삭제, ${formatBytes(task.freed_bytes)} 확보`,
        type: 'success',
      })
      prevStatusRef.current = 'done'
    }

    if (task.status === 'CANCELLED' && prevStatusRef.current !== 'cancelled') {
      newLogs.push({ time: now(), message: '작업이 취소되었습니다.', type: 'warn' })
      prevStatusRef.current = 'cancelled'
    }

    if (task.status === 'ERROR' && prevStatusRef.current !== 'error') {
      newLogs.push({ time: now(), message: `오류: ${task.error_message ?? '알 수 없는 오류'}`, type: 'warn' })
      prevStatusRef.current = 'error'
    }

    if (newLogs.length > 0) {
      setLogs(prev => [...prev, ...newLogs])
    }
  }, [task])

  // 로그 스크롤 자동 하단
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const isActive = task && ['WAITING', 'RUNNING', 'CANCELLING'].includes(task.status)
  const pct = task && task.total_files > 0
    ? Math.round((task.deleted_files / task.total_files) * 100)
    : 0

  const statusLabel = (t: Task) => {
    const map: Record<string, string> = {
      WAITING: '대기 중...',
      RUNNING: '파일 삭제 중...',
      CANCELLING: '취소 중...',
      DONE: '완료',
      ERROR: '오류 발생',
      CANCELLED: '취소됨',
    }
    return map[t.status] ?? t.status
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={660}
      centered
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isActive
            ? <LoadingOutlined style={{ color: '#3b82f6', fontSize: 18 }} spin />
            : <CheckCircleOutlined style={{ color: '#22c55e', fontSize: 18 }} />
          }
          <div>
            <div style={{ fontWeight: 600 }}>{task ? statusLabel(task) : '준비 중...'}</div>
            <div style={{ fontWeight: 400, fontSize: 12, color: '#888' }}>{diskPath}</div>
          </div>
        </div>
      }
    >
      {/* 진행률 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 13, color: '#555' }}>진행률</span>
          <span style={{ fontWeight: 600 }}>{pct}%</span>
        </div>
        <Progress percent={pct} showInfo={false} strokeColor="#3b82f6" />
      </div>

      {/* 통계 */}
      <Row gutter={12} style={{ marginBottom: 20 }}>
        <Col span={8}>
          <div style={statCard}>
            <div style={statIcon}><FileOutlined /></div>
            <Statistic
              title="스캔된 파일"
              value={task?.total_files ?? 0}
              valueStyle={{ fontSize: 22 }}
            />
          </div>
        </Col>
        <Col span={8}>
          <div style={statCard}>
            <div style={statIcon}><DeleteOutlined /></div>
            <Statistic
              title="삭제된 파일"
              value={task?.deleted_files ?? 0}
              valueStyle={{ fontSize: 22 }}
            />
          </div>
        </Col>
        <Col span={8}>
          <div style={statCard}>
            <div style={statIcon}><CheckCircleOutlined /></div>
            <Statistic
              title="확보된 공간"
              value={formatBytes(task?.freed_bytes ?? 0)}
              valueStyle={{ fontSize: 22 }}
            />
          </div>
        </Col>
      </Row>

      {/* 실행 로그 */}
      <div style={{ marginBottom: 4, fontWeight: 600, fontSize: 13 }}>실행 로그</div>
      <div
        style={{
          background: '#0f172a',
          borderRadius: 8,
          padding: '12px 14px',
          height: 200,
          overflowY: 'auto',
          fontFamily: 'monospace',
          fontSize: 12,
          lineHeight: 1.7,
        }}
      >
        {logs.map((log, i) => (
          <div
            key={i}
            style={{
              color: log.type === 'success' ? '#4ade80' : log.type === 'warn' ? '#fbbf24' : '#94a3b8',
            }}
          >
            <span style={{ color: '#64748b' }}>[{log.time}]</span> {log.message}
          </div>
        ))}
        <div ref={logEndRef} />
      </div>
    </Modal>
  )
}

const statCard: React.CSSProperties = {
  border: '1px solid #f0f0f0',
  borderRadius: 8,
  padding: '12px 16px',
}

const statIcon: React.CSSProperties = {
  color: '#94a3b8',
  marginBottom: 4,
}
