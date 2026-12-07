import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../../environments/environment';
import { ApiService } from '../../../service/api.service';

interface DmeUser {
  user_id: number;
  user_name: string;
}

type Step = 'account' | 'verify' | 'done';

/**
 * DME "Forgot Password" (no login): select user → OTP to registered mobile → set new password.
 * API: /api/DMEPasswordReset/send-otp and /reset.
 */
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgSelectModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css'],
})
export class ForgotPasswordComponent implements OnInit, OnDestroy {
  private readonly apiRoot = `${environment.apiUrl}/DMEPasswordReset/`;
  private readonly resendSeconds = 30;
  private timer: ReturnType<typeof setInterval> | null = null;

  step: Step = 'account';
  users: DmeUser[] = [];
  usersLoading = true;
  userId: number | null = null;

  mobileMask = '';
  validMinutes = 10;
  resendIn = 0;

  otp = '';
  newPassword = '';
  confirmPassword = '';
  showPassword = false;

  sending = false;
  resetting = false;
  errorMessage = '';

  constructor(
    private readonly http: HttpClient,
    private readonly api: ApiService,
    private readonly toastr: ToastrService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    const preset = Number(this.route.snapshot.queryParamMap.get('userId') ?? 0);
    this.api.getUsers(4).subscribe({
      next: (res) => {
        this.users = Array.isArray(res) ? (res as DmeUser[]) : [];
        this.usersLoading = false;
        if (preset && this.users.some((u) => Number(u.user_id) === preset)) {
          this.userId = preset;
        }
      },
      error: () => {
        this.usersLoading = false;
        this.errorMessage = 'Could not load the user list. Please refresh the page.';
      },
    });
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  get selectedUserName(): string {
    return this.users.find((u) => Number(u.user_id) === Number(this.userId))?.user_name ?? '';
  }

  get rules(): { label: string; ok: boolean }[] {
    const p = this.newPassword;
    return [
      { label: 'At least 8 characters', ok: p.length >= 8 },
      { label: 'At least one letter', ok: /[A-Za-z]/.test(p) },
      { label: 'At least one number', ok: /\d/.test(p) },
    ];
  }

  get passwordValid(): boolean {
    return this.rules.every((r) => r.ok);
  }

  get passwordsMatch(): boolean {
    return !!this.confirmPassword && this.newPassword === this.confirmPassword;
  }

  get canReset(): boolean {
    return /^\d{4,6}$/.test(this.otp.trim()) && this.passwordValid && this.passwordsMatch && !this.resetting;
  }

  sendOtp(): void {
    if (!this.userId) {
      this.errorMessage = 'Please select your User ID.';
      return;
    }
    this.errorMessage = '';
    this.sending = true;
    this.http.post<{ message?: string; mobileMask?: string; validMinutes?: number }>(
      `${this.apiRoot}send-otp`, { userId: this.userId },
    ).subscribe({
      next: (res) => {
        this.sending = false;
        this.mobileMask = res?.mobileMask ?? '';
        this.validMinutes = res?.validMinutes ?? 10;
        this.otp = '';
        this.step = 'verify';
        this.startTimer();
        this.toastr.success(res?.message ?? 'OTP sent to your registered mobile.');
      },
      error: (e) => {
        this.sending = false;
        this.errorMessage = this.readError(e, 'Could not send OTP. Please try again.');
      },
    });
  }

  resetPassword(): void {
    if (!this.canReset) return;
    this.errorMessage = '';
    this.resetting = true;
    this.http.post<{ message?: string }>(`${this.apiRoot}reset`, {
      userId: this.userId,
      otp: this.otp.trim(),
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword,
    }).subscribe({
      next: () => {
        this.resetting = false;
        this.stopTimer();
        this.step = 'done';
      },
      error: (e) => {
        this.resetting = false;
        this.errorMessage = this.readError(e, 'Could not reset password. Please try again.');
        // Expired / too many tries → OTP is gone; let the user resend at once.
        if (/request a new OTP|request an OTP/i.test(this.errorMessage)) {
          this.stopTimer();
          this.resendIn = 0;
        }
      },
    });
  }

  changeUser(): void {
    this.stopTimer();
    this.step = 'account';
    this.otp = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.errorMessage = '';
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  onOtpInput(value: string): void {
    this.otp = (value || '').replace(/\D/g, '').slice(0, 6);
  }

  private readError(e: { error?: { message?: string; developerError?: string } }, fallback: string): string {
    if (e?.error?.developerError) console.error('[Developer Error]:', e.error.developerError);
    return e?.error?.message?.trim() || fallback;
  }

  private startTimer(): void {
    this.stopTimer();
    this.resendIn = this.resendSeconds;
    this.timer = setInterval(() => {
      this.resendIn = Math.max(0, this.resendIn - 1);
      if (this.resendIn === 0) this.stopTimer();
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
