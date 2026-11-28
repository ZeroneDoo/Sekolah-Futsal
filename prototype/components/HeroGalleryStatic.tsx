'use client';

import { useState } from 'react';
import Image from 'next/image';
import { HeroGalleryItem } from '../data/mockData';
import { Camera } from 'lucide-react';

function MarqueeCard({
    item,
    isPriority = false,
}: {
    item: HeroGalleryItem;
    isPriority?: boolean;
}) {
    const [hasError, setHasError] = useState(false);

    return (
        <div className="mb-3 bg-white rounded-xl overflow-hidden border border-[#104C78]/15 shadow-xs">
            {item.captionPosition === 'top' && (
                <div className="px-2.5 py-1.5 flex items-center gap-1.5 bg-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#104C78] shrink-0" />
                    <p className="text-[10px] font-bold text-[#1E293B] truncate">
                        {item.club}{' '}
                        <span className="font-normal text-slate-600">| {item.activity}</span>
                    </p>
                </div>
            )}

            <div className="h-32 overflow-hidden bg-linear-to-br from-[#EAF3F8] to-[#F2F8F9]">
                {!hasError ? (
                    <Image
                        src={item.imageUrl}
                        alt={`${item.club} - ${item.activity}`}
                        width={360}
                        height={180}
                        priority={isPriority}
                        loading="eager"
                        onError={() => setHasError(true)}
                        className="w-full h-full object-cover pointer-events-none"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-[#104C78]/60 p-2 text-center">
                        <Camera className="w-5 h-5 text-[#1C8E98]" aria-hidden="true" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                            {item.club}
                        </span>
                    </div>
                )}
            </div>

            {item.captionPosition === 'bottom' && (
                <div className="px-2.5 py-1.5 flex items-center gap-1.5 bg-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1C8E98] shrink-0" />
                    <p className="text-[10px] font-bold text-[#1E293B] truncate">
                        {item.club}{' '}
                        <span className="font-normal text-slate-600">| {item.activity}</span>
                    </p>
                </div>
            )}
        </div>
    );
}

interface HeroGalleryStaticProps {
    items: HeroGalleryItem[];
}

export default function HeroGalleryStatic({ items }: HeroGalleryStaticProps) {
    const col1 = items.filter((_, idx) => idx % 3 === 0);
    const col2 = items.filter((_, idx) => idx % 3 === 1);
    const col3 = items.filter((_, idx) => idx % 3 === 2);

    const columns = [
        { data: col1.length ? col1 : items, duration: '10s' },
        { data: col2.length ? col2 : items, duration: '26s' },
        { data: col3.length ? col3 : items, duration: '16s' }
    ];

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 h-full -rotate-1 scale-[1.03]">
            {columns.map((column, colIdx) => (
                <div
                    key={colIdx}
                    className={`overflow-hidden h-full ${colIdx === 2 ? 'hidden sm:block' : ''}`}
                >
                    <div className={"animate-vertical-down"}
                        style={{ animationDuration: column.duration }}>
                        {[...column.data, ...column.data].map((item, idx) => (
                            <MarqueeCard
                                key={`${item.id}-${idx}`}
                                item={item}
                                isPriority={idx < 2}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}