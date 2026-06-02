import fs from 'fs'
import path from 'path'
import { app } from 'electron'
import { getDatabasePath } from './index'
import type { BackupFile } from '../../shared/types'

const MAX_BACKUPS = 10

function getBackupDir(): string {
  const dir = path.join(app.getPath('userData'), 'backups')
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  return dir
}

export function createBackup(): string {
  const dbPath = getDatabasePath()
  if (!fs.existsSync(dbPath)) {
    throw new Error('Database file not found')
  }

  const backupDir = getBackupDir()
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupFilename = `backup_${timestamp}.db`
  const backupPath = path.join(backupDir, backupFilename)

  fs.copyFileSync(dbPath, backupPath)

  // 清理旧备份，保留最近 MAX_BACKUPS 个
  rotateBackups()

  return backupFilename
}

export function listBackups(): BackupFile[] {
  const backupDir = getBackupDir()
  const files = fs.readdirSync(backupDir)
    .filter(f => f.startsWith('backup_') && f.endsWith('.db'))
    .sort()
    .reverse()

  return files.map(filename => {
    const filePath = path.join(backupDir, filename)
    const stat = fs.statSync(filePath)
    return {
      filename,
      path: filePath,
      size: stat.size,
      createdAt: stat.birthtime.toISOString()
    }
  })
}

export function restoreBackup(filename: string): void {
  const backupDir = getBackupDir()
  const backupPath = path.join(backupDir, filename)

  if (!fs.existsSync(backupPath)) {
    throw new Error(`Backup file not found: ${filename}`)
  }

  const dbPath = getDatabasePath()
  // 先备份当前数据库
  createBackup()
  // 恢复
  fs.copyFileSync(backupPath, dbPath)
}

function rotateBackups(): void {
  const backups = listBackups()
  if (backups.length > MAX_BACKUPS) {
    const toDelete = backups.slice(MAX_BACKUPS)
    for (const backup of toDelete) {
      fs.unlinkSync(backup.path)
    }
  }
}
