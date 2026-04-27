import { v4 as uuidv4 } from "uuid";

export interface SampleComment {
  id: string;
  experienceId: string;
  commentText: string;
  createdAt: string;
  user: {
    id: string;
    displayName: string;
    profilePhotoUrl?: string | null;
  };
}

const sampleComments: SampleComment[] = [
  {
    id: uuidv4(),
    experienceId: "exp-selva",
    commentText: "La humedad es alta pero los guías son geniales.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    user: {
      id: "user-ana",
      displayName: "Ana L.",
      profilePhotoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=60",
    },
  },
  {
    id: uuidv4(),
    experienceId: "exp-camino",
    commentText: "Ruta perfecta para desconectar el fin de semana.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    user: {
      id: "user-carlos",
      displayName: "Carlos M.",
      profilePhotoUrl: null,
    },
  },
];

export const getSampleCommentsForExperience = (experienceId: string): SampleComment[] =>
  sampleComments
    .filter((comment) => comment.experienceId === experienceId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const addSampleComment = (data: {
  experienceId: string;
  commentText: string;
  user: { id: string; displayName?: string | null; profilePhotoUrl?: string | null };
}): SampleComment => {
  const newComment: SampleComment = {
    id: uuidv4(),
    experienceId: data.experienceId,
    commentText: data.commentText,
    createdAt: new Date().toISOString(),
    user: {
      id: data.user.id,
      displayName: data.user.displayName ?? "Usuario", 
      profilePhotoUrl: data.user.profilePhotoUrl ?? null,
    },
  };
  sampleComments.unshift(newComment);
  return newComment;
};
