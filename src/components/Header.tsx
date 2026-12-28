"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Header() {
    const pathname = usePathname();
    const isCurrent = (href: string) =>
        /^\/(learn|slides)/.test(href) ? pathname.startsWith(href.replace("/1", "")) : pathname === href;
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <>
            <header className="glass sticky top-0 z-50 px-6 lg:px-10 py-3">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <Image
                            src="/python-logo.png"
                            alt="Python Logo"
                            width={34}
                            height={34}
                            className=""
                        />
                        <h2 className="font-display text-on-surface text-lg font-bold leading-tight tracking-tight">
                            הכנה למבחן בפייתון
                        </h2>
                    </div>

                    {/* Desktop Nav */}
                    <nav className="hidden lg:flex items-center gap-1">
                        {[
                            { href: "/", label: "ראשי" },
                            { href: "/learn/1", label: "שיעורים" },
                            { href: "/slides", label: "מצגות" },
                            { href: "/guides/data-types", label: "טיפוסי נתונים" },
                            { href: "/guides/exceptions", label: "עץ חריגות" },
                            { href: "/exam", label: "תרגול לפי נושא" },
                        ].map(({ href, label }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={isCurrent(href) ? "page" : undefined}
                                className={`px-3 py-2 rounded-lg hover:text-on-surface hover:bg-surface-container-high text-[15px] font-medium transition-colors ${isCurrent(href) ? "text-primary" : "text-on-surface-variant"}`}
                            >
                                {label}
                            </Link>
                        ))}
                        <Link
                            href="/exam/final"
                            className="mr-2 px-4 py-1.5 gradient-cta rounded-lg text-on-primary text-sm font-bold transition-all hover:opacity-90 "
                        >
                            מאגר מבחנים
                        </Link>
                    </nav>

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        {/* Mobile hamburger */}
                        <button
                            className="lg:hidden p-2 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            aria-label="תפריט"
                            aria-expanded={mobileOpen}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {mobileOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile Nav Panel */}
            {mobileOpen && (
                <div className="lg:hidden glass-strong fixed top-[56px] inset-x-0 z-40 py-4 px-6 flex flex-col gap-2">
                    {[
                        { href: "/", label: "ראשי" },
                        { href: "/learn/1", label: "שיעורים" },
                        { href: "/slides", label: "מצגות" },
                        { href: "/guides/data-types", label: "טיפוסי נתונים" },
                        { href: "/guides/exceptions", label: "עץ חריגות" },
                        { href: "/exam", label: "תרגול לפי נושא" },
                        { href: "/exam/final", label: "מאגר מבחנים" },
                    ].map(({ href, label }) => (
                        <Link
                            key={href}
                            href={href}
                            onClick={() => setMobileOpen(false)}
                            className="px-4 py-3 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high text-sm font-medium transition-all"
                        >
                            {label}
                        </Link>
                    ))}
                </div>
            )}
        </>
    );
}
