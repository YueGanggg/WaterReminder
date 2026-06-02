import initSqlJs, { Database as SqlJsDatabase } from 'sql.js'
import { app } from 'electron'
import path from 'path'
import fs from 'fs'
import { createSchema } from './schema'

let db: SqlJsDatabase | null = null
let dbPath: string = ''

function findWasmFile(): string | undefined {
  // 尝试多个可能的路径来找到 sql-wasm.wasm
  const candidates = [
    // 开发模式
    path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm'),
    // 打包后
    path.join(app.getAppPath(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm'),
    // 从 __dirname 查找
    path.join(__dirname, '..', '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')
  ]

  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return p
    }
  }
  return undefined
}

export async function initDatabase(): Promise<SqlJsDatabase> {
  const userDataPath = app.getPath('userData')
  dbPath = path.join(userDataPath, 'water_reminder.db')

  const wasmFile = findWasmFile()

  const initOptions: any = {}
  if (wasmFile) {
    initOptions.locateFile = () => wasmFile
  }

  const SQL = await initSqlJs(initOptions)

  // 如果数据库文件已存在，则加载
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath)
    db = new SQL.Database(fileBuffer)
  } else {
    db = new SQL.Database()
  }

  // 创建表结构
  createSchema(db)

  // 保存到文件
  saveDatabase()

  console.log('Database initialized at:', dbPath)
  return db
}

export function getDatabase(): SqlJsDatabase {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.')
  }
  return db
}

export function saveDatabase(): void {
  if (!db) return
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(dbPath, buffer)
}

export function getDatabasePath(): string {
  return dbPath
}

export function closeDatabase(): void {
  if (db) {
    saveDatabase()
    db.close()
    db = null
  }
}
