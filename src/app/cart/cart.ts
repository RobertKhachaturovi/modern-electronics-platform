import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Api } from '../services/api';
import { CartItem } from '../models/cart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class Cart implements OnInit {
  constructor(private api: Api, private router: Router) {}

  items = signal<CartItem[]>([]);
  loading = signal(true);
  updating = signal<number | null>(null);

  subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.totalPrice, 0)
  );

  shipping = computed(() => this.subtotal() >= 100 ? 0 : 10);
  total = computed(() => this.subtotal() + this.shipping());

  ngOnInit() {
    if (!localStorage.getItem('token')) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.loadCart();
  }

  loadCart() {
    this.loading.set(true);
    this.api.getCart().subscribe({
      next: (resp) => {
        this.items.set(resp.items || []);
        this.loading.set(false);
      },
      error: () => {
        this.items.set([]);
        this.loading.set(false);
      }
    });
  }

  changeQuantity(item: CartItem, delta: number) {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    this.updating.set(item.id);

    this.api.editCartQuantity(item.product.id, newQty).subscribe({
      next: () => {
        item.quantity = newQty;
        item.totalPrice = item.price * newQty;
        this.items.set([...this.items()]);
        this.updating.set(null);
      },
      error: () => {
        alert('Could not update quantity.');
        this.updating.set(null);
      }
    });
  }

  removeItem(item: CartItem) {
    this.updating.set(item.id);
    this.api.removeFromCart(item.id).subscribe({
      next: () => {
        this.items.set(this.items().filter(i => i.id !== item.id));
        this.updating.set(null);
      },
      error: () => {
        alert('Could not remove item.');
        this.updating.set(null);
      }
    });
  }
}
