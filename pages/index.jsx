import Head from 'next/head'
import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import { ArrowDownWideNarrow, BookOpen, CalendarDays, ChevronDown, CircleHelp, Layers3, Library, Play, Search, Star, X } from 'lucide-react'
import { getCatalog } from '../catalog'

const titleOrder = (first, second) => first.title.localeCompare(second.title, 'ar')
const byRating = (first, second) => (second.rating ?? -1) - (first.rating ?? -1) || titleOrder(first, second)
const byDate = (first, second) => (second.dateValue ?? 0) - (first.dateValue ?? 0) || titleOrder(first, second)
const sorts = {
  date: byDate,
  title: titleOrder,
  rating: byRating,
  chapters: (first, second) => (second.chapters ?? -1) - (first.chapters ?? -1) || titleOrder(first, second),
}
const normalize = (value) => value.toLowerCase().normalize('NFKD').replace(/[\u0640\p{M}]/gu, '').trim()
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

function Genres({ genres, limit = 3, onPick, className = '' }) {
  if (!genres.length) return null
  const shown = genres.slice(0, limit)
  const rest = genres.length - shown.length
  const chip = 'rounded-full bg-white/8 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200 ring-1 ring-white/10'
  return (
    <ul className={'flex flex-wrap gap-1.5 ' + className}>
      {shown.map((genre) => (
        <li key={genre}>
          {onPick
            ? <button type="button" onClick={() => onPick(genre)} className={chip + ' cursor-pointer transition-colors hover:bg-brand-deep/60 ' + focusRing}>{genre}</button>
            : <span className={chip + ' inline-block'}>{genre}</span>}
        </li>
      ))}
      {rest > 0 && <li><span className={chip + ' inline-block text-zinc-400'}>+{rest}</span></li>}
    </ul>
  )
}

function RatingBadge({ rating, className = '' }) {
  if (rating == null) return null
  return (
    <span aria-label={'التقييم ' + rating} className={'inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs font-bold text-gold backdrop-blur ' + className}>
      <Star size={13} className="fill-gold" />{rating}
    </span>
  )
}

function Header({ onSearch }) {
  const link = 'rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/8 hover:text-white ' + focusRing
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-ink/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-8">
        <Link href="/" className={'inline-flex items-center gap-3 rounded-lg font-display text-lg font-black ' + focusRing}>
          <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-brand-deep to-orchid text-white shadow-lg shadow-brand-deep/40"><BookOpen size={21} /></span>
          رفّ المانغا
        </Link>
        <nav aria-label="التنقل" className="hidden items-center gap-1 md:flex">
          <a href="#featured" className={link}>المميّزة</a>
          {/* <a href="#top" className={link}>الأعلى تقييماً</a> */}
          <a href="#catalog" className={link}>المكتبة</a>
        </nav>
        <button type="button" onClick={onSearch} className={'ms-auto inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-white/8 px-4 text-sm font-medium text-zinc-200 ring-1 ring-white/10 transition-colors hover:bg-white/14 ' + focusRing}>
          <Search size={17} /><span className="hidden sm:inline">ابحث عن مانغا</span><span className="sr-only sm:hidden">بحث</span>
        </button>
      </div>
    </header>
  )
}

