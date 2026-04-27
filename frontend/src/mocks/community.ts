import type { Review, Comment } from "../types/community";

const generateId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
};

const sampleUsers = [
  { id: "user-ana", displayName: "Ana L.", profilePhotoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=60" },
  { id: "user-carlos", displayName: "Carlos M.", profilePhotoUrl: null },
  { id: "user-lucia", displayName: "Lucía P.", profilePhotoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=60" },
];

const now = Date.now();

const sampleReviews: Review[] = [
  {
    id: generateId(),
    experienceId: "exp-selva",
    rating: 5,
    reviewText: "Experiencia inolvidable, la guía botánica fue súper detallista.",
    createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
    editedAt: null,
    user: sampleUsers[2],
  },
  {
    id: generateId(),
    experienceId: "exp-camino",
    rating: 4,
    reviewText: "Ruta exigente pero bien señalizada.",
    createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
    editedAt: null,
    user: sampleUsers[0],
  },
];

const sampleComments: Comment[] = [
  {
    id: generateId(),
    experienceId: "exp-selva",
    commentText: "La humedad es alta pero vale la pena.",
    createdAt: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
    user: sampleUsers[1],
  },
  {
    id: generateId(),
    experienceId: "exp-selva",
    commentText: "¿Alguien sabe si hay lockers en la entrada?",
    createdAt: new Date(now - 1000 * 60 * 60 * 1).toISOString(),
    user: sampleUsers[0],
  },
];

export const getSampleReviews = (experienceId: string): Review[] =>
  sampleReviews
    .filter((review) => review.experienceId === experienceId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const addSampleReview = (input: { experienceId: string; rating: number; reviewText: string | null }): Review => {
  const review: Review = {
    id: generateId(),
    experienceId: input.experienceId,
    rating: input.rating,
    reviewText: input.reviewText,
    createdAt: new Date().toISOString(),
    editedAt: null,
    user: { id: "demo-user", displayName: "Tú", profilePhotoUrl: null },
  };
  sampleReviews.unshift(review);
  return review;
};

export const getSampleComments = (experienceId: string): Comment[] =>
  sampleComments
    .filter((comment) => comment.experienceId === experienceId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

export const addSampleComment = (input: { experienceId: string; commentText: string }): Comment => {
  const comment: Comment = {
    id: generateId(),
    experienceId: input.experienceId,
    commentText: input.commentText,
    createdAt: new Date().toISOString(),
    user: { id: "demo-user", displayName: "Tú", profilePhotoUrl: null },
  };
  sampleComments.unshift(comment);
  return comment;
};
