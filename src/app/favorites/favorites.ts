import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Api } from '../services/api';
import { Product } from '../models/product';
import { ToastService } from '../services/toast';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss'
})
export class Favorites implements OnInit {
  constructor(private api: Api, private router: Router, private toast: ToastService) {}

  items = signal<Product[]>([]);
  loading = signal(true);
  updating = signal<number | null>(null);

  ngOnInit() {
    if (!localStorage.getItem('token')) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.getFavorites().subscribe({
      next: (resp) => { this.items.set(resp.items || []); this.loading.set(false); },
      error: () => { this.items.set([]); this.loading.set(false); }
    });
  }

  stars(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }

  remove(product: Product) {
    this.updating.set(product.id);
    this.api.removeFavorite(product.id).subscribe({
      next: () => {
        this.items.set(this.items().filter(p => p.id !== product.id));
        this.updating.set(null);
      },
      error: () => { this.toast.show('Could not remove favorite.', 'error'); this.updating.set(null); }
    });
  }

  addToCart(product: Product) {
    this.api.addToCart(product.id).subscribe({
      next: () => this.toast.show(`"${product.name}" added to cart!`, 'success'),
      error: () => this.toast.show('Could not add to cart.', 'error')
    });
  }
}
