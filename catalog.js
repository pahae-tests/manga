import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const publicDirectory = path.join(process.cwd(), 'public')
const imageExtension = /\.(png|jpe?g|webp|avif|gif|bmp)$/i

function parseGenres(info) {
  const raw = info.type ?? info.genres ?? info.genre ?? info.categories
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/[,،;؛|/\n]+/) : []
  const seen = new Set()
  return list
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter((value) => value && !seen.has(value) && seen.add(value))
}

// "JJ-MM-AAAA" -> timestamp (ou null si invalide)
function parseDate(value) {
  if (typeof value !== 'string') return null
  const match = value.trim().match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/)
  if (!match) return null
  const [, day, month, year] = match.map(Number)
  const time = Date.UTC(year, month - 1, day)
  const check = new Date(time)
  return check.getUTCDate() === day && check.getUTCMonth() === month - 1 ? time : null
}

async function readManga(directory) {
  const folder = path.join(publicDirectory, directory)
  const entries = await readdir(folder, { withFileTypes: true })
  const names = entries.filter((entry) => entry.isFile()).map((entry) => entry.name)
  const jsonFiles = names.filter((name) => /\.json$/i.test(name))
  const metadata = jsonFiles.includes('info.json') ? 'info.json' : jsonFiles.length === 1 ? jsonFiles[0] : null

  if (!metadata || !names.includes('cover.png')) return null

  const info = JSON.parse((await readFile(path.join(folder, metadata), 'utf8')).replace(/^\uFEFF/, ''))
  if (!info || typeof info.title !== 'string' || !info.title.trim()) return null

  const rating = Number(info.rating)
  const chapters = Number(info.chapters ?? info.chapterCount)
  const dateValue = parseDate(info.date)
  const asset = (name) => '/' + [directory, name].map(encodeURIComponent).join('/')
  const pages = names
    .filter((name) => name !== 'cover.png' && imageExtension.test(name))
    .sort((first, second) => first.localeCompare(second, 'en'))
    .map(asset)

  return {
    id: Buffer.from(directory).toString('base64url'),
    directory,
    title: info.title.trim(),
    rating: info.rating != null && info.rating !== '' && Number.isFinite(rating) && rating >= 0 ? rating : null,
    chapters: info.chapters != null || info.chapterCount != null
      ? Number.isSafeInteger(chapters) && chapters >= 0 ? chapters : null
      : null,
    genres: parseGenres(info),
    story: typeof info.story === 'string' ? info.story.trim() : '',
    date: dateValue != null ? info.date.trim() : null,
    dateValue,
    cover: asset('cover.png'),
    pages,
  }
}

async function directories() {
  try {
    const entries = await readdir(publicDirectory, { withFileTypes: true })
    return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name)
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

async function loadManga(directory) {
  try {
    return await readManga(directory)
  } catch (error) {
    if (error instanceof SyntaxError || ['ENOENT', 'ENOTDIR'].includes(error.code)) return null
    throw error
  }
}

export async function getCatalog() {
  const mangas = await Promise.all((await directories()).map(loadManga))
  return mangas.filter(Boolean).map(({ pages, ...manga }) => manga)
}

export async function getManga(id) {
  const directory = (await directories()).find((name) => Buffer.from(name).toString('base64url') === id)
  return directory ? loadManga(directory) : null
}
