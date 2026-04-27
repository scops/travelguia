import React from "react";

interface Props {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const stars = [1, 2, 3, 4, 5];

export const StarRatingInput: React.FC<Props> = ({ value, onChange, disabled }) => {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Selecciona una valoración">
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          disabled={disabled}
          className={`text-2xl transition ${value >= star ? "text-amber-500" : "text-slate-300"}`}
          aria-checked={value === star}
          role="radio"
        >
          ★
        </button>
      ))}
    </div>
  );
};
