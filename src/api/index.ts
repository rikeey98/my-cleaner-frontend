import axios from 'axios'
import type { Disk, DiskUpdatePayload, Task } from '../types'

const http = axios.create({ baseURL: '/api' })

export const api = {
  getDisks: (): Promise<Disk[]> =>
    http.get('/disks').then(r => r.data),

  getDisk: (diskId: string): Promise<Disk> =>
    http.get(`/disks/${diskId}`).then(r => r.data),

  updateDisk: (diskId: string, payload: DiskUpdatePayload): Promise<Disk> =>
    http.put(`/disks/${diskId}`, payload).then(r => r.data),

  createTask: (diskId: string, requestedBy = 'admin'): Promise<Task> =>
    http.post('/tasks', { disk_id: diskId, dry_run: false, requested_by: requestedBy }).then(r => r.data),

  getTask: (taskId: number): Promise<Task> =>
    http.get(`/tasks/${taskId}`).then(r => r.data),

  cancelTask: (taskId: number): Promise<Task> =>
    http.put(`/tasks/${taskId}/cancel`).then(r => r.data),
}
