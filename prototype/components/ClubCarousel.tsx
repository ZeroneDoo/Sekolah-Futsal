'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import type { EmblaCarouselType } from 'embla-carousel';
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
	// Simpan URL yang gagal dimuat, bukan menyalin props ke state lewat effect.
	const [failedSrc, setFailedSrc] = useState<string | null>(null);

	const desiredSrc = logoUrl || DEFAULT_CLUB_PLACEHOLDER;
	const imgSrc = failedSrc === desiredSrc ? DEFAULT_CLUB_PLACEHOLDER : desiredSrc;

	return (
		<Image
			src={imgSrc}
			alt={`Logo ${name}`}
			width={80}
			height={80}
			onError={() => {
				if (imgSrc !== DEFAULT_CLUB_PLACEHOLDER) {
					setFailedSrc(desiredSrc);
				}
			}}
			className="w-full h-full object-cover rounded-full group-hover/card:scale-105 transition-transform duration-200 pointer-events-none"
		/>
	);
}

/**
 * Status scroll Embla (bisa geser kiri / kanan) dibaca sebagai external store,
 * jadi tidak perlu useEffect + setState manual.
 */
function useEmblaScrollState(emblaApi: EmblaCarouselType | undefined) {
	const subscribe = useCallback(
		(onStoreChange: () => void) => {
			if (!emblaApi) return () => {};
			emblaApi.on('select', onStoreChange);
			emblaApi.on('reInit', onStoreChange);
			emblaApi.on('scroll', onStoreChange);
			return () => {
				emblaApi.off('select', onStoreChange);
				emblaApi.off('reInit', onStoreChange);
				emblaApi.off('scroll', onStoreChange);
			};
		},
		[emblaApi]
	);

	const canScrollPrev = useSyncExternalStore(
		subscribe,
		() => emblaApi?.canScrollPrev() ?? false,
		() => false
	);

	const canScrollNext = useSyncExternalStore(
		subscribe,
		() => emblaApi?.canScrollNext() ?? false,
		() => false
	);

	return { canScrollPrev, canScrollNext };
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

	const { canScrollPrev, canScrollNext } = useEmblaScrollState(emblaApi);

	// Reset posisi carousel saat tab filter berubah (sinkronisasi ke library eksternal)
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
					{clubs.map((club) => {
						const isPlaceholderClub = club.name.toUpperCase() === 'YOUR CLUB';
						const cardClassName =
							'sf-card w-full h-full p-3.5 flex flex-col justify-between group/card hover:border-[#1C8E98] transition select-none cursor-pointer';

						const cardContent = (
							<>
								{/* Kotak Latar Seragam (1 Warna Tema Navy-Teal Lembut) */}
								<div className="w-full relative h-28 rounded-xl flex items-center justify-center p-2.5 overflow-hidden border bg-gradient-to-br from-[#EAF3F8] to-[#F2F8F9] border-[#104C78]/10">
									<div
										aria-hidden="true"
										className="absolute bottom-0 right-0 w-10 h-7 bg-[#1C8E98]/[0.12]"
										style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
									/>

									{/* Bingkai Logo Circle */}
									<div className="relative z-10 w-20 h-20 rounded-full bg-white p-1.5 shadow-xs border border-[#104C78]/15 overflow-hidden">
										<ClubLogoBadge logoUrl={club.logoUrl} name={club.name} />
									</div>
								</div>

								{/* Label Nama Klub Selaras Tema Navy-Teal */}
								<div className="w-full mt-2.5 rounded-lg overflow-hidden border border-[#104C78]/15 bg-[#104C78] group-hover/card:bg-[#0B3859] transition">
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
							</>
						);

						return (
							<div
								key={club.id}
								className="pl-4 shrink-0 basis-[205px] sm:basis-[225px]"
							>
								{isPlaceholderClub ? (
									<button
										type="button"
										onClick={() => openDevModal('Slot Klub Mitra')}
										draggable={false}
										className={cardClassName}
									>
										{cardContent}
									</button>
								) : (
									<Link
										href={`/clubs/${club.id}`}
										draggable={false}
										className={cardClassName}
									>
										{cardContent}
									</Link>
								)}
							</div>
						);
					})}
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