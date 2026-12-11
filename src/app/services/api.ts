import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Category, Product, ProductsResponse, ApiResponse } from '../models/product';
import { LoginUser, RegisterUser, AuthResponse, UserMe, UpdateUser, ChangePassword } from '../models/user';
import { ReviewsResponse, ReviewInput } from '../models/review';
import { CartResponse } from '../models/cart';

@Injectable({ providedIn: 'root' })
export class Api {
  constructor(private http: HttpClient) {}
  private baseUrl = 'https://shopapi.stepacademy.ge/api';

  getCategories(): Observable<Category[]> {
    return this.http.get<ApiResponse<Category[]>>(`${this.baseUrl}/categories`).pipe(map(r => r.data));
  }

  getProducts(page = 1, pageSize = 8): Observable<ProductsResponse> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<ApiResponse<ProductsResponse>>(`${this.baseUrl}/products`, { params }).pipe(map(r => r.data));
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<ApiResponse<Product>>(`${this.baseUrl}/products/${id}`).pipe(map(r => r.data));
  }

  searchProducts(query: string): Observable<Product[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<ApiResponse<Product[]>>(`${this.baseUrl}/products/search`, { params }).pipe(map(r => r.data));
  }

  filterProducts(categoryId: number): Observable<ProductsResponse> {
    const params = new HttpParams().set('categoryId', categoryId);
    return this.http.get<ApiResponse<ProductsResponse>>(`${this.baseUrl}/products/filter`, { params }).pipe(map(r => r.data));
  }

  login(user: LoginUser): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/auth/login`, user).pipe(map(r => r.data));
  }

  register(user: RegisterUser): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/register`, user);
  }

  verifyEmail(email: string, code: string): Observable<AuthResponse> {
    return this.http.put<ApiResponse<AuthResponse>>(`${this.baseUrl}/auth/verify-email`, { email, code }).pipe(map(r => r.data));
  }

  resendVerification(email: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/auth/resend-email-verification/${email}`, {});
  }

  // ─── CART ────────────────────────────────────
  getCart(take = 100, page = 1): Observable<CartResponse> {
    const params = new HttpParams().set('Take', take).set('Page', page);
    return this.http.get<ApiResponse<CartResponse>>(`${this.baseUrl}/cart`, { params }).pipe(map(r => r.data));
  }

  addToCart(productId: number, quantity = 1): Observable<any> {
    return this.http.post(`${this.baseUrl}/cart/add-to-cart`, { productId, quantity });
  }

  removeFromCart(productId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/cart/remove-from-cart/${productId}`);
  }

  editCartQuantity(productId: number, quantity: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/cart/edit-quantity`, { productId, quantity });
  }

  getFavorites(take = 100, page = 1): Observable<ProductsResponse> {
    const params = new HttpParams().set('Take', take).set('Page', page);
    return this.http.get<ApiResponse<ProductsResponse>>(`${this.baseUrl}/favorites`, { params }).pipe(map(r => r.data));
  }

  addFavorite(productId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/favorites/${productId}`, {});
  }

  removeFavorite(productId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/favorites/${productId}`);
  }

  // ─── USERS ───────────────────────────────────
  getMe(): Observable<UserMe> {
    return this.http.get<ApiResponse<UserMe>>(`${this.baseUrl}/users/me`).pipe(map(r => r.data));
  }

  updateProfile(data: UpdateUser): Observable<any> {
    return this.http.put(`${this.baseUrl}/users`, data);
  }

  changePassword(data: ChangePassword): Observable<any> {
    return this.http.put(`${this.baseUrl}/users/change-password`, data);
  }

  deleteProfile(): Observable<any> {
    return this.http.delete(`${this.baseUrl}/users/delete-profile`);
  }

  // ─── REVIEWS ────────────────────────────────
  getReviews(productId: number, take = 100, page = 1): Observable<ReviewsResponse> {
    const params = new HttpParams().set('Take', take).set('Page', page);
    return this.http.get<ApiResponse<ReviewsResponse>>(`${this.baseUrl}/reviews/${productId}`, { params }).pipe(map(r => r.data));
  }

  addReview(data: ReviewInput): Observable<any> {
    return this.http.post(`${this.baseUrl}/reviews`, data);
  }

  updateReview(data: ReviewInput): Observable<any> {
    return this.http.put(`${this.baseUrl}/reviews`, data);
  }

  deleteReview(productId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/reviews/${productId}`);
  }
}
