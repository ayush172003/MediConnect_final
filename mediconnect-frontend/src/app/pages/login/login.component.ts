import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  submitted = false;
  isLoading = false;
  selectedRole: 'PATIENT' | 'DOCTOR' | 'ADMIN' = 'PATIENT';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const roleParam = this.route.snapshot.queryParams['role'];
    if (roleParam) {
      this.selectedRole = roleParam.toUpperCase() as any;
    }
    
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    if (this.authService.currentUserValue) {
      this.redirectUser(this.authService.currentUserValue.roleName || this.authService.currentUserValue.role);
    }
  }

  get f() { return this.loginForm.controls; }

  onSubmit(): void {
    this.submitted = true;

    if (this.loginForm.invalid) {
      return;
    }

    this.isLoading = true;
    const loginData = {
      ...this.loginForm.value,
      role: `ROLE_${this.selectedRole}`
    };

    this.authService.login(loginData).subscribe({
      next: (res) => {
        this.notificationService.showSuccess('Login Successful!');
        this.redirectUser(res.role || res.roleName);
      },
      error: (err) => {
        this.isLoading = false;
        let msg = 'Invalid email or password';
        if (err.error && err.error.error) {
           msg = err.error.error;
        }
        this.notificationService.showError(msg);
      }
    });
  }

  private redirectUser(role: string) {
    if (!role) {
      this.router.navigate(['/']);
      return;
    }
    if (role.includes('PATIENT')) this.router.navigate(['/patient-dashboard']);
    else if (role.includes('DOCTOR')) this.router.navigate(['/doctor-dashboard']);
    else if (role.includes('ADMIN')) this.router.navigate(['/admin-dashboard']);
    else this.router.navigate(['/']);
  }
}
