import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { Api } from '../services/api';
import { Category, Product } from '../models/product';
import { ToastService } from '../services/toast';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  constructor(private api: Api, private route: ActivatedRoute, private toast: ToastService) {}

  categories = signal<Category[]>([]);
  featuredProducts = signal<Product[]>([]);
  newArrivals = signal<Product[]>([]);
  loadingCategories = signal(true);
  loadingProducts = signal(true);

  ngOnInit() {
    this.api.getCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        this.loadingCategories.set(false);
      },
      error: () => this.loadingCategories.set(false)
    });

    this.api.getProducts(1, 4).subscribe({
      next: (res) => {
        this.featuredProducts.set(res.items);
        this.loadingProducts.set(false);
      },
      error: () => this.loadingProducts.set(false)
    });

    this.api.getProducts(1, 8).subscribe({
      next: (res) => {
        this.newArrivals.set(res.items.slice(4, 8));
      }
    });
  }

  starsArray(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }

  addToCart(product: Product) {
    if (!localStorage.getItem('token')) {
      window.location.href = '/login';
      return;
    }
    this.api.addToCart(product.id).subscribe({
      next: () => this.toast.show(`"${product.name}" added to cart!`, 'success'),
      error: () => this.toast.show('Could not add to cart. Please try again.', 'error')
    });
  }

  toggleFavorite(product: Product) {
    if (!localStorage.getItem('token')) {
      window.location.href = '/login';
      return;
    }
    const wasFav = product.isFavorite;
    product.isFavorite = !wasFav;  // optimistic update

    const call = wasFav
      ? this.api.removeFavorite(product.id)
      : this.api.addFavorite(product.id);

    call.subscribe({
      error: () => {
        product.isFavorite = wasFav;  // rollback on fail
        this.toast.show('Could not update favorite.', 'error');
      }
    });
  }
}