function Hero({ items }) {
  const [index, setIndex] = useState(0)
  const manga = items[index]

  if (!manga) {
    return (
      <section id="featured" className="relative isolate overflow-hidden border-b border-white/8">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_20%_0%,#3a2a8c55,transparent),radial-gradient(50%_70%_at_90%_100%,#b13bd833,transparent)]" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <h1 className="font-display text-4xl leading-tight font-black sm:text-6xl">مكتبة المانغا</h1>
          <p className="mt-4 max-w-md text-base leading-8 text-zinc-300">تصفّح قصصك المفضّلة واقرأها صفحةً تلو الأخرى.</p>
        </div>
      </section>
    )
  }

  const href = '/read/' + manga.id
  return (
    <section id="featured" aria-label="عمل مميّز" className="relative isolate overflow-hidden border-b border-white/8">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <img key={manga.id} src={manga.cover} alt="" className="hero-fade size-full scale-125 object-cover opacity-40 blur-3xl saturate-150" />
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-ink/30" />
        <div className="absolute inset-0 bg-linear-to-l from-ink/80 via-transparent to-ink/50" />
      </div>
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pt-8 pb-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-20 lg:pt-16 lg:pb-20">
        <div key={manga.id} className="hero-rise flex min-w-0 flex-col items-start gap-5">
          <Genres genres={manga.genres} limit={4} />
          <h1 dir="auto" className="line-clamp-3 text-start font-display text-3xl leading-[1.35] font-black sm:text-5xl lg:text-6xl lg:leading-[1.3]">{manga.title}</h1>
          <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold">
            {manga.rating != null && <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3.5 py-1.5 text-gold ring-1 ring-gold/30"><Star size={15} className="fill-gold" />{manga.rating}</span>}
            {manga.chapters != null && <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3.5 py-1.5 text-zinc-200 ring-1 ring-white/10"><Layers3 size={15} />{manga.chapters} فصل</span>}
          </div>
          {manga.story && <p dir="auto" className="line-clamp-4 max-w-xl text-start text-sm leading-7 text-zinc-300 sm:text-base sm:leading-8">{manga.story}</p>}
          <div className="mt-1 flex flex-wrap gap-3">
            <Link href={href} className={'inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-linear-to-l from-brand-deep to-orchid px-6 font-bold text-white shadow-xl shadow-brand-deep/40 transition hover:brightness-110 ' + focusRing}><Play size={18} className="fill-white" />ابدأ القراءة</Link>
            <a href="#catalog" className={'inline-flex min-h-12 items-center rounded-xl bg-white/8 px-5 font-semibold ring-1 ring-white/12 transition-colors hover:bg-white/14 ' + focusRing}>تصفّح المكتبة</a>
          </div>
          {items.length > 1 && (
            <div className="mt-3 flex items-center gap-2.5" role="group" aria-label="الأعمال المميّزة">
              {items.map((item, position) => (
                <button key={item.id} type="button" onClick={() => setIndex(position)} aria-label={item.title} aria-current={position === index} className={'relative h-[4.25rem] w-12 shrink-0 cursor-pointer overflow-hidden rounded-lg transition ' + focusRing + ' ' + (position === index ? 'opacity-100 ring-2 ring-brand' : 'opacity-50 ring-1 ring-white/15 hover:opacity-90')}>
                  <img src={item.cover} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <Link key={manga.id + '-cover'} href={href} tabIndex={-1} aria-hidden="true" className="hero-fade relative order-first mx-auto block w-36 sm:w-48 lg:order-none lg:w-[20rem]">
          <span className="absolute -inset-8 -z-10 rounded-[3rem] bg-brand-deep/35 blur-3xl" />
          <img src={manga.cover} alt="" className="aspect-[3/4] w-full rounded-2xl object-cover shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/20 lg:rotate-2" />
        </Link>
      </div>
    </section>
  )
}

function SectionTitle({ id, title, aside }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <h2 id={id} className="flex items-center gap-3 font-display text-xl font-black sm:text-2xl">
        <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-linear-to-b from-brand to-hot" />{title}
      </h2>
      {aside}
    </div>
  )
}

function TopRow({ items }) {
  return (
    <section id="top" aria-labelledby="top-title" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-12 sm:px-8">
      <SectionTitle id="top-title" title="الأعلى تقييماً" />
      <ol className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:-mx-8 sm:gap-5 sm:px-8">
        {items.map((manga, position) => (
          <li key={manga.id} className="group w-36 shrink-0 snap-start sm:w-44">
            <Link href={'/read/' + manga.id} className={'block rounded-2xl ' + focusRing}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-raised ring-1 ring-white/10 transition duration-300 group-hover:ring-brand/60">
                <img src={manga.cover} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/85 to-transparent" />
                <span aria-hidden="true" className="text-outline absolute start-3 bottom-1 font-display text-6xl leading-none font-black">{position + 1}</span>
                <RatingBadge rating={manga.rating} className="absolute end-2 top-2" />
              </div>
              <p dir="auto" className="mt-3 truncate text-start text-sm font-bold group-hover:text-brand">{manga.title}</p>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

function MangaCard({ manga, onGenre }) {
  const [showStory, setShowStory] = useState(false)
  const href = '/read/' + manga.id

  return (
    <article className="group">
      <div className="relative isolate aspect-[3/4.4] overflow-hidden rounded-2xl bg-raised shadow-lg shadow-black/40 ring-1 ring-white/10 transition duration-300 group-hover:ring-brand/60 motion-safe:group-hover:-translate-y-1">
        <Link href={href} aria-label={'قراءة ' + manga.title} className="absolute inset-0 block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand">
          <img src={manga.cover} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        </Link>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/80 to-transparent" />
        <RatingBadge rating={manga.rating} className="pointer-events-none absolute end-2 top-2" />
        {manga.chapters != null && <span className="pointer-events-none absolute start-2 bottom-2 inline-flex items-center gap-1 text-xs font-semibold text-white"><Layers3 size={13} />{manga.chapters} فصل</span>}
        {/* <button type="button" aria-label="نبذة عن القصة" aria-expanded={showStory} aria-controls={'story-' + manga.id} onClick={() => setShowStory(!showStory)} className={'absolute end-2 top-2 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-black/65 text-white backdrop-blur transition-colors hover:bg-black/85 ' + focusRing}>
          {showStory ? <X size={17} /> : <CircleHelp size={17} />}
        </button> */}
        <Link href={href} tabIndex={showStory ? 0 : -1} id={'story-' + manga.id} className={'absolute inset-0 z-[5] flex flex-col justify-end gap-2 bg-linear-to-t from-ink via-ink/95 to-ink/75 p-4 pt-14 text-sm transition-[translate,opacity] duration-300 motion-reduce:transition-none ' + (showStory ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0 [@media(hover:hover)]:group-hover:pointer-events-auto [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100')}>
          <p className="font-display font-black text-brand">نبذة عن القصة</p>
          <p dir="auto" className="min-h-0 overflow-y-auto text-start leading-6 whitespace-pre-line break-words text-zinc-200">{manga.story || 'لا توجد نبذة متاحة.'}</p>
          <span className="mt-1 inline-flex items-center gap-1.5 font-bold text-white"><Play size={14} className="fill-white" />اقرأ الآن</span>
        </Link>
      </div>
      <div className="px-0.5 pt-3">
        <Link href={href} dir="auto" className={'block truncate text-start font-bold transition-colors hover:text-brand ' + focusRing}>{manga.title}</Link>
        {manga.date && <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400"><CalendarDays size={13} /><bdi>{manga.date}</bdi></p>}
        <Genres genres={manga.genres} limit={2} onPick={onGenre} className="mt-2" />
      </div>
    </article>
  )
}

export default function Home({ mangas }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('date')
  const [genre, setGenre] = useState(null)
  const searchRef = useRef(null)
  const term = normalize(query)

  const featured = useMemo(() => [...mangas].sort(byRating).slice(0, 5), [mangas])
  const top = useMemo(() => [...mangas].filter((manga) => manga.rating != null).sort(byRating).slice(0, 10), [mangas])
  const allGenres = useMemo(() => {
    const counts = new Map()
    mangas.forEach((manga) => manga.genres.forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1)))
    return [...counts].sort((first, second) => second[1] - first[1] || first[0].localeCompare(second[0], 'ar'))
  }, [mangas])

  const results = mangas
    .filter((manga) => !genre || manga.genres.includes(genre))
    .filter((manga) => !term || normalize(manga.title).includes(term) || normalize(manga.directory).includes(term) || manga.genres.some((name) => normalize(name).includes(term)))
    .sort(sorts[sort])

  function pickGenre(name) {
    setGenre(name)
    document.getElementById('catalog')?.scrollIntoView()
  }

  function openSearch() {
    document.getElementById('catalog')?.scrollIntoView()
    searchRef.current?.focus({ preventScroll: true })
  }

  const chip = (active) => 'shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ' + focusRing + ' ' + (active ? 'bg-brand-deep text-white ring-brand-deep' : 'bg-white/6 text-zinc-300 ring-white/10 hover:bg-white/12')

  return (
    <>
      <Head><title>رفّ المانغا</title><meta name="description" content="مكتبة المانغا وقارئ الصفحات" /></Head>
      <Header onSearch={openSearch} />
      <main>
        <Hero items={featured} />
        { /* {top.length >= 3 && <TopRow items={top} />} */ }
        <section id="catalog" aria-labelledby="catalog-title" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-12 pb-16 sm:px-8">
          <SectionTitle id="catalog-title" title="المكتبة" aside={<span aria-live="polite" className="shrink-0 text-sm text-zinc-400">{results.length} عمل</span>} />
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <label className="flex min-h-12 flex-1 items-center gap-3 rounded-xl bg-panel px-4 ring-1 ring-white/10 focus-within:ring-2 focus-within:ring-brand">
              <Search size={19} className="shrink-0 text-brand" />
              <input ref={searchRef} type="search" aria-label="ابحث عن مانغا" placeholder="ابحث بالعنوان أو التصنيف…" value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-zinc-400" />
            </label>
            <label className="relative flex min-h-12 items-center rounded-xl bg-panel ring-1 ring-white/10 focus-within:ring-2 focus-within:ring-brand sm:w-56">
              <ArrowDownWideNarrow size={18} className="pointer-events-none absolute start-4 text-brand" />
              <select aria-label="ترتيب الأعمال" value={sort} onChange={(event) => setSort(event.target.value)} className="absolute inset-0 w-full cursor-pointer appearance-none rounded-xl bg-transparent ps-12 pe-9 outline-none [&_option]:bg-panel">
                <option value="date">الأحدث</option>
                <option value="title">حسب العنوان</option>
                <option value="rating">الأعلى تقييماً</option>
                <option value="chapters">الأكثر فصولاً</option>
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute end-4 text-zinc-400" />
            </label>
          </div>
          {allGenres.length > 0 && (
            <div role="group" aria-label="التصنيفات" className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-8 sm:px-8">
              <button type="button" aria-pressed={!genre} onClick={() => setGenre(null)} className={chip(!genre)}>الكل</button>
              {allGenres.map(([name, count]) => (
                <button key={name} type="button" aria-pressed={genre === name} onClick={() => setGenre(genre === name ? null : name)} className={chip(genre === name)}>
                  {name} <span className="ms-1 text-xs opacity-60">{count}</span>
                </button>
              ))}
            </div>
          )}
          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 xl:grid-cols-5">
              {results.map((manga) => <MangaCard key={manga.id} manga={manga} onGenre={pickGenre} />)}
            </div>
          ) : (
            <div className="grid min-h-56 place-items-center rounded-2xl border border-dashed border-white/15 bg-panel px-4 py-8 text-center">
              <div>
                <div className="mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-brand-deep/20 text-brand">{mangas.length ? <Search size={23} /> : <Library size={23} />}</div>
                <p className="font-bold">{mangas.length ? 'لا توجد نتائج مطابقة' : 'المكتبة فارغة حالياً'}</p>
                <p className="mt-2 text-sm text-zinc-400">{mangas.length ? 'جرّب عنواناً أو تصنيفاً آخر.' : <>تظهر الأعمال هنا عند إضافتها إلى مجلد <bdi>public</bdi>.</>}</p>
              </div>
            </div>
          )}
        </section>
      </main>
      <footer className="border-t border-white/8 bg-panel/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link href="/" className="inline-flex items-center gap-3 font-display font-black">
            <span className="grid size-9 place-items-center rounded-lg bg-linear-to-br from-brand-deep to-orchid text-white"><BookOpen size={18} /></span>رفّ المانغا
          </Link>
          <p className="text-sm text-zinc-400">مكتبة المانغا وقارئ الصفحات.</p>
        </div>
      </footer>
    </>
  )
}

export async function getServerSideProps() {
  return { props: { mangas: await getCatalog() } }
}
