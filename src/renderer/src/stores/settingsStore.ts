import { create } from 'zustand'
import type { Settings } from '../../../shared/types'
import { DEFAULT_SETTINGS } from '../../../shared/constants'

interface SettingsState {
  settings: Settings
  loading: boolean

  fetchSettings: () => Promise<void>
  updateSettings: (partial: Partial<Settings>) => Promise<void>
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: { ...DEFAULT_SETTINGS },
  loading: false,

  fetchSettings: async () => {
    set({ loading: true })
    try {
      const settings = await window.electronAPI.getSettings()
      set({ settings, loading: false })
    } catch (error) {
      console.error('Failed to fetch settings:', error)
      set({ loading: false })
    }
  },

  updateSettings: async (partial: Partial<Settings>) => {
    try {
      await window.electronAPI.updateSettings(partial)
      const settings = await window.electronAPI.getSettings()
      set({ settings })
    } catch (error) {
      console.error('Failed to update settings:', error)
    }
  }
}))
