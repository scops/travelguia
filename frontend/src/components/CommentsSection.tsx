import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchComments, submitComment } from "../services/community";
import type { Comment } from "../types/community";
import { isAuthenticated } from "../utils/authStorage";

interface Props {
  experienceId: string;
}

export const CommentsSection: React.FC<Props> = ({ experienceId }) => {
  const { data, isLoading } = useQuery<Comment[]>({
    queryKey: ["comments", experienceId],
    queryFn: () => fetchComments(experienceId),
    enabled: Boolean(experienceId),
  });

  const queryClient = useQueryClient();
  const authed = isAuthenticated();
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: submitComment,
    onSuccess: () => {
      setText("");
      queryClient.invalidateQueries({ queryKey: ["comments", experienceId] });
    },
    onError: () => {
      setError("No pudimos publicar tu comentario");
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!text.trim()) {
      setError("El comentario está vacío");
      return;
    }
    if (text.length > 280) {
      setError("Máximo 280 caracteres");
      return;
    }

    mutation.mutate({ experienceId, commentText: text.trim() });
  };

  return (
    <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
      <header>
        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Comentarios</p>
        <h2 className="text-xl font-semibold text-slate-900">Conversación entre viajeros</h2>
      </header>

      {authed ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            className="w-full rounded-2xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
            placeholder="Comparte un dato o haz una pregunta (máx. 280 caracteres)"
            rows={3}
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={280}
            disabled={mutation.isLoading}
          />
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{text.length}/280</span>
            {error && <span className="text-rose-500">{error}</span>}
          </div>
          <button
            type="submit"
            disabled={mutation.isLoading}
            className="inline-flex items-center rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isLoading ? "Publicando..." : "Publicar"}
          </button>
        </form>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Inicia sesión para comentar</p>
          <p className="mt-1">Resuelve dudas de otros viajeros o comparte tips rápidos.</p>
          <Link to="/login" className="mt-3 inline-flex text-xs font-semibold uppercase tracking-widest text-blue-600">
            Ir al login
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {isLoading ? (
          [1, 2].map((idx) => <div key={idx} className="h-16 animate-pulse rounded-2xl bg-slate-100" />)
        ) : data && data.length > 0 ? (
          data.map((comment) => <CommentCard key={comment.id} comment={comment} />)
        ) : (
          <p className="text-sm text-slate-500">Aún no hay comentarios. Inicia la conversación.</p>
        )}
      </div>
    </section>
  );
};

const CommentCard: React.FC<{ comment: Comment }> = ({ comment }) => {
  const formattedDate = new Date(comment.createdAt).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <article className="flex gap-3 rounded-2xl border border-slate-100 p-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-500">
        {comment.user.displayName ? comment.user.displayName.charAt(0) : "?"}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-900">{comment.user.displayName ?? "Usuario"}</p>
          <p className="text-xs text-slate-400">{formattedDate}</p>
        </div>
        <p className="mt-1 text-sm text-slate-700">{comment.commentText}</p>
      </div>
    </article>
  );
};
