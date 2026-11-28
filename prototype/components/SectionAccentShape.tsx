interface SectionAccentShapeProps {
    position: 'top-right' | 'bottom-left' | 'bottom-right';
    withDots?: boolean;
}

export default function SectionAccentShape({
    position,
    withDots = false,
}: SectionAccentShapeProps) {
    const positionClasses = {
        'top-right': 'top-0 right-0',
        'bottom-left': 'bottom-0 left-0',
        'bottom-right': 'bottom-0 right-0',
    }[position];

    const outerPolygon = {
        'top-right': 'polygon(100% 0, 100% 75%, 0 0)',
        'bottom-left': 'polygon(0 25%, 100% 100%, 0 100%)',
        'bottom-right': 'polygon(100% 25%, 100% 100%, 0 100%)',
    }[position];

    const innerPolygon = {
        'top-right': 'polygon(100% 0, 100% 100%, 0 0)',
        'bottom-left': 'polygon(0 0, 100% 100%, 0 100%)',
        'bottom-right': 'polygon(100% 0, 100% 100%, 0 100%)',
    }[position];

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute ${positionClasses} overflow-hidden select-none z-0`}
        >
            {withDots && (
                <div
                    className="w-56 h-32 opacity-[0.22]"
                    style={{
                        backgroundImage: 'radial-gradient(#104C78 1px, transparent 1px)',
                        backgroundSize: '20px 20px',
                        maskImage:
                            position === 'top-right'
                                ? 'radial-gradient(circle at top right, black 20%, transparent 75%)'
                                : position === 'bottom-right'
                                    ? 'radial-gradient(circle at bottom right, black 20%, transparent 75%)'
                                    : 'radial-gradient(circle at bottom left, black 20%, transparent 75%)',
                        WebkitMaskImage:
                            position === 'top-right'
                                ? 'radial-gradient(circle at top right, black 20%, transparent 75%)'
                                : position === 'bottom-right'
                                    ? 'radial-gradient(circle at bottom right, black 20%, transparent 75%)'
                                    : 'radial-gradient(circle at bottom left, black 20%, transparent 75%)',
                    }}
                />
            )}

            {/* Lapisan 1: Navy lembut (sama seperti Hero) */}
            <div
                className={`absolute ${positionClasses} w-44 h-24 bg-[#104C78]/[0.06]`}
                style={{ clipPath: outerPolygon }}
            />
            {/* Lapisan 2: Teal lembut (sama seperti Hero) */}
            <div
                className={`absolute ${positionClasses} w-28 h-16 bg-[#1C8E98]/[0.11]`}
                style={{ clipPath: innerPolygon }}
            />
        </div>
    );
}