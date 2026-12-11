import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../services/api';
import { UserMe } from '../models/user';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class Profile implements OnInit {
  constructor(private api: Api, private router: Router) {}

  user = signal<UserMe | null>(null);
  loading = signal(true);
  activeTab = signal<'info' | 'password' | 'danger'>('info');

  // Edit info form
  form = { firstName: '', lastName: '', phoneNumber: '', address: '', dob: '', pictureUrl: '' };
  savingInfo = signal(false);
  infoMsg = signal('');
  infoErr = signal('');

  // Password form
  pwd = { currentPassword: '', newPassword: '', confirmPassword: '' };
  savingPwd = signal(false);
  pwdMsg = signal('');
  pwdErr = signal('');
  showCurrent = false;
  showNew = false;
  showConfirm = false;

  ngOnInit() {
    if (!localStorage.getItem('token')) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.loadProfile();
  }

  loadProfile() {
    this.api.getMe().subscribe({
      next: (u) => {
        this.user.set(u);
        this.form = {
          firstName: u.firstName || '',
          lastName: u.lastName || '',
          phoneNumber: u.details?.phoneNumber || '',
          address: u.details?.address || '',
          dob: u.details?.dob ? u.details.dob.substring(0, 10) : '',
          pictureUrl: u.details?.pictureUrl || ''
        };
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  get initials(): string {
    const u = this.user();
    if (!u) return '?';
    const f = (u.firstName || '').charAt(0);
    const l = (u.lastName || '').charAt(0);
    return (f + l).toUpperCase() || u.email.charAt(0).toUpperCase();
  }

  saveInfo() {
    this.savingInfo.set(true);
    this.infoMsg.set(''); this.infoErr.set('');

    this.api.updateProfile({
      firstName: this.form.firstName,
      lastName: this.form.lastName,
      phoneNumber: this.form.phoneNumber || null,
      address: this.form.address || null,
      dob: this.form.dob || null,
      pictureUrl: this.form.pictureUrl || null
    }).subscribe({
      next: () => {
        this.infoMsg.set('Profile updated successfully!');
        this.savingInfo.set(false);
        this.loadProfile();
      },
      error: (err) => {
        this.infoErr.set(err?.error?.detail || 'Could not update profile.');
        this.savingInfo.set(false);
      }
    });
  }

  savePassword() {
    this.pwdMsg.set(''); this.pwdErr.set('');

    if (this.pwd.newPassword !== this.pwd.confirmPassword) {
      this.pwdErr.set("New passwords don't match.");
      return;
    }
    if (this.pwd.newPassword.length < 8) {
      this.pwdErr.set('New password must be at least 8 characters.');
      return;
    }

    this.savingPwd.set(true);
    this.api.changePassword({
      currentPassword: this.pwd.currentPassword,
      newPassword: this.pwd.newPassword
    }).subscribe({
      next: () => {
        this.pwdMsg.set('Password changed successfully!');
        this.pwd = { currentPassword: '', newPassword: '', confirmPassword: '' };
        this.savingPwd.set(false);
      },
      error: (err) => {
        this.pwdErr.set(err?.error?.detail || 'Could not change password.');
        this.savingPwd.set(false);
      }
    });
  }

  deleteAccount() {
    const confirmText = 'DELETE';
    const input = prompt(`This will permanently delete your account.\n\nType ${confirmText} to confirm:`);
    if (input !== confirmText) return;

    this.api.deleteProfile().subscribe({
      next: () => {
        localStorage.removeItem('token');
        alert('Account deleted.');
        this.router.navigateByUrl('/register');
      },
      error: () => alert('Could not delete account. Try again.')
    });
  }
}
