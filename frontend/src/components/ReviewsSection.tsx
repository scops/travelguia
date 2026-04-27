import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchReviews, submitReview } from "../services/community";
import type { Review } from "../types/community";
import { StarRatingInput } from "./StarRatingInput";
import { isAuthenticated } from "../utils/authStorage";

interface Props {
  experienceId: string;
}

export const ReviewsSection: React.FC<Props> = ({ experienceId }) => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery<Review[]>({
    queryKey: ["reviews", experienceId],
    queryFn: () => fetchReviews(experienceId),
    enabled: Boolean(experienceId),
  });

  const [rating, setRating] = React.useState(0);
  const [reviewText, setReviewText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const authed = isAuthenticated();

  const mutation = useMutation({
    mutationFn: submitReview,
    onSuccess: () => {
      setSuccess("¡Gracias por compartir tu reseña!");
      setRating(0);
      setReviewText("");
      queryClient.invalidateQueries({ queryKey: ["reviews", experienceId] });
    },
    onError: () => {
      setError("No pudimos enviar tu reseña. Intenta nuevamente.");
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (rating === 0) {
      setError("Selecciona una valoración");
      return;
    }

    if (reviewText.length > 500) {
      setError("El texto supera el límite de 500 caracteres");
      return;
    }

    mutation.mutate({
      experienceId,
      rating,
      reviewText: reviewText.trim() ? reviewText.trim() : null,
    });
  };

  return (
    <section id="reviews" className="space-y-6 rounded-3xl bg-white p-6 shadow-sm">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Opiniones</p>
          <h2 className="text-xl font-semibold text-slate-900">Lo que dice la comunidad</h2>
        </div>
        <span className="text-sm text-slate-500">{(data?.length ?? 0)} reseñas</span>
      </header>

      {authed ? (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-100 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">Tu valoración</p>
            <StarRatingInput value={rating} onChange={setRating} disabled={mutation.isLoading} />
          </div>
          <div>
            <textarea
              className="w-full rounded-2xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
              rows={4}
              placeholder="Comparte detalles de tu experiencia (opcional)"
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              maxLength={500}
              disabled={mutation.isLoading}
            />
            <div className="mt-1 text-right text-xs text-slate-400">{reviewText.length}/500</div>
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          {success && <p className="text-sm text-emerald-600">{success}</p>}
          <button
            type="submit"
            disabled={mutation.isLoading}
            className="w-full rounded-2xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isLoading ? "Enviando..." : "Publicar reseña"}
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Inicia sesión para dejar tu reseña</p>
          <p className="mt-1">Tu punto de vista ayuda a otras personas amantes de la naturaleza.</p>
          <Link
            to="/login"
            className="mt-3 inline-flex rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white"
          >
            Ir al login
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((index) => (
              <div key={index} className="h-20 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : data && data.length > 0 ? (
          data.map((review) => <ReviewCard key={review.id} review={review} />)
        ) : (
          <p className="text-sm text-slate-500">Todavía no hay reseñas, sé la primera persona en opinar.</p>
        )}
      </div>
    </section>
  );
};

const ReviewCard: React.FC<{ review: Review }> = ({ review }) => {
  const formattedDate = new Date(review.createdAt).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  return (
    <article className="rounded-2xl border border-slate-100 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">{review.user.displayName ?? "Usuario"}</p>
          <p className="text-xs uppercase tracking-wide text-slate-400">{formattedDate}</p>
        </div>
        <div className="text-amber-500">
          {Array.from({ length: 5 }).map((_, index) => (
            <span key={index}>{index < review.rating ? "★" : "☆"}</span>
          ))}
        </div>
      </div>
      {review.reviewText && <p className="mt-3 text-sm text-slate-700">{review.reviewText}</p>}
      {review.editedAt && <p className="mt-2 text-xs text-slate-400">(editado)</p>}
    </article>
  );
};
