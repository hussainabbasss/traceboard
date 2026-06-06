import { HeroSidePreview } from "@/components/landing/hero-side-preview";
import { phase } from "@/components/landing/scene-easing";
import { TerminalCommand } from "@/components/landing/terminal-command";
import { cn } from "@/lib/utils";

const SECTION_HEIGHTS = ["80vh", "136vh", "116vh", "56vh"] as const;

interface LandingSectionsProps {
  progress: number;
}

interface NarrativeBlock {
  headline?: string;
  subheadline?: string;
  body?: string;
  showTerminal?: boolean;
  showHeroPreview?: boolean;
}

const BLOCKS: NarrativeBlock[] = [
  {
    headline: "Stop writing context. Start writing features.",
    subheadline:
      "Drop your PRD, sketch your architecture, and collaborate in real time. Traceboard automatically compiles your codebase context so you can prompt your AI editor instantly.",
    showTerminal: true,
    showHeroPreview: true,
  },
  {
    body: "Align your team in 2D. Build in 3D. A real-time multiplayer canvas where your flowcharts, system logic, and documentation live together.",
  },
  {
    body: "Zero-effort scoping. Traceboard reads your canvas nodes, parses your documents, and builds an optimized context tree (`.traceboard/context.json`) natively mapped for your AI engine.",
  },
  {
    body: "Bring your own editor. Plug the Traceboard engine directly into Cursor or VS Code. No context window choking. Just pure, accurate code generation.",
  },
];

export function LandingSections({ progress }: LandingSectionsProps) {
  return (
    <div className="relative z-10">
      {BLOCKS.map((block, index) => {
        const sectionReveal = 1 - phase(progress, index * 0.08, index * 0.08 + 0.06);
        const isHero = index === 0;
        const isLastFrame = index === BLOCKS.length - 1;
        const editorFocus = phase(progress, 0.86, 1);

        return (
          <section
            key={index}
            className={cn(
              "relative flex min-h-[70vh] px-4 sm:px-6 lg:px-8",
              isHero
                ? "items-center justify-center"
                : isLastFrame
                  ? "items-start justify-end pt-[6vh] sm:pt-[10vh] lg:pt-[14vh]"
                  : cn(
                      "items-center",
                      index % 2 === 0 ? "justify-start" : "justify-end"
                    )
            )}
            style={{ minHeight: SECTION_HEIGHTS[index] }}
          >
            {isHero ? (
              <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
                <div
                  className="rounded-xl border border-border/40 bg-base/70 p-6 backdrop-blur-md sm:p-8"
                  style={{
                    opacity: 1 - sectionReveal * 0.15,
                    transform: `translateY(${sectionReveal * 12}px)`,
                  }}
                >
                  <h1 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl lg:text-5xl">
                    {block.headline}
                  </h1>
                  <p className="mt-4 text-base leading-relaxed text-secondary sm:text-lg">
                    {block.subheadline}
                  </p>
                  {block.showTerminal ? (
                    <TerminalCommand
                      command="npm i -g traceboard"
                      className="mt-8 max-w-md"
                    />
                  ) : null}
                </div>
                {block.showHeroPreview ? (
                  <HeroSidePreview progress={progress} />
                ) : null}
              </div>
            ) : (
              <div
                className={cn(
                  "w-full max-w-xl rounded-xl border p-6 backdrop-blur-md sm:p-8",
                  isLastFrame
                    ? "border-border/70 bg-sidebar/92 shadow-2xl"
                    : "border-border/40 bg-base/70",
                  index % 2 === 0 ? "mr-auto lg:ml-[8%]" : "ml-auto lg:mr-[8%]"
                )}
                style={{
                  opacity: isLastFrame
                    ? 0.88 + editorFocus * 0.12
                    : 1 - sectionReveal * 0.2,
                  transform: isLastFrame
                    ? `translateY(-${12 + editorFocus * 28}px)`
                    : `translateY(${sectionReveal * 16}px)`,
                }}
              >
                <p
                  className={cn(
                    "leading-relaxed text-primary",
                    isLastFrame ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
                  )}
                >
                  {block.body}
                </p>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
