import Link from "next/link";
import Header from "@/components/Header";
import MemoryDemo from "@/components/memory/MemoryDemo";
import { getAllModules, getCurriculumStats } from "@/data/curriculumLoader";

export default function Dashboard() {
  const modules = getAllModules();
  const stats = getCurriculumStats();

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-0">
      <Header />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-10 lg:py-14">
        <section className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] items-center gap-10 lg:gap-14">
          <div className="flex flex-col gap-6">
            <h1 className="font-display text-5xl xl:text-7xl font-black leading-[1.03] text-on-surface">
              לראות מה פייתון עושה בזיכרון
            </h1>
            <p className="text-lg xl:text-xl leading-relaxed text-on-surface-variant max-w-[36ch]">
              {modules.length} מודולים ו־{stats.totalQuestions} שאלות תרגול. עוצרים בשורה ורואים על מה כל משתנה מצביע.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/learn/1"
                className="px-6 py-3.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-lg font-bold transition-colors"
              >
                להתחיל במודול 1
              </Link>
              <Link
                href="/slides"
                className="px-5 py-3.5 rounded-lg bg-surface-container-high text-on-surface text-lg hover:bg-surface-container-highest transition-colors"
              >
                למצגות האינטרקטיביות
              </Link>
              <Link
                href="/exam"
                className="px-5 py-3.5 rounded-lg text-on-surface text-lg hover:bg-surface-container-high transition-colors"
              >
                תרגול אקראי
              </Link>
            </div>
          </div>
          <MemoryDemo />
        </section>

        <section id="modules" className="mt-16 lg:mt-20">
          <h2 className="font-display text-3xl font-bold text-on-surface mb-5">מודולי הקורס, לפי הסדר</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2">
            {modules.map((module) => {
              const questionCount = (module.practice_questions?.length || 0) + (module.exam_prep_questions?.length || 0);
              return (
                <li
                  key={module.id}
                  className="group relative flex flex-col justify-between gap-8 min-h-44 p-5 rounded-xl bg-[var(--surface-container)] hover:bg-surface-container-highest focus-within:bg-surface-container-highest transition-colors"
                >
                  <div className="flex items-baseline justify-between text-on-surface-variant">
                    <span className="text-2xl font-light tabular-nums group-hover:text-primary transition-colors">{module.id}</span>
                    <span className="text-sm">{module.theory_sections?.length || 0} פרקים</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-xl font-bold leading-tight text-on-surface">
                      {/* The lesson link covers the card; the practice link sits above it. */}
                      <Link href={`/learn/${module.id}`} className="after:absolute after:inset-0 after:rounded-xl">
                        {module.title}
                      </Link>
                    </h3>
                    <Link
                      href={`/exam?module=${module.id}`}
                      aria-label={`תרגול ${module.title}, ${questionCount} שאלות`}
                      className="relative z-10 self-start -mx-2 px-2 py-1.5 rounded-md text-sm text-primary hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      תרגול, {questionCount} שאלות
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mt-3 p-6 lg:p-8 rounded-xl bg-primary text-on-primary flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl lg:text-3xl font-black">מוכנים למבחן?</h2>
            <p className="mt-1 text-lg">מבחנים מסכמים מלאים, ומבחן סיום של שעתיים עם טיימר.</p>
          </div>
          <Link
            href="/exam/final"
            className="px-6 py-3.5 rounded-lg bg-background-dark text-on-surface text-lg font-bold hover:bg-surface-container-highest transition-colors"
          >
            למאגר המבחנים
          </Link>
        </section>
      </main>

      {/* Mobile Bottom Nav — glassmorphism */}
      <footer className="lg:hidden fixed bottom-0 left-0 right-0 glass-strong py-3 px-6 flex justify-around items-center z-50" style={{ borderTop: '1px solid rgb(var(--outline-rgb) / 0.3)' }}>
        <Link href="/" aria-current="page" className="flex flex-col items-center gap-1 text-primary">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
          <span className="text-xs font-bold">ראשי</span>
        </Link>
        <Link href="/learn/1" className="flex flex-col items-center gap-1 text-on-surface-variant">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span className="text-xs font-bold">שיעורים</span>
        </Link>
        <Link href="/exam" className="flex flex-col items-center gap-1 text-on-surface-variant">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="text-xs font-bold">בחינה</span>
        </Link>
        <Link href="/exam/final" className="flex flex-col items-center gap-1 text-on-surface-variant">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span className="text-xs font-bold">מאגר</span>
        </Link>
      </footer>
    </div>
  );
}
