import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-doctor-dashboard',
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.css']
})
export class DoctorDashboardComponent implements OnInit {
  activeTab: 'overview' | 'appointments' | 'records' | 'availability' | 'reviews' = 'overview';
  selectedDay: string = 'MONDAY';
  currentUser: any;
  // Trigger rebuild
  
  todayAppointments: any[] = [];
  allAppointments: any[] = [];
  medicalRecords: any[] = [];
  availabilities: any[] = [];
  doctorReviews: any[] = [];
  doctorProfile: any = null;
  
  daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  
  message = '';
  isError = false;

  // Prescription Modal State
  selectedAppointment: any = null;
  prescriptionData = {
    diagnosis: '',
    medicinesArr: [{ name: '', frequency: '', duration: '', durationUnit: 'Days' }],
    notes: ''
  };
  
  // File Upload State
  isUploading = false;
  uploadPatientId: any;
  selectedFile: any;

  constructor(private apiService: ApiService, private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    this.fetchProfile();
    this.fetchAppointments();
    this.fetchRecords();
    this.fetchAvailability();
    this.fetchReviews();
  }

  fetchProfile() {
    this.apiService.get<any>('/doctor/profile').subscribe({
      next: (res) => {
        this.doctorProfile = res;
        console.log('DEBUG - Doctor Profile:', res);
      },
      error: (err) => console.error('Failed to fetch doctor profile', err)
    });
  }

  fetchReviews() {
    this.apiService.getMyReviews().subscribe({
      next: (res) => this.doctorReviews = res,
      error: (err) => console.error('Failed to fetch reviews', err)
    });
  }

  showMessage(msg: string, error = false) {
    this.message = msg;
    this.isError = error;
    setTimeout(() => this.message = '', 5000);
  }

  fetchAppointments() {
    this.apiService.get<any[]>('/doctor/appointments/today').subscribe(res => {
      console.log('DEBUG - Today Appointments:', res);
      this.todayAppointments = res;
    });
    this.apiService.get<any[]>('/doctor/appointments').subscribe(res => {
      console.log('DEBUG - All Appointments:', res);
      this.allAppointments = res;
    });
  }

  fetchRecords() {
    this.apiService.get<any[]>('/doctor/records').subscribe(res => this.medicalRecords = res);
  }

  updateStatus(id: number, status: string) {
    this.apiService.put(`/doctor/appointments/${id}/status?status=${status}`, {}).subscribe({
      next: () => {
        this.showMessage(`Appointment marked as ${status}`);
        this.fetchAppointments();
      },
      error: () => this.showMessage('Failed to update status', true)
    });
  }

  openPrescriptionModal(appt: any) {
    this.selectedAppointment = appt;
    this.prescriptionData = { 
      diagnosis: '', 
      medicinesArr: [{ name: '', frequency: '', duration: '', durationUnit: 'Days' }], 
      notes: '' 
    };
  }

  addMedicine() {
    this.prescriptionData.medicinesArr.push({ name: '', frequency: '', duration: '', durationUnit: 'Days' });
  }

  removeMedicine(index: number) {
    this.prescriptionData.medicinesArr.splice(index, 1);
  }

  submitPrescription() {
    if (!this.selectedAppointment || !this.prescriptionData.diagnosis) return;
    
    // Format: name * frequency unit
    const formattedMedicines = this.prescriptionData.medicinesArr
      .filter(m => m.name && m.frequency && m.duration)
      .map(m => `${m.name} * ${m.frequency} ${m.duration} ${m.durationUnit}`)
      .join(', ');

    if (!formattedMedicines) {
      this.showMessage('Please add at least one medicine', true);
      return;
    }
    
    const payload = {
      diagnosis: this.prescriptionData.diagnosis,
      medicines: formattedMedicines,
      notes: this.prescriptionData.notes
    };

    this.apiService.post(`/doctor/appointments/${this.selectedAppointment.id}/prescription`, payload).subscribe({
      next: () => {
        this.showMessage('Prescription saved and appointment completed!');
        this.selectedAppointment = null;
        this.fetchAppointments();
        this.fetchRecords(); 
      },
      error: (err) => {
        const errorMsg = err.error?.error || 'Failed to save prescription.';
        this.showMessage(errorMsg, true);
        this.selectedAppointment = null;
      }
    });
  }

  fetchAvailability() {
    this.apiService.get<any[]>('/doctor/availability').subscribe(res => {
      console.log('DEBUG - Fetched Availabilities:', res);
      this.availabilities = res;
    });
  }

  addAvailability(day: string) {
    this.availabilities.push({
      dayOfWeek: day.toUpperCase(),
      startTime: '09:00:00',
      endTime: '17:00:00',
      slotDuration: 30
    });
  }

  removeAvailability(index: number) {
    this.availabilities.splice(index, 1);
  }

  saveAvailability() {
    console.log('DEBUG - Availabilities before sanitize:', this.availabilities);
    const payload = this.availabilities.map(a => ({
      ...a,
      startTime: a.startTime.length === 5 ? a.startTime + ':00' : a.startTime,
      endTime: a.endTime.length === 5 ? a.endTime + ':00' : a.endTime
    }));

    console.log('DEBUG - Saving Availabilities Payload:', payload);
    this.apiService.post('/doctor/availability', payload).subscribe({
      next: () => {
        console.log('DEBUG - Availability save SUCCESS');
        this.showMessage('Availability saved successfully');
        this.fetchAvailability();
      },
      error: (err) => {
        console.error('DEBUG - Availability save ERROR:', err);
        this.showMessage('Failed to save availability', true);
      }
    });
  }

  hasAvailability(day: string): boolean {
    return this.availabilities.some(a => a.dayOfWeek?.toUpperCase() === day.toUpperCase());
  }

  // --- Clinical Document Upload ---
  onFileSelected(event: any, patientId: number) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.uploadPatientId = patientId;
      this.uploadClinicalFile();
    }
  }

  uploadClinicalFile() {
    if (!this.selectedFile || !this.uploadPatientId) return;

    this.isUploading = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.apiService.postFormData(`/doctor/upload-clinical-file/${this.uploadPatientId}`, formData).subscribe({
      next: () => {
        this.showMessage('Clinical file uploaded for patient successfully!');
        this.selectedFile = null;
        this.uploadPatientId = null;
        this.isUploading = false;
        this.fetchRecords();
      },
      error: (err) => {
        const errorMsg = err.error?.error || 'Failed to upload clinical file.';
        this.showMessage(errorMsg, true);
        this.isUploading = false;
      }
    });
  }

  viewFile(fileId: number) {
    const url = `${this.apiService.apiUrl}/files/view/${fileId}`;
    window.open(url, '_blank');
  }

  openPrescriptionPrint(id: number) {
    window.open(`/prescription/${id}`, '_blank');
  }
}
