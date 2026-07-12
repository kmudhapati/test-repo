import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { SupervisorService } from '../../services/supervisor.service';

interface ApiErrorResponse {
  message?: string;
  errors?: string[];
}

@Component({
  selector: 'app-notification-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './notification-form.component.html',
  styleUrls: ['./notification-form.component.css']
})
export class NotificationFormComponent implements OnInit {

  form: FormGroup;
  supervisors: string[] = [];

  loadingSupervisors = false;
  submitting = false;

  successMessage: string | null = null;
  errorMessages: string[] = [];
  supervisorsLoadError: string | null = null;

  constructor(private fb: FormBuilder, private supervisorService: SupervisorService) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.pattern('^[A-Za-z]+$')]],
      lastName: ['', [Validators.required, Validators.pattern('^[A-Za-z]+$')]],
      email: ['', [Validators.email]],
      phoneNumber: ['', [Validators.pattern('^[+]?[0-9()\\-.\\sx]{7,20}$')]],
      supervisor: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadSupervisors();
  }

  loadSupervisors(): void {
    this.loadingSupervisors = true;
    this.supervisorsLoadError = null;

    this.supervisorService.getSupervisors().subscribe({
      next: (supervisors) => {
        this.supervisors = supervisors;
        this.loadingSupervisors = false;
      },
      error: () => {
        this.supervisorsLoadError = 'Unable to load supervisors. Please try again later.';
        this.loadingSupervisors = false;
      }
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.successMessage = null;
    this.errorMessages = [];

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessages = this.collectClientErrors();
      return;
    }

    this.submitting = true;

    const payload = {
      firstName: this.form.value.firstName.trim(),
      lastName: this.form.value.lastName.trim(),
      email: this.form.value.email?.trim() || undefined,
      phoneNumber: this.form.value.phoneNumber?.trim() || undefined,
      supervisor: this.form.value.supervisor
    };

    this.supervisorService.submitNotification(payload).subscribe({
      next: (response) => {
        this.submitting = false;
        this.successMessage = response?.message || 'Request submitted successfully.';
        this.form.reset();
      },
      error: (err: HttpErrorResponse) => {
        this.submitting = false;
        const body = err.error as ApiErrorResponse | undefined;

        if (body?.errors && body.errors.length > 0) {
          this.errorMessages = body.errors;
        } else if (body?.message) {
          this.errorMessages = [body.message];
        } else {
          this.errorMessages = ['Something went wrong while submitting the form. Please try again.'];
        }
      }
    });
  }

  private collectClientErrors(): string[] {
    const errors: string[] = [];
    if (this.f['firstName'].errors) {
      errors.push('First name is required and must only contain letters.');
    }
    if (this.f['lastName'].errors) {
      errors.push('Last name is required and must only contain letters.');
    }
    if (this.f['email'].errors) {
      errors.push('Please enter a valid email address.');
    }
    if (this.f['phoneNumber'].errors) {
      errors.push('Please enter a valid phone number.');
    }
    if (this.f['supervisor'].errors) {
      errors.push('Please select a supervisor.');
    }
    return errors;
  }
}
