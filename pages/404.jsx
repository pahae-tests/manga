import Head from 'next/head'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-5 text-center">
      <Head><title>الصفحة غير موجودة | رفّ المانغا</title></Head>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_50%_30%,#3a2a8c44,transparent)]" />
      <div>
        <span className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-linear-to-br from-brand-deep to-orchid text-white shadow-xl shadow-brand-deep/40"><BookOpen size={30} /></span>
        <h1 className="font-display text-3xl font-black">الصفحة غير موجودة</h1>
        <p className="mt-3 text-zinc-400">قد يكون الرابط قديماً أو أن العمل لم يعد متوفراً.</p>
        <Link href="/" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-linear-to-l from-brand-deep to-orchid px-6 font-bold text-white shadow-lg shadow-brand-deep/40 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          <ArrowRight size={18} /> العودة إلى المكتبة
        </Link>
      </div>
    </main>
  )
}
