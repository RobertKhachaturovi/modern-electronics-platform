import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Helper {
  clearString(str: string): string {
    return str.trim().toLowerCase();
  }

  formatPrice(price: number): string {
    return `USD ${price.toLocaleString()}`;
  }
}
