import { Component, OnInit, signal, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Api } from '../services/api';
import { UserMe } from '../models/user';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header implements OnInit {
  constructor(private api: Api, private router: Router) {}

  searchQuery = '';
  isMenuOpen = false;
  isUserMenuOpen = signal(false);
  user = signal<UserMe | null>(null);

  ngOnInit() {
    if (this.isLoggedIn) {
      this.loadUser();
    }
  }

  loadUser() {
    this.api.getMe().subscribe({
      next: (u) => this.user.set(u),
      error: () => this.user.set(null)
    });
  }

  get isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  get initials(): string {
    const u = this.user();
    if (!u) return '';
    const f = (u.firstName || '').charAt(0);
    const l = (u.lastName || '').charAt(0);
    return (f + l).toUpperCase() || u.email.charAt(0).toUpperCase();
  }

  toggleMenu() { this.isMenuOpen = !this.isMenuOpen; }
  toggleUserMenu(event: Event) {
    event.stopPropagation();
    this.isUserMenuOpen.set(!this.isUserMenuOpen());
  }

  @HostListener('document:click')
  closeUserMenu() {
    this.isUserMenuOpen.set(false);
  }

  onSearch(event: KeyboardEvent) {
    if (event.key === 'Enter' && this.searchQuery.trim()) {
      this.router.navigate(['/shop'], { queryParams: { search: this.searchQuery } });
    }
  }

  logout() {
    localStorage.removeItem('token');
    this.user.set(null);
    this.isUserMenuOpen.set(false);
    this.router.navigateByUrl('/login');
  }
}
