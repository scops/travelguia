import type { Comment, Review } from "../types/community";
import { getSampleReviews, addSampleReview, getSampleComments, addSampleComment } from "../mocks/community";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1";

const toJson = async (response: Response) => {
  const payload = await response.json().catch(() => ({}));
  return payload;
};

export async function fetchReviews(experienceId: string): Promise<Review[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/reviews?experience=${experienceId}`);
    if (!response.ok) {
      throw new Error("Failed to load reviews");
    }
    const payload = await toJson(response);
    return payload.data ?? [];
  } catch (error) {
    return getSampleReviews(experienceId);
  }
}

export async function submitReview(input: { experienceId: string; rating: number; reviewText: string | null }): Promise<Review> {
  try {
    const response = await fetch(`${API_BASE_URL}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      throw new Error("Failed to create review");
    }
    const payload = await toJson(response);
    return payload.data;
  } catch (error) {
    return addSampleReview(input);
  }
}

export async function fetchComments(experienceId: string): Promise<Comment[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/comments?experience=${experienceId}`);
    if (!response.ok) {
      throw new Error("Failed to load comments");
    }
    const payload = await toJson(response);
    return payload.data ?? [];
  } catch (error) {
    return getSampleComments(experienceId);
  }
}

export async function submitComment(input: { experienceId: string; commentText: string }): Promise<Comment> {
  try {
    const response = await fetch(`${API_BASE_URL}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      throw new Error("Failed to create comment");
    }
    const payload = await toJson(response);
    return payload.data;
  } catch (error) {
    return addSampleComment(input);
  }
}
