"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { OriginButton } from "@/components/ui/origin-button";
import { ORIGIN_BTN_DARK_GHOST } from "@/lib/button-presets";
import { formatInr } from "@/lib/financial-engine";
import { LOAN_PRODUCTS } from "@/lib/loan-products";
import type { LoanCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface AppleCardItem {
  id: string;
  category: string;
  title: React.ReactNode;
  description?: string;
  meta?: string;
  src: string;
  alt?: string;
  href?: string;
  actionHref?: string;
  actionLabel?: string;
}

const LOAN_CATEGORY_IMAGES: Record<LoanCategory, string> = {
  PERSONAL: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
  BUSINESS: "https://images.unsplash.com/photo-1559523182-a284c3fb7cff?auto=format&fit=crop&w=1000&q=85",
  HOME: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85",
  MORTGAGE_LAP: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=85",
  CAR: "https://images.unsplash.com/photo-1485291571150-772bcfc10da5?auto=format&fit=crop&w=1000&q=85",
  CORPORATE: "https://images.unsplash.com/photo-1554435493-93422e8220c8?auto=format&fit=crop&w=1000&q=85",
  UNSECURED_OD: "https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=1000&q=85",
};

export const DEFAULT_LOAN_CAROUSEL_CARDS: AppleCardItem[] = LOAN_PRODUCTS.map((product) => ({
  id: product.id,
  category: product.shortTitle,
  title: product.name,
  description: product.tagline,
  meta: `${formatInr(product.minAmountInr)} – ${formatInr(product.maxAmountInr)} · From ${product.indicativeRateMin}% p.a.`,
  src: LOAN_CATEGORY_IMAGES[product.category],
  alt: `${product.name} architectural showcase`,
  href: `/loans/${product.slug}`,
  actionHref: `/apply?category=${product.category}`,
  actionLabel: `Apply for ${product.name}`,
}));

interface AppleCardCarouselProps {
  cards?: AppleCardItem[];
  heading?: React.ReactNode;
  showHeader?: boolean;
  className?: string;
}

export function AppleCardCarousel({
  cards = DEFAULT_LOAN_CAROUSEL_CARDS,
  heading = "Seven loan categories, configurable by policy",
  showHeader = true,
  className,
}: AppleCardCarouselProps) {
  const navigate = useNavigate();
  const [api, setApi] = React.useState<CarouselApi>();
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(true);

  React.useEffect(() => {
    if (!api) return;
    const update = () => {
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
    };
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <div className={cn("w-full py-2", className)}>
      {showHeader && (
        <div className="mb-8 px-2 sm:mb-10 sm:px-4">
          <h2 className="text-3xl font-medium tracking-tight text-[#fcfcfd] sm:text-4xl lg:text-5xl">
            {heading}
          </h2>
        </div>
      )}

      <Carousel
        setApi={setApi}
        opts={{ align: "start", dragFree: true }}
        className="w-full"
      >
        <CarouselContent className="-ml-5 py-4 pl-1 pr-4 sm:-ml-6 sm:pr-6">
          {cards.map((card) => {
            const targetHref = card.href || card.actionHref;
            const buttonHref = card.actionHref || card.href;

            return (
              <CarouselItem key={card.id} className="basis-auto pl-5 sm:pl-6">
                <div
                  role={targetHref ? "link" : undefined}
                  tabIndex={targetHref ? 0 : undefined}
                  onClick={() => {
                    if (targetHref) navigate(targetHref);
                  }}
                  onKeyDown={(e) => {
                    if (targetHref && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      navigate(targetHref);
                    }
                  }}
                  className={cn(
                    "group relative flex h-[430px] w-[274px] cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border border-white/12 bg-[#0c0d12] p-6 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02] hover:border-[#ff3d00]/45 sm:h-[470px] sm:w-[316px] sm:p-7 lg:h-[500px] lg:w-[356px] lg:p-8"
                  )}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-[linear-gradient(90deg,transparent,rgba(255,61,0,0.55),transparent)]"
                  />
                  <img
                    src={card.src}
                    alt={card.alt || (typeof card.title === "string" ? card.title : card.category)}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />

                  {/* Dual atmospheric dark scrim preserving photo depth and crisp typography contrast */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,10,14,0.88)_0%,rgba(8,10,14,0.38)_46%,rgba(8,10,14,0.92)_100%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(85%_60%_at_0%_100%,rgba(255,61,0,0.22),transparent_65%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <div className="relative z-10 flex flex-col gap-2.5 text-[#fcfcfd] sm:gap-3">
                    <h3 className="text-2xl font-semibold tracking-tight leading-tight text-white sm:text-[28px]">
                      {card.title}
                    </h3>
                    {card.description && (
                      <p className="text-sm leading-relaxed text-[#d1d5db] line-clamp-3">
                        {card.description}
                      </p>
                    )}
                  </div>

                  <div className="relative z-10 flex items-end justify-between gap-3 pt-4">
                    <div className="min-w-0 space-y-1.5">
                      {card.meta && (
                        <div className="font-mono text-[11px] leading-snug text-[#d1d5db] tabular-nums">
                          {card.meta}
                        </div>
                      )}
                      {card.href && (
                        <Link
                          to={card.href}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center text-xs font-medium text-[#ff8b66] transition-colors hover:text-white"
                        >
                          View checklist
                        </Link>
                      )}
                    </div>

                    <OriginButton
                      type="button"
                      aria-label={card.actionLabel || `Explore ${card.category}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (buttonHref) navigate(buttonHref);
                      }}
                      className="h-11 w-11 shrink-0 rounded-full p-0 shadow-lg [--ic-background:#ffffff] [--ic-border:rgba(255,255,255,0.22)] [--ic-card-foreground:#111111] [--ic-card:#ffffff] [--ic-foreground:#ff3d00]"
                    >
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45 will-change-transform" />
                    </OriginButton>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {/* Bottom-right OriginButton controls */}
      <div className="mt-5 flex justify-end gap-2.5 pr-1">
        <OriginButton
          type="button"
          aria-label="Previous loan category"
          onClick={() => api?.scrollPrev()}
          disabled={!canScrollPrev}
          className={`h-10 w-10 rounded-full p-0 disabled:opacity-35 ${ORIGIN_BTN_DARK_GHOST}`}
        >
          <ArrowLeft className="h-4 w-4" />
        </OriginButton>
        <OriginButton
          type="button"
          aria-label="Next loan category"
          onClick={() => api?.scrollNext()}
          disabled={!canScrollNext}
          className={`h-10 w-10 rounded-full p-0 disabled:opacity-35 ${ORIGIN_BTN_DARK_GHOST}`}
        >
          <ArrowRight className="h-4 w-4" />
        </OriginButton>
      </div>
    </div>
  );
}

export default AppleCardCarousel;
