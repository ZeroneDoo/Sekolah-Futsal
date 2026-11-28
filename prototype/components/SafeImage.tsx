'use client';

import Image from 'next/image';
import { useState } from 'react';

interface SafeImageProps {
    src: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
    fetchPriority?: 'high' | 'low' | 'auto';
}

export default function SafeImage({
    src,
    alt,
    width,
    height,
    className = '',
    fetchPriority = 'auto',
}: SafeImageProps) {
    const [hasError, setHasError] = useState(false);

    if (hasError || !src) {
        return (
            <div
                role="img"
                aria-label={alt}
                className={`bg-gradient-to-br from-[#104C78] to-[#1C8E98] flex flex-col items-center justify-center text-white p-4 text-center ${className}`}
            >
                <svg
                    className="w-8 h-8 text-white/80 mb-1.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <line x1="12" y1="4" x2="12" y2="20" />
                    <circle cx="12" cy="12" r="3" />
                </svg>
                <span className="text-[11px] font-bold tracking-wide text-white/95 line-clamp-1">
                    {alt}
                </span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            fetchPriority={fetchPriority}
            onError={() => setHasError(true)}
            className={className}
        />
    );
}