import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Mail } from "lucide-react";

type PolicySection = {
  id: string;
  title: string;
  content: ReactNode;
};

type PolicyPageProps = {
  eyebrow: string;
  title: string;
  accent: string;
  intro: string;
  icon: LucideIcon;
  sections: PolicySection[];
};

export default function PolicyPage({
  eyebrow,
  title,
  accent,
  intro,
  icon: Icon,
  sections,
}: PolicyPageProps) {
  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      <header className="relative overflow-hidden border-b border-white/10 bg-[#151515]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#E32932]/10 blur-3xl"
        />
        <div className="container-main relative py-14 sm:py-20 lg:py-24">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-gray-400">
            <Link className="transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E32932]" href="/">
              Home
            </Link>
            <span aria-hidden="true" className="px-2 text-gray-600">/</span>
            <span aria-current="page" className="text-gray-300">
              {title} {accent}
            </span>
          </nav>

          <div className="flex items-start gap-4 sm:gap-6">
            <span className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E32932]/30 bg-[#E32932]/10 text-[#E32932] sm:h-14 sm:w-14">
              <Icon aria-hidden="true" size={25} />
            </span>
            <div className="min-w-0">
              <p className="section-label">{eyebrow}</p>
              <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">
                {title} <span className="text-[#E32932]">{accent}</span>
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base sm:leading-8">
                {intro}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container-main grid gap-8 py-10 sm:py-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14 lg:py-16">
        <nav
          aria-label="On this page"
          className="h-fit rounded-2xl border border-white/10 bg-[#111111] p-5 lg:sticky lg:top-28"
        >
          <h2 className="text-xs font-extrabold uppercase tracking-[0.18em] text-gray-400">
            On this page
          </h2>
          <ol className="mt-4 space-y-1">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E32932]"
                >
                  <span className="text-xs font-bold text-[#E32932]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="min-w-0">
          <div className="space-y-5">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className="scroll-mt-28 rounded-2xl border border-white/10 bg-[#151515] p-5 sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="pt-1 text-xs font-black tracking-widest text-[#E32932]"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h2
                      id={`${section.id}-heading`}
                      className="text-xl font-black sm:text-2xl"
                    >
                      {section.title}
                    </h2>
                    <div className="mt-4 space-y-4 text-sm leading-7 text-gray-300 sm:text-base sm:leading-8">
                      {section.content}
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <aside className="mt-6 flex flex-col gap-5 rounded-2xl border border-[#E32932]/25 bg-[#E32932]/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <h2 className="text-lg font-black">Need a hand with an order?</h2>
              <p className="mt-1 text-sm leading-6 text-gray-400">
                Our team can help with questions about your delivery or order.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#E32932] px-4 py-2 text-sm font-bold transition hover:bg-[#B91924] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Contact us <ArrowUpRight aria-hidden="true" size={16} />
              </Link>
              <a
                href="mailto:info@nyamakokwani.co.za"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-bold text-gray-200 transition hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E32932]"
              >
                <Mail aria-hidden="true" size={16} /> Email us
              </a>
            </div>
          </aside>
        </article>
      </div>
    </div>
  );
}
