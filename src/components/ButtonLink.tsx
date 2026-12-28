import Link from "next/link";
import type { ReactNode } from "react";

const BASE = "inline-flex items-center justify-center gap-2 min-h-13 px-6 rounded-lg text-lg transition-colors";
export const buttonStyles = {
    primary: `${BASE} bg-primary hover:bg-primary-hover text-on-primary font-bold`,
    secondary: `${BASE} bg-surface-container-high hover:bg-surface-container-highest text-on-surface`,
};

export default function ButtonLink({ href, variant = "secondary", children }: { href: string; variant?: keyof typeof buttonStyles; children: ReactNode }) {
    return <Link href={href} className={buttonStyles[variant]}>{children}</Link>;
}
