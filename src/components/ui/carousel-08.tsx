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
  stickyScroll?: boolean;
  stickyHeader?: React.ReactNode;
  className?: string;
}

function LoanCardItem({
  card,
  onNavigate,
  wasDraggedRef,
  dragStartRef,
}: {
  card: AppleCardItem;
  onNavigate: (href: string) => void;
  wasDraggedRef?: React.MutableRefObject<boolean>;
  dragStartRef?: React.MutableRefObject<{ x: number; y: number } | null>;
}) {
  const targetHref = card.href || card.actionHref;
  const buttonHref = card.actionHref || card.href;

  return (
    <div
      role={targetHref ? "link" : undefined}
      tabIndex={targetHref ? 0 : undefined}
      onPointerDown={(e) => {
        if (!dragStartRef || !wasDraggedRef) return;
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        wasDraggedRef.current = false;
      }}
      onPointerMove={(e) => {
        if (!dragStartRef?.current || !wasDraggedRef) return;
        const dx = Math.abs(e.clientX - dragStartRef.current.x);
        const dy = Math.abs(e.clientY - dragStartRef.current.y);
        if (dx > 6 || dy > 6) wasDraggedRef.current = true;
      }}
      onPointerUp={() => {
        if (dragStartRef) dragStartRef.current = null;
      }}
      onClick={() => {
        if (wasDraggedRef?.current) {
          wasDraggedRef.current = false;
          return;
        }
        if (targetHref) onNavigate(targetHref);
      }}
      onKeyDown={(e) => {
        if (targetHref && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onNavigate(targetHref);
        }
      }}
      className={cn(
        "group relative flex h-[400px] w-[274px] shrink-0 cursor-pointer select-none flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#24262b] p-6 transition-[border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/25 sm:h-[430px] sm:w-[316px] sm:p-7 lg:h-[460px] lg:w-[356px] lg:p-8"
      )}
    >
      <img
        src={card.src}
        alt={card.alt || (typeof card.title === "string" ? card.title : card.category)}
        loading="lazy"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
      />

      {/* Quiet scrim for text readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(20,21,24,0.76)_0%,rgba(20,21,24,0.18)_48%,rgba(20,21,24,0.82)_100%)]"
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
            if (buttonHref) onNavigate(buttonHref);
          }}
          className="h-11 w-11 shrink-0 rounded-full p-0 shadow-lg [--ic-background:#ffffff] [--ic-border:rgba(255,255,255,0.22)] [--ic-card-foreground:#111111] [--ic-card:#ffffff] [--ic-foreground:#ff3d00]"
        >
          <ArrowUpRight className="h-4 w-4" />
        </OriginButton>
      </div>
    </div>
  );
}

function StickyHorizontalCarousel({
  cards,
  stickyHeader,
  className,
}: {
  cards: AppleCardItem[];
  stickyHeader?: React.ReactNode;
  className?: string;
}) {
  const navigate = useNavigate();
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const progressRef = React.useRef<HTMLDivElement>(null);
  const [maxScrollX, setMaxScrollX] = React.useState(0);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(true);
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const track = trackRef.current;
      if (!vp || !track) return;
      const distance = Math.max(0, track.scrollWidth - vp.clientWidth);
      setMaxScrollX(distance);
      setCanNext(distance > 4);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [cards.length]);

  React.useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const wrapper = wrapperRef.current;
      const track = trackRef.current;
      if (!wrapper || !track) return;
      if (maxScrollX <= 0) {
        track.style.transform = "translate3d(0, 0, 0)";
        if (progressRef.current) progressRef.current.style.transform = "scaleX(1)";
        setCanPrev(false);
        setCanNext(false);
        return;
      }

      const rect = wrapper.getBoundingClientRect();
      const raw = -rect.top / maxScrollX;
      const progress = Math.max(0, Math.min(1, raw));
      const x = -progress * maxScrollX;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.max(0.06, progress)})`;
      }

      setCanPrev(progress > 0.01);
      setCanNext(progress < 0.99);
      setActiveIndex(Math.min(cards.length - 1, Math.round(progress * (cards.length - 1))));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [maxScrollX, cards.length]);

  const scrollByStep = (direction: -1 | 1) => {
    const wrapper = wrapperRef.current;
    if (!wrapper || maxScrollX <= 0) return;
    const step = cards.length > 1 ? maxScrollX / (cards.length - 1) : 380;
    const rect = wrapper.getBoundingClientRect();
    const wrapperTop = rect.top + window.scrollY;
    const currentOffset = Math.max(0, Math.min(maxScrollX, window.scrollY - wrapperTop));
    const nextOffset = Math.max(0, Math.min(maxScrollX, currentOffset + direction * step));
    window.scrollTo({ top: wrapperTop + nextOffset, behavior: "smooth" });
  };

  return (
    <div
      ref={wrapperRef}
      className={cn("relative w-full", className)}
      style={{ height: maxScrollX > 0 ? `calc(100dvh + ${maxScrollX}px)` : "auto" }}
    >
      <div className="sticky top-0 flex min-h-[100dvh] flex-col justify-center overflow-hidden pt-16 pb-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:gap-8 sm:px-6 lg:px-8">
          {stickyHeader}

          <div ref={viewportRef} className="w-full overflow-hidden py-3">
            <div
              ref={trackRef}
              className="flex w-max items-stretch gap-5 will-change-transform sm:gap-6"
            >
              {cards.map((card) => (
                <LoanCardItem
                  key={card.id}
                  card={card}
                  onNavigate={(href) => navigate(href)}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[#c7cad4] tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")} / {String(cards.length).padStart(2, "0")}
              </span>
              <div className="h-1 w-32 overflow-hidden rounded-full bg-white/15 sm:w-48">
                <div
                  ref={progressRef}
                  className="h-full origin-left rounded-full bg-[#ff3d00] transition-transform duration-75"
                  style={{ transform: "scaleX(0.06)" }}
                />
              </div>
            </div>

            <div className="flex gap-2.5">
              <OriginButton
                type="button"
                aria-label="Previous loan category"
                onClick={() => scrollByStep(-1)}
                disabled={!canPrev}
                className={`h-10 w-10 rounded-full p-0 disabled:opacity-35 ${ORIGIN_BTN_DARK_GHOST}`}
              >
                <ArrowLeft className="h-4 w-4" />
              </OriginButton>
              <OriginButton
                type="button"
                aria-label="Next loan category"
                onClick={() => scrollByStep(1)}
                disabled={!canNext}
                className={`h-10 w-10 rounded-full p-0 disabled:opacity-35 ${ORIGIN_BTN_DARK_GHOST}`}
              >
                <ArrowRight className="h-4 w-4" />
              </OriginButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppleCardCarousel({
  cards = DEFAULT_LOAN_CAROUSEL_CARDS,
  heading = "Seven loan categories, configurable by policy",
  showHeader = true,
  stickyScroll = false,
  stickyHeader,
  className,
}: AppleCardCarouselProps) {
  const navigate = useNavigate();
  const [api, setApi] = React.useState<CarouselApi>();
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(true);
  const dragStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const wasDraggedRef = React.useRef(false);
  const [prefersReduced, setPrefersReduced] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  React.useEffect(() => {
    if (!api) return;
    const update = () => {
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
    };
    update();
    api.on("select", update);
    api.on("reInit", update);
    api.on("scroll", update);
    api.on("settle", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
      api.off("scroll", update);
      api.off("settle", update);
    };
  }, [api]);

  const handleWheel = React.useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (!api) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
        e.preventDefault();
        if (e.deltaX > 0) api.scrollNext();
        else api.scrollPrev();
      }
    },
    [api]
  );

  if (stickyScroll && !prefersReduced) {
    return (
      <StickyHorizontalCarousel
        cards={cards}
        stickyHeader={stickyHeader}
        className={className}
      />
    );
  }

  return (
    <div className={cn("w-full py-2", className)} onWheel={handleWheel}>
      {stickyHeader}
      {showHeader && (
        <div className="mb-8 px-2 sm:mb-10 sm:px-4">
          <h2 className="text-3xl font-medium tracking-tight text-[#fcfcfd] sm:text-4xl lg:text-5xl">
            {heading}
          </h2>
        </div>
      )}

      <Carousel
        setApi={setApi}
        opts={{
          align: "start",
          containScroll: "trimSnaps",
          slidesToScroll: 1,
          dragFree: false,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-5 py-4 sm:-ml-6">
          {cards.map((card) => (
            <CarouselItem key={card.id} className="basis-auto pl-5 sm:pl-6">
              <LoanCardItem
                card={card}
                onNavigate={(href) => navigate(href)}
                wasDraggedRef={wasDraggedRef}
                dragStartRef={dragStartRef}
              />
            </CarouselItem>
          ))}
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
