import React, { useCallback, useEffect, useRef, useState } from "react";
import { fetchExperienceAudio } from "../services/experienceDetail";

interface Props {
  experienceId: string;
}

type AudioState = "idle" | "loading" | "playing" | "error";

export const AudioDescriptionButton: React.FC<Props> = ({ experienceId }) => {
  const [status, setStatus] = useState<AudioState>("idle");
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrl = useRef<string | null>(null);

  const cleanupAudio = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (blobUrl.current) {
      URL.revokeObjectURL(blobUrl.current);
      blobUrl.current = null;
    }
  }, []);

  useEffect(() => () => cleanupAudio(), [cleanupAudio]);

  const handleClick = async () => {
    if (status === "loading") {
      return;
    }

    if (status === "playing") {
      cleanupAudio();
      setStatus("idle");
      return;
    }

    setStatus("loading");
    setError(null);

    try {
      const blob = await fetchExperienceAudio(experienceId);
      const objectUrl = URL.createObjectURL(blob);
      blobUrl.current = objectUrl;
      const audio = new Audio(objectUrl);
      audioRef.current = audio;
      audio.onended = () => {
        setStatus("idle");
        cleanupAudio();
      };
      await audio.play();
      setStatus("playing");
    } catch (err) {
      cleanupAudio();
      setStatus("error");
      setError("No pudimos reproducir el audio. Inténtalo más tarde.");
    }
  };

  const labelMap: Record<AudioState, string> = {
    idle: "Escuchar descripción",
    loading: "Generando audio...",
    playing: "Pausar audio",
    error: "Reintentar audio",
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={status === "loading"}
        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span role="img" aria-hidden="true">
          {status === "playing" ? "⏸️" : "▶️"}
        </span>
        <span>{labelMap[status]}</span>
      </button>
      {error && (
        <p className="text-sm text-rose-600" role="status">
          {error}
        </p>
      )}
    </div>
  );
};
