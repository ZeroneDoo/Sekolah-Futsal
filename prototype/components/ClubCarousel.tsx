'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Link from 'next/link';
import Image from 'next/image';
import { ClubItem } from '../data/mockData';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDevelopmentModal } from './DevelopmentModalProvider';

const DEFAULT_CLUB_PLACEHOLDER = '/assets/img/club_placeholder.png';

interface ClubLogoBadgeProps {
    logoUrl?: string;
    name: string;
}

function ClubLogoBadge({ logoUrl, name }: ClubLogoBadgeProps) {
    const [imgSrc, setImgSrc] = useState(logoUrl || DEFAULT_CLUB_PLACEHOLDER);

    useEffect(() => {
        setImgSrc(logoUrl || DEFAULT_CLUB_PLACEHOLDER);
    }, [logoUrl]);

    return (
        <Image
            src={imgSrc}
            alt={`Logo ${name}`}
            width={80}
            height={80}
            onError={() => {
                if (imgSrc !== DEFAULT_CLUB_PLACEHOLDER) {
                    setImgSrc(DEFAULT_CLUB_PLACEHOLDER);
                }
            }}
            className="w-full h-full object-cover rounded-full group-hover/card:scale-105 transition-transform duration-200 pointer-events-none"
        />
    );
}

interface ClubCarouselProps {
    clubs: ClubItem[];
}

export default function ClubCarousel({ clubs }: ClubCarouselProps) {
    const { openDevModal } = useDevelopmentModal();

    const [emblaRef, emblaApi] = useEmblaCarousel({
        align: 'start',
        dragFree: true,
        containScroll: 'trimSnaps',
    });

    const [canScrollPrev, setCanScrollPrev] = useState(false);
    const [canScrollNext, setCanScrollNext] = useState(false);

    const onSelect = useCallback(() => {
        if (!emblaApi) return;
        setCanScrollPrev(emblaApi.canScrollPrev());
        setCanScrollNext(emblaApi.canScrollNext());
    }, [emblaApi]);

    useEffect(() => {
        if (!emblaApi) return;
        onSelect();
        emblaApi.on('select', onSelect);
        emblaApi.on('reInit', onSelect);
        emblaApi.on('scroll', onSelect);
        return () => {
            emblaApi.off('select', onSelect);
            emblaApi.off('reInit', onSelect);
            emblaApi.off('scroll', onSelect);
        };
    }, [emblaApi, onSelect]);

    // Reset posisi carousel saat tab filter berubah
    useEffect(() => {
        if (!emblaApi) return;
        emblaApi.reInit();
        emblaApi.scrollTo(0, true);
    }, [clubs, emblaApi]);

    const scrollPrev = useCallback(() => {
        if (emblaApi) emblaApi.scrollPrev();
    }, [emblaApi]);

    const scrollNext = useCallback(() => {
        if (emblaApi) emblaApi.scrollNext();
    }, [emblaApi]);

    return (
        <div className="relative">
            {/* Tombol Kiri: Menghilang otomatis saat berada di ujung awal */}
            {canScrollPrev && (
                <button
                    type="button"
                    onClick={scrollPrev}
                    aria-label="Geser daftar klub ke kiri"
                    className="w-10 h-10 rounded-full bg-[#104C78] hover:bg-[#1C8E98] text-white shadow-md flex items-center justify-center absolute -left-2 sm:-left-3 top-1/2 -translate-y-1/2 z-20 transition"
                >
                    <ChevronLeft className="w-5 h-5 text-white" aria-hidden="true" />
                </button>
            )}

            {/* Viewport Embla */}
            <div
                ref={emblaRef}
                className="overflow-hidden cursor-grab active:cursor-grabbing py-1"
            >
                <div className="flex -ml-4">
                    {clubs.map((club) => (
                        <div
                            key={club.id}
                            className="pl-4 shrink-0 basis-[205px] sm:basis-[225px]"
                        >
                            <button
                                type="button"
                                onClick={() => openDevModal()}
                                draggable={false}
                                className="sf-card w-full h-full p-3.5 flex flex-col justify-between group/card hover:border-[#1C8E98] transition select-none"
                            >
                                {/* Kotak Latar Seragam (1 Warna Tema Navy-Teal Lembut) */}
                                <div className="relative h-28 rounded-xl flex items-center justify-center p-2.5 overflow-hidden border bg-gradient-to-br from-[#EAF3F8] to-[#F2F8F9] border-[#104C78]/10">
                                    <div
                                        aria-hidden="true"
                                        className="absolute bottom-0 right-0 w-10 h-7 bg-[#1C8E98]/[0.12]"
                                        style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
                                    />

                                    {/* Bingkai Logo Circle */}
                                    <div className="relative z-10 w-20 h-20 rounded-full bg-white p-1.5 shadow-xs border border-[#104C78]/15 overflow-hidden">
                                        <ClubLogoBadge
                                            logoUrl={club.logoUrl}
                                            name={club.name}
                                        />
                                    </div>
                                </div>

                                {/* Label Nama Klub Selaras Tema Navy-Teal */}
                                <div className="mt-2.5 rounded-lg overflow-hidden border border-[#104C78]/15 bg-[#104C78] group-hover/card:bg-[#0B3859] transition">
                                    <div
                                        aria-hidden="true"
                                        className="h-1 w-full bg-gradient-to-r from-[#1C8E98] via-[#7CE0E6] to-[#1C8E98]"
                                    />
                                    <div className="px-2.5 py-2 text-white text-center min-h-[42px] flex items-center justify-center">
                                        <h3 className="text-xs font-extrabold tracking-wide uppercase leading-tight line-clamp-2">
                                            {club.name}
                                        </h3>
                                    </div>
                                </div>
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tombol Kanan: Menghilang otomatis saat berada di ujung akhir */}
            {canScrollNext && (
                <button
                    type="button"
                    onClick={scrollNext}
                    aria-label="Geser daftar klub ke kanan"
                    className="w-10 h-10 rounded-full bg-[#104C78] hover:bg-[#1C8E98] text-white shadow-md flex items-center justify-center absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-20 transition"
                >
                    <ChevronRight className="w-5 h-5 text-white" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}