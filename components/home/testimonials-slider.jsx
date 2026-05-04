'use client';

import Image from 'next/image';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6';
import { useMemo, useRef } from 'react';
import { Autoplay, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { shouldBypassImageOptimization } from '@/lib/next-image';

function TestimonialCard({ content, authorName, designation, imageUrl }) {
  return (
    <div className="flex min-h-60 flex-col justify-between rounded-[1.75rem] bg-white p-7 shadow-[0_14px_36px_rgba(15,23,42,0.08)]">
      <p className="mb-6 text-sm leading-8 text-slate-500 italic">
        &quot;{content}&quot;
      </p>

      <div className="flex items-center">
        {imageUrl ? (
          <Image
            src={imageUrl}
            width={56}
            height={56}
            alt={authorName || 'Investor'}
            unoptimized={shouldBypassImageOptimization(imageUrl)}
            className="mr-4 h-14 w-14 shrink-0 rounded-full border border-slate-200 object-cover"
          />
        ) : (
          <div className="mr-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-200 text-[22px] font-bold text-slate-500">
            {authorName?.charAt(0)?.toUpperCase()}
          </div>
        )}

        <div>
          <div className="text-[15px] font-bold text-slate-900">{authorName}</div>
          <div className="mt-1 text-xs text-slate-500">{designation}</div>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSlider({ stories = [] }) {
  const swiperRef = useRef(null);

  const normalizedStories = useMemo(() => {
    if (stories.length <= 1) return stories;
    if (stories.length >= 4) return stories;

    const result = [...stories];
    let i = 0;
    while (result.length < 4) {
      result.push(stories[i % stories.length]);
      i += 1;
    }
    return result;
  }, [stories]);

  const enableSlider = stories.length > 1;

  if (!stories.length) return null;

  return (
    <div className="testimonials-swiper-wrap relative px-0 md:px-12">
      <Swiper
        modules={[Autoplay, Pagination]}
        loop={enableSlider}
        watchOverflow={false}
        speed={700}
        spaceBetween={24}
        autoplay={
          enableSlider
            ? {
                delay: 3200,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        pagination={
          enableSlider
            ? {
                clickable: true,
                bulletClass: 'swiper-pagination-bullet !mx-1 !h-2.5 !w-2.5 !bg-slate-400 !opacity-100',
                bulletActiveClass: '!bg-indigo-600',
              }
            : false
        }
        onSwiper={(instance) => {
          swiperRef.current = instance;
        }}
        breakpoints={{
          0: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
      >
        {normalizedStories.map((story, index) => (
          <SwiperSlide key={`${story._id || story.id || 'story'}-${index}`} className="h-auto pb-13">
            <TestimonialCard {...story} />
          </SwiperSlide>
        ))}
      </Swiper>

      {enableSlider ? (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => swiperRef.current?.slidePrev()}
            className="absolute left-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-[0_10px_24px_rgba(15,23,42,0.08)] md:flex cursor-pointer"
          >
            <FaChevronLeft size={14} />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => swiperRef.current?.slideNext()}
            className="absolute right-0 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-[0_10px_24px_rgba(15,23,42,0.08)] md:flex cursor-pointer"
          >
            <FaChevronRight size={14} />
          </button>
        </>
      ) : null}
    </div>
  );
}
