'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Link from 'next/link';
import Image from 'next/image';
import { PlayerDirectoryItem } from '../data/mockData';
import { ChevronLeft, ChevronRight, User, Shield, User2Icon } from 'lucide-react';
import { useDevelopmentModal } from './DevelopmentModalProvider';

const DEFAULT_PLAYER_PLACEHOLDER = '/assets/img/player_placeholder.png';
const DEFAULT_CLUB_PLACEHOLDER = '/assets/img/club_placeholder.png';

function PlayerPhoto({ photoUrl, name }: { photoUrl?: string; name: string }) {
	const [hasPhotoError, setHasPhotoError] = useState(false);
	const [hasPlaceholderError, setHasPlaceholderError] = useState(false);

	useEffect(() => {
		setHasPhotoError(false);
		setHasPlaceholderError(false);
	}, [photoUrl]);

	const showRealPhoto = Boolean(photoUrl) && !hasPhotoError;

	// 1. Jika gambar pemain ada -> tampilkan foto penuh sesuai tinggi sebelumnya
	if (showRealPhoto && photoUrl) {
		return (
			<Image
				src={photoUrl}
				alt={`Foto ${name}`}
				width={240}
				height={160}
				onError={() => setHasPhotoError(true)}
				className="w-full h-full object-cover object-top group-hover/card:scale-105 transition-transform duration-200 pointer-events-none"
			/>
		);
	}

	// 2. Jika tidak ada gambar -> tampilkan background mirip card club + placeholder circle
	return (
		<div
			aria-label={`Placeholder foto ${name}`}
			className="relative w-full h-full p-2.5 flex items-center justify-center bg-white"
		>
			<div className="relative w-full h-full rounded-xl flex items-center justify-center overflow-hidden border bg-gradient-to-br from-[#EAF3F8] to-[#F2F8F9] border-[#104C78]/10">
				{/* Aksen Segitiga Diagonal Teal di Pojok Kanan Bawah */}
				<div
					aria-hidden="true"
					className="absolute bottom-0 right-0 w-10 h-7 bg-[#1C8E98]/[0.12]"
					style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
				/>

				{/* Bingkai Circle Placeholder */}
				<div className="relative z-10 w-20 h-20 rounded-full bg-white p-1.5 shadow-xs border border-[#104C78]/15 overflow-hidden flex items-center justify-center">
					{!hasPlaceholderError ? (
						<Image
							src={DEFAULT_PLAYER_PLACEHOLDER}
							alt={`Placeholder foto ${name}`}
							width={80}
							height={80}
							onError={() => setHasPlaceholderError(true)}
							className="w-full h-full object-cover object-top rounded-full pointer-events-none"
						/>
					) : (
						<User2Icon className="w-8 h-8 text-[#104C78]/70" aria-hidden="true" />
					)}
				</div>
			</div>
		</div>
	);
}

function MiniClubLogo({ logoUrl, clubName }: { logoUrl?: string; clubName: string }) {
	const [imgSrc, setImgSrc] = useState(logoUrl || DEFAULT_CLUB_PLACEHOLDER);
	const [hasError, setHasError] = useState(false);

	useEffect(() => {
		setImgSrc(logoUrl || DEFAULT_CLUB_PLACEHOLDER);
		setHasError(false);
	}, [logoUrl]);

	if (hasError) {
		return (
			<div className="w-full h-full rounded-full flex items-center justify-center bg-[#F2F8F9] text-[#104C78]">
				<Shield className="w-3 h-3" aria-hidden="true" />
			</div>
		);
	}

	return (
		<Image
			src={imgSrc}
			alt={`Logo ${clubName}`}
			width={20}
			height={20}
			onError={() => {
				if (imgSrc !== DEFAULT_CLUB_PLACEHOLDER) {
					setImgSrc(DEFAULT_CLUB_PLACEHOLDER);
				} else {
					setHasError(true);
				}
			}}
			className="w-full h-full object-cover rounded-full pointer-events-none"
		/>
	);
}

interface PlayerCarouselProps {
	players: PlayerDirectoryItem[];
}

export default function PlayerCarousel({ players }: PlayerCarouselProps) {
	const { openDevModal } = useDevelopmentModal()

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

	useEffect(() => {
		if (!emblaApi) return;
		emblaApi.reInit();
		emblaApi.scrollTo(0, true);
	}, [players, emblaApi]);

	const scrollPrev = useCallback(() => {
		if (emblaApi) emblaApi.scrollPrev();
	}, [emblaApi]);

	const scrollNext = useCallback(() => {
		if (emblaApi) emblaApi.scrollNext();
	}, [emblaApi]);

	return (
		<div className="relative">
			{/* Tombol Kiri: Menghilang otomatis di ujung start */}
			{canScrollPrev && (
				<button
					type="button"
					onClick={scrollPrev}
					aria-label="Geser daftar pemain ke kiri"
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
					{players.map((player) => (
						<div
							key={player.id}
							className="pl-4 shrink-0 basis-[205px] sm:basis-[225px]"
						>
							<button
								type="button"
								onClick={() => openDevModal()}
								draggable={false}
								className="sf-card w-full h-full overflow-hidden flex flex-col justify-between group/card hover:border-[#1C8E98] transition select-none"
							>
								{/* Tinggi Area Foto Tetap (h-36 sm:h-40) */}
								<div className="relative h-36 sm:h-40 w-full border-b border-[#104C78]/10 overflow-hidden bg-white">
									<PlayerPhoto photoUrl={player.photoUrl} name={player.name} />
								</div>

								{/* Area Informasi Pemain */}
								<div className="p-3 text-center flex flex-col items-center justify-between flex-1">
									{/* Nama Pemain */}
									<h3 className="text-sm font-extrabold text-[#104C78] tracking-tight leading-snug line-clamp-1 w-full">
										{player.name}
									</h3>

									{/* Logo Mini Klub & Nama Klub */}
									<div className="mt-1 inline-flex items-center justify-center gap-1.5 max-w-full">
										<div className="w-5 h-5 rounded-full bg-[#F2F8F9] border border-[#104C78]/15 p-0.5 overflow-hidden shrink-0">
											<MiniClubLogo
												logoUrl={player.clubLogoUrl}
												clubName={player.clubName}
											/>
										</div>
										<span className="text-[11px] font-semibold text-slate-600 truncate">
											{player.clubName}
										</span>
									</div>

									{/* Badge Posisi & Umur */}
									<div className="mt-2.5 pt-2 border-t border-slate-100 w-full flex items-center justify-center gap-1.5">
										<span className="px-2.5 py-0.5 rounded-md bg-[#F2F8F9] border border-[#104C78]/15 text-[10px] font-extrabold uppercase tracking-wider text-[#104C78]">
											{player.position}
										</span>
										<span className="px-2.5 py-0.5 rounded-md bg-[#EAF3F8] border border-[#1C8E98]/20 text-[10px] font-extrabold uppercase tracking-wider text-[#1C8E98]">
											{player.ageLabel}
										</span>
									</div>
								</div>
							</button>
						</div>
					))}
				</div>
			</div>

			{/* Tombol Kanan: Menghilang otomatis di ujung end */}
			{canScrollNext && (
				<button
					type="button"
					onClick={scrollNext}
					aria-label="Geser daftar pemain ke kanan"
					className="w-10 h-10 rounded-full bg-[#104C78] hover:bg-[#1C8E98] text-white shadow-md flex items-center justify-center absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-20 transition"
				>
					<ChevronRight className="w-5 h-5 text-white" aria-hidden="true" />
				</button>
			)}
		</div>
	);
}