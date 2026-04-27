import React from "react";

interface PhotoCarouselProps {
  photos: string[];
  experienceName: string;
}

export const PhotoCarousel: React.FC<PhotoCarouselProps> = ({ photos, experienceName }) => {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const total = photos.length;

  const next = () => setActiveIndex((prev) => (prev + 1) % total);
  const prev = () => setActiveIndex((prev) => (prev - 1 + total) % total);

  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-slate-900/10">
      <div className="relative h-72 md:h-[28rem]">
        {photos.map((photo, index) => (
          <img
            key={photo}
            src={photo}
            alt={`${experienceName} photo ${index + 1}`}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              index === activeIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-slate-900 shadow"
          >
            ←
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 text-slate-900 shadow"
          >
            →
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {photos.map((_, index) => (
              <span
                key={index}
                className={`h-1.5 rounded-full transition-all ${
                  index === activeIndex ? "w-8 bg-white" : "w-3 bg-white/70"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
