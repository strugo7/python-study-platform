import { notFound } from "next/navigation";
import SlidePlayer from "@/components/slides/SlidePlayer";
import type { Scene } from "@/components/slides/types";
import { getModuleByStringId, getNextModule } from "@/data/curriculumLoader";
import decks from "@/data/decks/index.json";

interface SlidesPageProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ topic?: string }>;
}

export async function generateMetadata({ params }: SlidesPageProps) {
    const lesson = getModuleByStringId((await params).id);
    return { title: lesson ? `מצגת: ${lesson.title}` : "מצגות" };
}

export default async function SlidesPage({ params, searchParams }: SlidesPageProps) {
    const lesson = getModuleByStringId((await params).id);
    if (!lesson || !decks.some((d) => d.id === lesson.id)) notFound();

    const { scenes } = (await import(`@/data/decks/${lesson.id}.json`)).default as { scenes: Scene[] };
    const topic = Number((await searchParams).topic);
    const firstScene = Number.isInteger(topic) && topic >= 1 && topic <= scenes.length ? topic - 1 : 0;
    const next = getNextModule(lesson.id);

    return <SlidePlayer key={lesson.id} moduleId={lesson.id} title={lesson.title} scenes={scenes} firstScene={firstScene} next={next && { id: next.id, title: next.title }} />;
}
