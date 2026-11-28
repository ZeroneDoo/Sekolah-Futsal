import { Calendar } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function EventLogoBadge({
  logoUrl,
  title,
  size = 'md',
}: {
  logoUrl?: string;
  title: string;
  size?: 'md' | 'lg';
}) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(logoUrl) && !hasError;

  const boxSize = size === 'lg' ? 'w-16 h-16 rounded-2xl' : 'w-12 h-12 rounded-xl';
  const iconSize = size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  if (showImage && logoUrl) {
    return (
      <div
        className={`${boxSize} bg-white border border-[#104C78]/15 p-1.5 overflow-hidden shrink-0 flex items-center justify-center`}
      >
        <Image
          src={logoUrl}
          alt={`Logo ${title}`}
          width={size === 'lg' ? 64 : 48}
          height={size === 'lg' ? 64 : 48}
          onError={() => setHasError(true)}
          className="w-full h-full object-contain rounded-lg"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`Placeholder logo ${title}`}
      className={`${boxSize} bg-gradient-to-br from-[#EAF3F8] to-[#F2F8F9] border border-[#104C78]/15 text-[#104C78] shrink-0 flex items-center justify-center relative overflow-hidden`}
    >
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 w-6 h-4 bg-[#1C8E98]/[0.15]"
        style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
      />
      <Calendar className={`${iconSize} relative z-10 text-[#104C78]`} aria-hidden="true" />
    </div>
  );
}