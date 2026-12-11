import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../services/api';
import { Category, Product } from '../models/product';
import { ToastService } from '../services/toast';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './shop.html',
  styleUrl: './shop.scss'
})
export class Shop implements OnInit {
  constructor(private api: Api, private route: ActivatedRoute, private router: Router, private toast: ToastService) {}

  categories = signal<Category[]>([]);
  products = signal<Product[]>([]);
  loading = signal(true);

  currentPage = signal(1);
  totalPages = signal(1);
  totalCount = signal(0);
  pageSize = 12;

  selectedCategory = signal<number | null>(null);
  searchQuery = signal('');
  sortBy = signal<'newest' | 'price-asc' | 'price-desc' | 'rating'>('newest');

  pagesArray = computed(() => {
    const total = this.totalPages();
    return Array.from({ length: total }, (_, i) => i + 1);
  });

  ngOnInit() {
    this.api.getCategories().subscribe({ next: c => this.categories.set(c) });

    this.route.queryParams.subscribe(params => {
      this.selectedCategory.set(params['category'] ? Number(params['category']) : null);
      this.searchQuery.set(params['search'] || '');
      this.currentPage.set(params['page'] ? Number(params['page']) : 1);
      this.loadProducts();
    });
  }

  loadProducts() {
    this.loading.set(true);
    const search = this.searchQuery();
    const cat = this.selectedCategory();

    if (search) {
      this.api.searchProducts(search).subscribe({
        next: (items) => {
          this.products.set(this.sortProducts(items));
          this.totalPages.set(1);
          this.totalCount.set(items.length);
          this.loading.set(false);
        },
        error: () => { this.products.set([]); this.loading.set(false); }
      });
    } else if (cat !== null) {
      this.api.filterProducts(cat).subscribe({
        next: (resp) => {
          this.products.set(this.sortProducts(resp.items));
          this.totalPages.set(1);
          this.totalCount.set(resp.items.length);
          this.loading.set(false);
        },
        error: () => { this.products.set([]); this.loading.set(false); }
      });
    } else {
      this.api.getProducts(this.currentPage(), this.pageSize).subscribe({
        next: (resp) => {
          this.products.set(this.sortProducts(resp.items));
          this.totalPages.set(resp.totalPages);
          this.totalCount.set(resp.totalCount);
          this.loading.set(false);
        },
        error: () => { this.products.set([]); this.loading.set(false); }
      });
    }
  }

  sortProducts(items: Product[]): Product[] {
    const sorted = [...items];
    switch (this.sortBy()) {
      case 'price-asc': sorted.sort((a, b) => a.price - b.price); break;
      case 'price-desc': sorted.sort((a, b) => b.price - a.price); break;
      case 'rating': sorted.sort((a, b) => b.rating - a.rating); break;
      case 'newest':
      default: sorted.sort((a, b) => b.id - a.id);
    }
    return sorted;
  }

  selectCategory(id: number | null) {
    this.router.navigate(['/shop'], {
      queryParams: { category: id, page: 1, search: null },
      queryParamsHandling: 'merge'
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.router.navigate(['/shop'], {
      queryParams: { page },
      queryParamsHandling: 'merge'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onSortChange(value: string) {
    this.sortBy.set(value as any);
    this.products.set(this.sortProducts(this.products()));
  }

  clearFilters() {
    this.router.navigate(['/shop']);
  }

  stars(rating: number): boolean[] {
    return Array(5).fill(false).map((_, i) => i < Math.round(rating));
  }

  addToCart(product: Product) {
    if (!localStorage.getItem('token')) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.api.addToCart(product.id).subscribe({
      next: () => this.toast.show(`"${product.name}" added to cart!`, 'success'),
      error: () => this.toast.show('Could not add to cart.', 'error')
    });
  }

  toggleFavorite(product: Product) {
    if (!localStorage.getItem('token')) {
      this.router.navigateByUrl('/login');
      return;
    }
    const wasFav = product.isFavorite;
    product.isFavorite = !wasFav;
    const call = wasFav ? this.api.removeFavorite(product.id) : this.api.addFavorite(product.id);
    call.subscribe({ error: () => { product.isFavorite = wasFav; } });
  }

  get currentCategoryName(): string {
    const cat = this.categories().find(c => c.id === this.selectedCategory());
    return cat?.name || '';
  }
}
