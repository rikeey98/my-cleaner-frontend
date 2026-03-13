import { create } from 'zustand'

type Tab = 'dashboard' | 'settings'

interface AppState {
  selectedDiskId: string | null
  activeTab: Tab
  activeTaskId: number | null
  confirmModalOpen: boolean
  progressModalOpen: boolean

  setSelectedDiskId: (id: string | null) => void
  setActiveTab: (tab: Tab) => void
  setActiveTaskId: (id: number | null) => void
  setConfirmModalOpen: (open: boolean) => void
  setProgressModalOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>(set => ({
  selectedDiskId: null,
  activeTab: 'dashboard',
  activeTaskId: null,
  confirmModalOpen: false,
  progressModalOpen: false,

  setSelectedDiskId: id => set({ selectedDiskId: id }),
  setActiveTab: tab => set({ activeTab: tab }),
  setActiveTaskId: id => set({ activeTaskId: id }),
  setConfirmModalOpen: open => set({ confirmModalOpen: open }),
  setProgressModalOpen: open => set({ progressModalOpen: open }),
}))
