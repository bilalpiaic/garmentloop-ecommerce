"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  linkUrl: string | null;
  linkText: string | null;
}

interface BannerCarouselProps {
  banners: Banner[];
  autoplayDelay?: number;
  className?: string;
}

/**
 * Animated banner carousel component
 * Features auto-play (5 second default), navigation arrows, and dot indicators
 */
export function BannerCarousel({
  banners,
  autoplayDelay = 5000,
  className,
}: BannerCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: autoplayDelay, stopOnInteraction: false }),
  ]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  if (banners.length === 0) {
    return null;
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* Carousel Container */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {banners.map((banner) => (
            <BannerSlide key={banner.id} banner={banner} />
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      {banners.length > 1 && (
        <>
          <Button
            variant="secondary"
            size="icon"
            className="absolute left-4 top-1/2 z-10 h-10 w-10 -translate-y-1/2 rounded-full opacity-70 transition-opacity hover:opacity-100"
            onClick={scrollPrev}
            aria-label="Previous banner"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="absolute right-4 top-1/2 z-10 h-10 w-10 -translate-y-1/2 rounded-full opacity-70 transition-opacity hover:opacity-100"
            onClick={scrollNext}
            aria-label="Next banner"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </>
      )}

      {/* Dot Indicators */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {scrollSnaps.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={cn(
                "h-2 w-2 rounded-full transition-all",
                index === selectedIndex
                  ? "w-6 bg-white"
                  : "bg-white/50 hover:bg-white/75"
              )}
              aria-label={`Go to banner ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Individual banner slide
 */
function BannerSlide({ banner }: { banner: Banner }) {
  const content = (
    <div className="relative aspect-banner-mobile min-w-full sm:aspect-banner">
      {/* Background Image */}
      <Image
        src={banner.imageUrl}
        alt={banner.title}
        fill
        className="hidden object-cover sm:block"
        priority
        sizes="100vw"
      />
      {/* Mobile Image */}
      <Image
        src={banner.mobileImageUrl || banner.imageUrl}
        alt={banner.title}
        fill
        className="object-cover sm:hidden"
        priority
        sizes="100vw"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12 lg:px-24">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold text-white sm:text-4xl lg:text-5xl">
            {banner.title}
          </h2>
          {banner.subtitle ? <p className="mt-2 text-sm text-white/90 sm:mt-4 sm:text-lg">
              {banner.subtitle}
            </p> : null}
          {banner.linkText ? <div className="mt-4 sm:mt-6">
              <span className="inline-flex items-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-white/90 sm:px-6 sm:py-3 sm:text-base">
                {banner.linkText}
              </span>
            </div> : null}
        </div>
      </div>
    </div>
  );

  if (banner.linkUrl) {
    return (
      <Link href={banner.linkUrl} className="min-w-full">
        {content}
      </Link>
    );
  }

  return <div className="min-w-full">{content}</div>;
}

/**
 * Banner carousel skeleton for loading state
 */
export function BannerCarouselSkeleton() {
  return (
    <div className="aspect-banner-mobile skeleton sm:aspect-banner" />
  );
}
