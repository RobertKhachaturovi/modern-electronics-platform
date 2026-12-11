import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Api } from '../services/api';
import { LoginUser } from '../models/user';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  constructor(private api: Api, private router: Router) {}

  loginUser: LoginUser = { email: '', password: '' };
  loading = false;
  errorMsg = '';
  showPassword = false;

  login(form: any) {
    if (form.invalid) return;
    this.loading = true;
    this.errorMsg = '';

    this.api.login(this.loginUser).subscribe({
      next: (resp) => {
        if (resp.accessToken === 'Verification') {
          this.errorMsg = 'Please verify your email first. Check your inbox for the verification code.';
          this.loading = false;
          return;
        }
        localStorage.setItem('token', resp.accessToken);
        this.router.navigateByUrl('/home');
      },
      error: (err) => {
        this.errorMsg = err?.error?.detail || 'Invalid email or password.';
        this.loading = false;
      }
    });
  }
}
