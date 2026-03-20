"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { cn } from "@/lib/utils";
import {
  GraduationCap,
  Handshake,
  Landmark,
  Search,
  Scale,
  Sparkles,
  Users,
} from "lucide-react";

export interface ExpandableCardGridItem {
  title: string;
  description: string;
  examples?: string[];
  src?: string;
  /**
   * Optional icon key used when `src` is not provided.
   * Kept as a string so server components can pass it safely.
   */
  icon?: string;
  ctaText?: string;
  ctaLink?: string;
}

export interface ExpandableCardGridProps {
  items: ExpandableCardGridItem[];
  className?: string;
}

function renderCardIcon(icon?: string) {
  const iconClassName = "h-10 w-10 text-primary";

  switch (icon) {
    case "contract":
      return <Scale className={iconClassName} aria-hidden="true" />;
    case "decisions":
      return <Users className={iconClassName} aria-hidden="true" />;
    case "diligence":
      return <Search className={iconClassName} aria-hidden="true" />;
    case "market":
      return <Handshake className={iconClassName} aria-hidden="true" />;
    case "mediation":
      return <Landmark className={iconClassName} aria-hidden="true" />;
    case "education":
      return <GraduationCap className={iconClassName} aria-hidden="true" />;
    default:
      return <Sparkles className={iconClassName} aria-hidden="true" />;
  }
}

export default function ExpandableCardGrid({
  items,
  className,
}: Readonly<ExpandableCardGridProps>) {
  const [active, setActive] = useState<ExpandableCardGridItem | null>(null);
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActive(null);
      }
    }

    if (active) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  useOutsideClick(ref, () => setActive(null));

  return (
    <>
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 h-full w-full z-10"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {active ? (
          <div className="fixed inset-0  grid place-items-center z-[100]">
            <motion.button
              key={`button-${active.title}-${id}`}
              layout
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
                transition: {
                  duration: 0.05,
                },
              }}
              className="flex absolute top-2 right-2 lg:hidden items-center justify-center bg-white rounded-full h-6 w-6"
              onClick={() => setActive(null)}
            >
              <CloseIcon />
            </motion.button>
            <motion.div
              layoutId={`card-${active.title}-${id}`}
              ref={ref}
              className="w-full max-w-[560px]  h-full md:h-fit md:max-h-[90%] flex flex-col bg-card text-card-foreground sm:rounded-3xl overflow-hidden border border-primary/15 shadow-xl"
            >
              <motion.div layoutId={`image-${active.title}-${id}`}>
                {active.src ? (
                  <img
                    width={200}
                    height={200}
                    src={active.src}
                    alt={active.title}
                    className="w-full h-56 lg:h-80 sm:rounded-tr-lg sm:rounded-tl-lg object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-56 lg:h-80 sm:rounded-tr-lg sm:rounded-tl-lg bg-linear-to-br from-primary/20 via-secondary/20 to-accent/20 flex items-center justify-center">
                    {renderCardIcon(active.icon)}
                  </div>
                )}
              </motion.div>

              <div>
                <div className="flex justify-between items-start p-4">
                  <div className="">
                    <motion.h3
                      layoutId={`title-${active.title}-${id}`}
                      className="font-medium text-neutral-700 dark:text-neutral-200 text-base"
                    >
                      {active.title}
                    </motion.h3>
                    <motion.p
                      layoutId={`description-${active.description}-${id}`}
                      className="text-neutral-600 dark:text-neutral-400 text-base"
                    >
                      {active.description}
                    </motion.p>
                  </div>

                  {active.ctaText && active.ctaLink ? (
                    <motion.a
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      href={active.ctaLink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-3 text-sm rounded-full font-bold bg-primary text-primary-foreground"
                    >
                      {active.ctaText}
                    </motion.a>
                  ) : null}
                </div>
                <div className="pt-4 relative px-4">
                  <motion.div
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-neutral-600 text-xs md:text-sm lg:text-base h-40 md:h-fit pb-10 flex flex-col items-start gap-4 overflow-auto dark:text-neutral-400 [mask:linear-gradient(to_bottom,white,white,transparent)] [scrollbar-width:none] [-ms-overflow-style:none] [-webkit-overflow-scrolling:touch]"
                  >
                    {active.examples && active.examples.length > 0 ? (
                      <ul className="list-inside list-disc space-y-1 text-sm">
                        {active.examples.map((example) => (
                          <li key={example}>{example}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted-foreground">
                        No additional examples.
                      </p>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
      <ul
        className={cn(
          "max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-start gap-4",
          className
        )}
      >
        {items.map((card) => (
          <motion.div
            layoutId={`card-${card.title}-${id}`}
            key={card.title}
            onClick={() => setActive(card)}
            className="p-4 flex flex-col bg-card/60 hover:bg-card/80 border border-primary/15 rounded-xl cursor-pointer"
          >
            <div className="flex gap-4 flex-col  w-full">
              <motion.div layoutId={`image-${card.title}-${id}`}>
                {card.src ? (
                  <img
                    width={100}
                    height={100}
                    src={card.src}
                    alt={card.title}
                    className="h-56 w-full rounded-lg object-cover object-top"
                  />
                ) : (
                  <div className="h-56 w-full rounded-lg bg-gradient-to-br from-primary/15 via-secondary/15 to-accent/15 flex items-center justify-center">
                    {renderCardIcon(card.icon)}
                  </div>
                )}
              </motion.div>
              <div className="flex justify-center flex-col gap-2">
                <motion.h3
                  layoutId={`title-${card.title}-${id}`}
                  className="font-medium text-neutral-800 dark:text-neutral-200 text-center md:text-left text-base"
                >
                  {card.title}
                </motion.h3>
                <motion.p
                  layoutId={`description-${card.description}-${id}`}
                  className="text-neutral-600 dark:text-neutral-400 text-center md:text-left text-base"
                >
                  {card.description}
                </motion.p>
              </div>
            </div>
          </motion.div>
        ))}
      </ul>
    </>
  );
}

export const CloseIcon = () => {
  return (
    <motion.svg
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      exit={{
        opacity: 0,
        transition: {
          duration: 0.05,
        },
      }}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-black"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M18 6l-12 12" />
      <path d="M6 6l12 12" />
    </motion.svg>
  );
};

// NOTE: demo data removed; this component is driven by the `items` prop.
