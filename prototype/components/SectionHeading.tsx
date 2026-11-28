import { LucideIcon } from 'lucide-react';

interface SectionHeadingProps {
    title: string;
    subtitle?: string;
    icon: LucideIcon;
    eyebrow?: string;
}

export default function SectionHeading({
    title,
    subtitle,
    icon: Icon,
    eyebrow,
}: SectionHeadingProps) {
    return (
        <div className="flex items-start gap-3.5">
            {/* Kotak Ikon Beraksen */}
            <div
                aria-hidden="true"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F2F8F9] border border-[#104C78]/15 flex items-center justify-center shrink-0 mt-0.5 relative overflow-hidden"
            >
                <div
                    className="absolute bottom-0 right-0 w-4 h-4 bg-[#1C8E98]/20"
                    style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                />
                <Icon className="w-5 h-5 text-[#104C78] relative z-10" />
            </div>

            {/* Teks Judul & Aksen Underline Setengah Teks */}
            <div className="space-y-1">
                {eyebrow && (
                    <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1C8E98]">
                        {eyebrow}
                    </span>
                )}

                <div className="inline-block">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#104C78] tracking-tight leading-tight">
                        {title}
                    </h2>
                    {/* Aksen Underline Setengah Teks (Garis Teal + Titik Navy) */}
                    <div aria-hidden="true" className="flex items-center gap-1.5 mt-1.5">
                        <span className="h-1 w-14 rounded-full bg-[#1C8E98]" />
                        <span className="h-1 w-3 rounded-full bg-[#104C78]" />
                        <span className="h-1 w-1 rounded-full bg-[#104C78]/40" />
                    </div>
                </div>

                {subtitle && (
                    <p className="text-xs text-slate-600 pt-0.5 leading-relaxed">
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}