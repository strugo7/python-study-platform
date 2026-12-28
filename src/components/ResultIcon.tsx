import { BookOpen, ThumbsUp, Trophy } from "lucide-react";

interface ResultIconProps {
    percentage: number;
    passAt: number;
    excellentAt?: number;
    className?: string;
}

/** Decorative icon matching an exam score; the score itself is always shown as text next to it. */
export default function ResultIcon({ percentage, passAt, excellentAt = 90, className = "w-14 h-14" }: ResultIconProps) {
    const Icon = percentage >= excellentAt ? Trophy : percentage >= passAt ? ThumbsUp : BookOpen;
    return <Icon aria-hidden="true" strokeWidth={1.5} className={`inline-block text-primary ${className}`} />;
}
