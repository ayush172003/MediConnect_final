import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-patient-dashboard',
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit {
  activeTab: 'search' | 'appointments' | 'history' | 'profile' = 'search';
  
  currentUser: any;
  currentPatient: any = null;
  selectedPrescription: any = null;
  searchQuery = '';
  doctors: any[] = [];
  
  // Booking
  selectedDoctor: any = null;
  bookingDate: string = '';
  bookingTime: string = '';
  minDate: string = new Date().toISOString().split('T')[0];
  
  availableSlots: string[] = [];
  next7Days: any[] = [];
  startDateOffset = 0;
  isLoadingSlots = false;

  // Data
  appointments: any[] = [];
  medicalRecords: any[] = [];
  medicalFiles: any[] = [];
  doctorFolders: any[] = [];
  
  // File Upload
  selectedFile: File | null = null;
  isUploading = false;
  
  // Rating
  ratingAppointment: any = null;
  reviewData = {
    rating: 0,
    comment: ''
  };

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    this.fetchPatientProfile();
    this.searchDoctors();
    this.fetchAppointments();
    this.fetchMedicalHistory();
    this.fetchMedicalFiles();
    this.generateNext7Days();
  }

  fetchPatientProfile() {
    this.apiService.get<any>('/patient/profile').subscribe(res => {
      this.currentPatient = res;
    });
  }

  updateProfile() {
    this.apiService.put('/patient/profile', this.currentPatient).subscribe({
      next: (res) => {
        this.currentPatient = res;
        this.notificationService.showSuccess('Profile updated successfully!');
      },
      error: () => this.notificationService.showError('Failed to update profile')
    });
  }

  generateNext7Days() {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + this.startDateOffset + i);
      days.push({
        date: d.toISOString().split('T')[0],
        label: (this.startDateOffset === 0 && i === 0) ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      });
    }
    this.next7Days = days;
  }

  nextDays() {
    this.startDateOffset += 7;
    this.generateNext7Days();
  }

  prevDays() {
    if (this.startDateOffset >= 7) {
      this.startDateOffset -= 7;
      this.generateNext7Days();
    }
  }

  showMessage(msg: string, error = false) {
    if (error) this.notificationService.showError(msg);
    else this.notificationService.showSuccess(msg);
  }

  // --- Search Tab ---
  searchDoctors() {
    const url = this.searchQuery ? `/patient/doctors/search?keyword=${encodeURIComponent(this.searchQuery)}` : '/patient/doctors/search';
    this.apiService.get<any[]>(url).subscribe({
      next: (res) => this.doctors = res,
      error: (err) => console.error('Failed to fetch doctors', err)
    });
  }

  selectDoctor(doc: any) {
    this.selectedDoctor = doc;
    this.bookingDate = this.next7Days[0].date;
    this.bookingTime = '';
    this.loadAvailableSlots();
  }

  loadAvailableSlots() {
    if (!this.selectedDoctor || !this.bookingDate) return;
    this.isLoadingSlots = true;
    this.availableSlots = [];
    this.apiService.get<string[]>(`/patient/doctors/${this.selectedDoctor.id}/slots?date=${this.bookingDate}`).subscribe({
      next: (res) => {
        this.availableSlots = res;
        this.isLoadingSlots = false;
      },
      error: (err) => {
        console.error('Failed to load slots', err);
        this.isLoadingSlots = false;
      }
    });
  }

  bookAppointment() {
    if (!this.selectedDoctor || !this.bookingDate || !this.bookingTime) return;
    
    const payload = {
      doctorId: this.selectedDoctor.id,
      appointmentDate: this.bookingDate,
      timeSlot: this.bookingTime
    };

    this.apiService.post('/patient/appointments/book', payload).subscribe({
      next: () => {
        this.showMessage('Appointment booked successfully!');
        this.selectedDoctor = null;
        this.fetchAppointments();
        this.activeTab = 'appointments';
      },
      error: (err) => {
        const errorMsg = err.error?.error || 'Failed to book appointment.';
        this.showMessage(errorMsg, true);
      }
    });
  }

  // --- Appointments Tab ---
  fetchAppointments() {
    this.apiService.get<any[]>('/patient/appointments').subscribe({
      next: (res) => this.appointments = res,
      error: (err) => console.error('Failed to fetch appointments', err)
    });
  }

  // --- Rating ---
  openRatingModal(appt: any) {
    this.ratingAppointment = appt;
    this.reviewData = { rating: 0, comment: '' };
  }

  submitReview() {
    if (!this.ratingAppointment || !this.currentPatient) return;
    
    const payload = {
      comment: this.reviewData.comment,
      rating: this.reviewData.rating
    };

    this.apiService.submitReview(this.ratingAppointment.doctor.id, payload).subscribe({
      next: () => {
        this.notificationService.showSuccess('Review submitted successfully!');
        this.ratingAppointment = null;
        this.fetchAppointments();
      },
      error: (err) => {
        console.error('Review submission failed', err);
        this.notificationService.showError('Failed to submit review');
      }
    });
  }

  // --- History & Files Logic ---
  fetchMedicalHistory() {
    this.apiService.get<any[]>('/patient/medical-history').subscribe({
      next: (res) => {
        this.medicalRecords = res;
        this.groupDataByDoctor();
      },
      error: (err) => console.error('Failed to fetch medical history', err)
    });
  }

  fetchMedicalFiles() {
    this.apiService.get<any[]>('/patient/medical-files').subscribe({
      next: (res) => {
        this.medicalFiles = res;
        this.groupDataByDoctor();
      },
      error: (err) => console.error('Failed to fetch medical files', err)
    });
  }

  viewFile(fileId: number) {
    const url = `${this.apiService.apiUrl}/files/view/${fileId}`;
    window.open(url, '_blank');
  }

  openPrescriptionPrint(id: number) {
    window.open(`/prescription/${id}`, '_blank');
  }

  private formatDateForGroup(dateInput: any): string {
    const d = this.parseDate(dateInput);
    if (isNaN(d.getTime())) return 'Unknown Date';
    return d.toISOString().split('T')[0];
  }

  private parseDate(dateInput: any): Date {
    if (!dateInput) return new Date(NaN);
    if (Array.isArray(dateInput)) {
      return new Date(dateInput[0], dateInput[1] - 1, dateInput[2], dateInput[3] || 0, dateInput[4] || 0, dateInput[5] || 0);
    }
    return new Date(dateInput);
  }

  groupDataByDoctor() {
    const foldersMap = new Map<number, any>();

    // Process Medical Records (Prescriptions)
    if (this.medicalRecords && Array.isArray(this.medicalRecords)) {
      this.medicalRecords.forEach((rec: any) => {
        const doc = rec.doctor;
        if (!doc) return;

        if (!foldersMap.has(doc.id)) {
          foldersMap.set(doc.id, { doctor: doc, dateGroups: new Map<string, any[]>() });
        }
        
        const folder = foldersMap.get(doc.id);
        if (rec.prescriptions && Array.isArray(rec.prescriptions)) {
          rec.prescriptions.forEach((p: any) => {
            const isoDate = this.formatDateForGroup(p.createdAt);
            if (!folder.dateGroups.has(isoDate)) folder.dateGroups.set(isoDate, []);
            
            const timeStr = this.parseDate(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            folder.dateGroups.get(isoDate).push({
              type: 'PRESCRIPTION',
              time: timeStr,
              title: `Prescription: ${p.diagnosis}`,
              medicines: p.medicines,
              notes: p.notes,
              data: p
            });
          });
        }
      });
    }

    // Process Medical Files
    if (this.medicalFiles && Array.isArray(this.medicalFiles)) {
      this.medicalFiles.forEach((file: any) => {
        // Skip redundant prescription text files (they start with 'Prescription_' and end in '.txt')
        if (file.originalName && file.originalName.startsWith('Prescription_') && file.originalName.endsWith('.txt')) {
          return;
        }

        // If doctor exists, group under that doctor. Otherwise (my uploads), we show them separately in template
        if (file.doctor) {
          const doc = file.doctor;
          if (!foldersMap.has(doc.id)) {
            foldersMap.set(doc.id, { doctor: doc, dateGroups: new Map<string, any[]>() });
          }
          const folder = foldersMap.get(doc.id);
          const isoDate = this.formatDateForGroup(file.uploadedAt);
          if (!folder.dateGroups.has(isoDate)) folder.dateGroups.set(isoDate, []);
          
          const timeStr = this.parseDate(file.uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          folder.dateGroups.get(isoDate).push({
            type: 'FILE',
            time: timeStr,
            title: file.originalName,
            id: file.id,
            data: file
          });
        }
      });
    }

    // Convert to array format for template
    const result: any[] = [];
    foldersMap.forEach((f: any) => {
      const datesArray = Array.from(f.dateGroups.entries()).map((entry: any) => ({
        date: entry[0],
        items: entry[1]
      })).sort((a: any, b: any) => b.date.localeCompare(a.date));
      
      result.push({
        doctor: f.doctor,
        dates: datesArray
      });
    });

    this.doctorFolders = result;
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  uploadFile() {
    if (!this.selectedFile) return;

    this.isUploading = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.apiService.postFormData('/patient/medical-files/upload', formData).subscribe({
      next: () => {
        this.showMessage('File uploaded successfully!');
        this.selectedFile = null;
        this.isUploading = false;
        this.fetchMedicalFiles(); 
      },
      error: (err) => {
        const errorMsg = err.error?.error || 'Failed to upload file.';
        this.showMessage(errorMsg, true);
        this.isUploading = false;
      }
    });
  }
}
