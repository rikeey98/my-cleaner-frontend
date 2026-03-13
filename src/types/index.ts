export interface Disk {
  disk_id: string
  disk_name: string
  disk_path: string
  threshold_pct: number
  recipients: string
  cc_recipients: string
  include_paths: string[]
  exclude_paths: string[]
  description: string
  total_bytes: number
  used_bytes: number
  free_bytes: number
  usage_pct: number
  is_over_threshold: boolean
  created_at: string
  updated_at: string
}

export type TaskStatus =
  | 'WAITING'
  | 'RUNNING'
  | 'DONE'
  | 'ERROR'
  | 'CANCELLING'
  | 'CANCELLED'

export interface Task {
  task_id: number
  disk_id: string
  status: TaskStatus
  total_files: number
  deleted_files: number
  current_path: string | null
  freed_bytes: number
  error_message: string | null
  dry_run: number
  requested_by: string
  requested_at: string
  started_at: string | null
  completed_at: string | null
}

export interface DiskUpdatePayload {
  disk_name?: string
  threshold_pct?: number
  recipients?: string
  cc_recipients?: string
  include_paths?: string[]
  exclude_paths?: string[]
  description?: string
}
