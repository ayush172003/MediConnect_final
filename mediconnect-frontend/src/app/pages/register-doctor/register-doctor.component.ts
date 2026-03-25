import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-register-doctor',
  templateUrl: './register-doctor.component.html',
  styleUrls: ['./register-doctor.component.css']
})
export class RegisterDoctorComponent implements OnInit {
  registerForm!: FormGroup;
  submitted = false;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    if (this.authService.currentUserValue) {
      this.router.navigate(['/']);
    }

    const passwordPattern = /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=_]).{8,}$/;
    const namePattern = /^[a-zA-Z. ]*$/;
    
    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.pattern(namePattern)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      doctorId: ['', Validators.required],
      specialization: ['', [Validators.required, Validators.pattern(namePattern)]],
      experience: [1, [Validators.required, Validators.min(0)]],
      password: ['', [Validators.required, Validators.pattern(passwordPattern)]]
    });
  }

  get f() { return this.registerForm.controls; }

  onSubmit(): void {
    this.submitted = true;

    if (this.registerForm.invalid) {
      return;
    }

    this.isLoading = true;
    this.authService.registerDoctor(this.registerForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.notificationService.showSuccess('Application Submitted! Please wait for admin approval.');
        this.router.navigate(['/login'], { queryParams: { role: 'doctor' } });
      },
      error: (err) => {
        this.isLoading = false;
        let errorMessage = 'Registration failed. Please try again.';
        if (err.error && err.error.error) {
          errorMessage = err.error.error;
        } else if (err.error && typeof err.error === 'object') {
          errorMessage = Object.values(err.error).join(', ');
        }
        this.notificationService.showError(errorMessage);
      }
    });
  }
}
