import { UserMe } from './user';

export interface Review {
  id: number;
  rating: number;
  createdAt: string;
  user: UserMe;
}

export interface ReviewsResponse {
  items: Review[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ReviewInput {
  productId: number;
  rating: number;
}
