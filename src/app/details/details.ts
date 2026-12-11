import { Component, OnInit, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Api } from '../services/api';
import { Product } from '../models/product';
import { Review } from '../models/review';

@Component({
  selector: 'app-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './details.html',
  styleUrl: './details.scss'
})
export class Details implements OnInit {
  constructor(private route: ActivatedRoute, private api: Api) {}

  product = signal<Product | null>(null);
  loading = signal(true);
  quantity = signal(1);

  reviews = signal<Review[]>([]);
  loadingReviews = signal(true);
  myReview = signal<Review | null>(null);
  myRating = signal(0);
  hoverRating = signal(0);
  submittingReview = signal(false);
  reviewError = signal('');

  currentUserId: number | null = null;

  averageRating = computed(() => {
    const r = this.reviews();
    if (r.length === 0) return 0;
    return r.reduce((sum, rv) => sum + rv.rating, 0) / r.length;
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getProduct(id).subscribe({
      next: p => { this.product.set(p); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
    this.loadReviews(id);

    // Get current user ID to detect "my review"
    if (localStorage.getItem('token')) {
      this.api.getMe().subscribe({
        next: u => {
          this.currentUserId = u.id;
          this.refreshMyReview();
        }
      });
    }
  }

  loadReviews(productId: number) {
    this.loadingReviews.set(true);
    this.api.getReviews(productId).subscribe({
      next: (resp) => {
        this.reviews.set(resp.items || []);
        this.loadingReviews.set(false);
        this.refreshMyReview();
      },
      error: () => { this.reviews.set([]); this.loadingReviews.set(false); }
    });
  }

  refreshMyReview() {
    if (!this.currentUserId) return;
    const mine = this.reviews().find(r => r.user.id === this.currentUserId);
    this.myReview.set(mine || null);
    this.myRating.set(mine?.rating || 0);
  }

  stars(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }

  setRating(n: number) { this.myRating.set(n); }
  setHover(n: number) { this.hoverRating.set(n); }
  clearHover() { this.hoverRating.set(0); }

  changeQty(d: number) { const n = this.quantity() + d; if (n >= 1) this.quantity.set(n); }

  addToCart() {
    const p = this.product(); if (!p) return;
    this.api.addToCart(p.id, this.quantity()).subscribe({
      next: () => alert(`Added ${this.quantity()}x "${p.name}" to cart!`),
      error: () => alert('Could not add to cart.')
    });
  }

  submitReview() {
    const p = this.product();
    if (!p || this.myRating() < 1) {
      this.reviewError.set('Please select a rating.');
      return;
    }
    if (!localStorage.getItem('token')) {
      this.reviewError.set('Please sign in to leave a review.');
      return;
    }

    this.submittingReview.set(true);
    this.reviewError.set('');

    const data = { productId: p.id, rating: this.myRating() };
    const call = this.myReview()
      ? this.api.updateReview(data)
      : this.api.addReview(data);

    call.subscribe({
      next: () => {
        this.submittingReview.set(false);
        this.loadReviews(p.id);
      },
      error: (err) => {
        this.reviewError.set(err?.error?.detail || 'Could not submit review.');
        this.submittingReview.set(false);
      }
    });
  }

  deleteMyReview() {
    const p = this.product();
    if (!p || !this.myReview()) return;
    if (!confirm('Delete your review?')) return;

    this.api.deleteReview(p.id).subscribe({
      next: () => {
        this.myReview.set(null);
        this.myRating.set(0);
        this.loadReviews(p.id);
      },
      error: () => alert('Could not delete review.')
    });
  }

  initialsFor(r: Review): string {
    const u = r.user;
    const f = (u.firstName || '').charAt(0);
    const l = (u.lastName || '').charAt(0);
    return (f + l).toUpperCase() || (u.email || '?').charAt(0).toUpperCase();
  }

  timeAgo(dateStr: string): string {
    const date = new Date(dateStr);
    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 30) return `${days}d ago`;
    return date.toLocaleDateString();
  }

  get isLoggedIn(): boolean { return !!localStorage.getItem('token'); }
}
