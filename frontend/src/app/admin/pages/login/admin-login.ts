import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminAuthService } from '../../core/services/admin-auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.scss'
})
export class AdminLogin implements OnInit {
  private readonly auth = inject(AdminAuthService);
  private readonly router = inject(Router);

  readonly showPassword = signal(false);
  readonly error = signal('');
  readonly submitting = signal(false);

  readonly form = new FormGroup({
    user: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  });

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/adm-cda']);
    }
  }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { user, password } = this.form.getRawValue();

    this.submitting.set(true);
    const ok = await this.auth.login(user, password);
    this.submitting.set(false);

    if (ok) {
      this.error.set('');
      this.router.navigate(['/adm-cda']);
    } else {
      this.error.set('Usuário ou senha incorretos.');
    }
  }
}
