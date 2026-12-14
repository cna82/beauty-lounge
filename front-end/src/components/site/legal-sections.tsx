import { Container } from "./primitives";
import { Reveal } from "./reveal";

export type LegalSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  list?: string[];
};

/** Shared long-form legal layout: readable measure, quiet numbering, print-safe. */
export function LegalSections({ sections }: { sections: LegalSection[] }) {
  return (
    <Container narrow className="py-[clamp(3rem,6vw,5rem)]">
      <div className="mb-8 flex flex-wrap gap-2">
        {sections.map((section, index) => (
          <a key={section.id} href={`#${section.id}`} className="chip hover:border-jade/40">
            {(index + 1).toLocaleString("fa-IR", { useGrouping: false })}. {section.title}
          </a>
        ))}
      </div>

      <div className="flex flex-col gap-9">
        {sections.map((section, index) => (
          <Reveal
            as="section"
            key={section.id}
            id={section.id}
            className="border-ink/8 scroll-mt-28 border-b pb-8 last:border-0"
          >
            <h2 className="display text-jade-deep flex items-baseline gap-3 text-[1.2rem] leading-8">
              <span className="number-badge text-champagne text-[0.95rem]">
                {String(index + 1).padStart(2, "0")}
              </span>
              {section.title}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph.slice(0, 20)} className="text-ink/75 mt-3 text-[0.86rem] leading-8">
                {paragraph}
              </p>
            ))}
            {section.list ? (
              <ul className="mt-3 flex flex-col gap-2">
                {section.list.map((item) => (
                  <li
                    key={item.slice(0, 20)}
                    className="text-ink/75 flex items-start gap-2.5 text-[0.84rem] leading-8"
                  >
                    <span
                      aria-hidden="true"
                      className="bg-champagne mt-3 size-1.5 shrink-0 rounded-full"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </Reveal>
        ))}
      </div>
    </Container>
  );
}
