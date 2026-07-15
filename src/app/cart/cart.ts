import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../services/cart';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.html',
  styleUrl: './cart.css',
  imports: [RouterLink],
})
export class Cart {
  cartService = inject(CartService);
  orderPlaced = signal(false);

  updateQuantity(productId: string, value: string): void {
    const quantity = Number(value);
    this.cartService.setQuantity(productId, quantity);
  }

  increment(productId: string, currentQuantity: number): void {
    this.cartService.setQuantity(productId, currentQuantity + 1);
  }

  decrement(productId: string, currentQuantity: number): void {
    this.cartService.setQuantity(productId, currentQuantity - 1);
  }

  removeItem(productId: string): void {
    this.cartService.removeFromCart(productId);
  }

  checkout(): void {
    this.cartService.clearCart();
    this.orderPlaced.set(true);
  }
}
