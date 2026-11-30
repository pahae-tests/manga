import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react'
import { getManga } from '../../catalog'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const buttonClass = 'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/8 px-3 text-sm font-semibold ring-1 ring-white/10 transition-colors hover:bg-white/14 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white/8 ' + focusRing

function Reader({ manga }) {
  const [page, setPage] = useState(0)
  const [imageError, setImageError] = useState(false)
  const gesture = useRef(null)
  const total = manga.pages.length
  const image = manga.pages[page]
  const go = (delta) => setPage((current) => Math.max(0, Math.min(total - 1, current + delta)))

  useEffect(() => {
    setImageError(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
    const next = manga.pages[page + 1]
    if (next) {
      const preload = new window.Image()
      preload.src = next
    }
  }, [manga.pages, page])

  useEffect(() => {
    function handleKey(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable]') || total < 2) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        setPage((current) => Math.max(0, Math.min(total - 1, current + (event.key === 'ArrowLeft' ? 1 : -1))))
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [total])

  function startGesture(event) {
    const touch = event.touches[0]
    gesture.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
  }

  function endGesture(event) {
    const start = gesture.current
    gesture.current = null
    if (!start || event.touches.length) return
    const touch = event.changedTouches[0]
    const horizontal = touch.clientX - start.x
    const vertical = touch.clientY - start.y
    if (Math.abs(horizontal) >= 55 && Math.abs(horizontal) > Math.abs(vertical) * 1.5) go(horizontal > 0 ? 1 : -1)
  }

  return (
    <div className="min-h-dvh bg-ink">
      <Head><title>{manga.title + ' | رفّ المانغا'}</title></Head>
      <header className="sticky top-0 z-20 border-b border-white/8 bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-3 sm:px-6">
          <Link href="/" aria-label="العودة إلى المكتبة" className={buttonClass}><ArrowRight size={19} /><span className="hidden sm:inline">المكتبة</span></Link>
          <div className="min-w-0 flex-1">
            <h1 dir="auto" className="truncate text-start font-display text-base font-black sm:text-lg">{manga.title}</h1>
            {manga.genres.length > 0 && <p dir="auto" className="hidden truncate text-start text-xs text-zinc-400 sm:block">{manga.genres.join('، ')}</p>}
          </div>
          {total > 0 && <span className="shrink-0 rounded-full bg-white/8 px-3 py-1.5 text-xs font-bold text-zinc-200 ring-1 ring-white/10">{page + 1} / {total}</span>}
        </div>
        {total > 0 && (
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-white/8">
            <div className="h-full bg-linear-to-l from-brand-deep via-orchid to-hot transition-[width] duration-300 motion-reduce:transition-none" style={{ width: ((page + 1) / total) * 100 + '%' }} />
          </div>
        )}
      </header>
      {total > 0 ? (
        <>
          <main
            className="mx-auto grid min-h-[calc(100dvh-9.5rem)] max-w-5xl touch-pan-y touch-pinch-zoom place-items-center px-2 py-4"
            onTouchStart={startGesture}
            onTouchEnd={endGesture}
            onTouchCancel={() => { gesture.current = null }}
            onTouchMove={(event) => { if (event.touches.length > 1) gesture.current = null }}
          >
            {imageError ? <p className="p-6 text-zinc-300" role="status">تعذّر تحميل هذه الصفحة.</p> : (
              <div className="relative">
                <img key={image} src={image} alt={'صفحة ' + (page + 1) + ' من ' + manga.title} draggable={false} onError={() => setImageError(true)} className="block max-h-[calc(100dvh-9.5rem)] max-w-full rounded-md object-contain shadow-2xl shadow-black/70" />
                {total > 1 && (
                  <>
                    <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => go(1)} disabled={page === total - 1} className="absolute inset-y-0 left-0 w-1/2 cursor-pointer disabled:cursor-default" />
                    <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => go(-1)} disabled={page === 0} className="absolute inset-y-0 right-0 w-1/2 cursor-pointer disabled:cursor-default" />
                  </>
                )}
              </div>
            )}
          </main>
          <footer className="sticky bottom-0 z-10 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto grid max-w-3xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-panel/90 px-3 py-2 shadow-2xl shadow-black/60 ring-1 ring-white/10 backdrop-blur-xl sm:gap-5 sm:px-4">
              <button type="button" className={buttonClass} onClick={() => go(-1)} disabled={page === 0} aria-label="الصفحة السابقة"><ChevronRight size={20} /><span className="hidden sm:inline">السابق</span></button>
              <div className="grid min-w-0 gap-0.5 text-center">
                <output aria-live="polite" className="text-xs font-semibold text-zinc-300">صفحة {page + 1} من {total}</output>
                <input type="range" min="1" max={total} value={page + 1} disabled={total === 1} aria-label="الانتقال إلى صفحة" aria-valuetext={'صفحة ' + (page + 1) + ' من ' + total} onChange={(event) => setPage(Number(event.target.value) - 1)} className="h-8 w-full min-w-0 cursor-pointer accent-brand disabled:cursor-default" />
              </div>
              <button type="button" className={buttonClass + ' bg-brand-deep! ring-brand-deep! hover:brightness-110 disabled:bg-white/8!'} onClick={() => go(1)} disabled={page === total - 1} aria-label="الصفحة التالية"><span className="hidden sm:inline">التالي</span><ChevronLeft size={20} /></button>
            </div>
          </footer>
        </>
      ) : (
        <main className="grid min-h-[60vh] place-items-center px-4 text-center">
          <div><BookOpen className="mx-auto mb-4 text-brand" /><p className="font-bold">لا توجد صفحات للقراءة حالياً.</p></div>
        </main>
      )}
    </div>
  )
}

export default function MangaPage({ manga }) {
  return <Reader key={manga.id} manga={manga} />
}

export async function getServerSideProps({ params }) {
  const manga = await getManga(params.mangaId)
  return manga ? { props: { manga } } : { notFound: true }
}
