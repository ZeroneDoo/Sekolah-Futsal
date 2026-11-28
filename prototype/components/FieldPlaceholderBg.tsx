interface FieldPlaceholderBgProps {
    variant?: 'navy' | 'women';
    className?: string;
}

export default function FieldPlaceholderBg({
    variant = 'navy',
    className = '',
}: FieldPlaceholderBgProps) {
    const baseGradient =
        variant === 'women'
            ? 'from-[#FCE7F3] via-[#F7EEF7] to-[#E6F2FA]'
            : 'from-[#DCEBF7] via-[#EBF4FB] to-[#E3F3F4]';

    return (
        <div
            aria-hidden="true"
            className={`relative w-full bg-gradient-to-r ${baseGradient} overflow-hidden ${className}`}
        >
            {/* Shape diagonal halus bernuansa biru pastel & teal lembut (bukan garis lapangan kaku) */}
            <div
                className="absolute inset-y-0 right-0 w-2/5 bg-[#104C78]/[0.05]"
                style={{ clipPath: 'polygon(28% 0, 100% 0, 100% 100%, 0% 100%)' }}
            />
            <div
                className="absolute -bottom-6 -left-6 w-28 h-28 rounded-full bg-[#1C8E98]/[0.07]"
            />
        </div>
    );
}