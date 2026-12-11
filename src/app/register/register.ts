import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Api } from '../services/api';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {
  constructor(private api: Api, private router: Router) {}

  step = 1;
  user = { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' };
  verifyCode = '';
  loading = false;
  errorMsg = '';
  showPassword = false;
  showConfirm = false;

  get passwordsMatch(): boolean {
    return this.user.password === this.user.confirmPassword;
  }

  register(form: any) {
    if (form.invalid || !this.passwordsMatch) return;
    this.loading = true;
    this.errorMsg = '';

    this.api.register({
      firstName: this.user.firstName,
      lastName: this.user.lastName,
      email: this.user.email,
      password: this.user.password
    }).subscribe({
      next: () => {
        this.step = 2;
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = err?.error?.detail || 'Registration failed. Please try again.';
        this.loading = false;
      }
    });
  }

  verify() {
    if (!this.verifyCode.trim()) return;
    this.loading = true;
    this.errorMsg = '';

    this.api.verifyEmail(this.user.email, this.verifyCode).subscribe({
      next: (resp) => {
        localStorage.setItem('token', resp.accessToken);
        this.router.navigateByUrl('/home');
      },
      error: (err) => {
        this.errorMsg = err?.error?.detail || 'Invalid code. Please try again.';
        this.loading = false;
      }
    });
  }

  resend() {
    this.api.resendVerification(this.user.email).subscribe({
      next: () => alert('Verification code resent! Check your inbox.'),
      error: () => alert('Could not resend. Try again.')
    });
  }
}
