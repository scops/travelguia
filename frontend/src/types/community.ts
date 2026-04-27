export interface ReviewUser {
  id: string;
  displayName: string | null;
  profilePhotoUrl: string | null;
}

export interface Review {
  id: string;
  experienceId: string;
  rating: number;
  reviewText: string | null;
  createdAt: string;
  editedAt: string | null;
  user: ReviewUser;
}

export interface CommentUser {
  id: string;
  displayName: string | null;
  profilePhotoUrl: string | null;
}

export interface Comment {
  id: string;
  experienceId: string;
  commentText: string;
  createdAt: string;
  user: CommentUser;
}
