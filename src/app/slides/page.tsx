import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import RichText from "@/components/RichText";
import { getModuleById } from "@/data/curriculumLoader";
import decks from "@/data/decks/index.json";

export const metadata: Metadata = { title: "מצגות אינטרקטיביות" };

export default function SlidesIndex() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 lg:pt-14 pb-16">
                <h1 className="font-display text-5xl lg:text-7xl font-black leading-none text-on-surface">מצגות אינטרקטיביות</h1>
                <p className="mt-5 max-w-[56ch] text-lg lg:text-xl leading-relaxed text-on-surface-variant">
                    קוראים קוד שורה אחרי שורה, ורואים אחרי כל שורה מה השתנה בזיכרון ולמה. ברגעים החשובים עוצרים ושואלים אתכם מה יקרה.
                </p>
                <ol className="mt-12 flex flex-col gap-2">
                    {decks.map((deck) => (
                        <li key={deck.id} className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-5 md:gap-10 p-6 lg:p-8 rounded-xl bg-[var(--surface-container)]">
                            <div className="flex items-start gap-5">
                                <span className="font-display text-4xl font-light leading-none text-primary tabular-nums">{deck.id}</span>
                                <div>
                                    <h2 className="font-display text-2xl font-bold leading-tight text-on-surface">{getModuleById(deck.id)?.title}</h2>
                                    <Link href={`/slides/${deck.id}`} aria-label={`להתחיל את המצגת ${getModuleById(deck.id)?.title}`} className="mt-4 inline-flex items-center min-h-12 px-5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-bold transition-colors">
                                        להתחיל
                                    </Link>
                                </div>
                            </div>
                            <ul className="grid sm:grid-cols-2 gap-x-4 content-start">
                                {deck.scenes.map((scene, i) => (
                                    <li key={scene.title}>
                                        <Link href={`/slides/${deck.id}?topic=${i + 1}`} className="flex items-center min-h-11 px-3 py-2 -mx-3 rounded-lg leading-snug text-on-surface hover:bg-surface-container-highest transition-colors">
                                            <span><RichText raw>{scene.title}</RichText></span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ol>
            </main>
        </div>
    );
}
