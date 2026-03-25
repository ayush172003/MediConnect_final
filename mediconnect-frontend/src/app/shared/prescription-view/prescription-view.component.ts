import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-prescription-view',
  template: `
    <div class="prescription-overlay" (click)="close.emit()">
      <div class="prescription-container glass-panel animate-scale-in" (click)="$event.stopPropagation()">
        
        <!-- Hospital/Clinic Header -->
        <div class="p-header flex justify-between items-start mb-10 border-b-2 border-primary pb-6">
          <div class="hospital-info flex items-center gap-4">
             <div class="logo-circle bg-primary text-white w-16 h-16 flex items-center justify-center text-3xl font-bold rounded-full shadow-lg">M</div>
             <div>
                <h2 class="text-3xl font-extrabold tracking-tight text-main">MediConnect <span class="text-primary">Medical</span></h2>
                <p class="text-muted text-sm font-medium tracking-wide">DIGITAL HEALTHCARE SOLUTIONS • ISO 9001:2015</p>
             </div>
          </div>
          <div class="text-right">
            <h3 class="font-bold text-2xl text-main">{{ prescription.doctorName }}</h3>
            <p class="text-secondary font-bold text-sm tracking-widest uppercase">{{ prescription.doctorSpecialization }}</p>
            <p class="text-[11px] text-muted mt-1">REGISTRATION NO: MC-{{ prescription.doctorId }}</p>
          </div>
        </div>

        <div class="p-body relative">
          <!-- Patient & Visit Info -->
          <div class="grid grid-cols-4 gap-4 mb-10 bg-light p-5 rounded-2xl border border-blue-50">
            <div class="col-span-2">
              <label class="text-[10px] font-bold text-muted uppercase tracking-widest block mb-1">Patient Name</label>
              <p class="font-bold text-lg text-main">{{ prescription.patientName }}</p>
            </div>
            <div>
              <label class="text-[10px] font-bold text-muted uppercase tracking-widest block mb-1">Visit Date</label>
              <p class="font-semibold text-main">{{ prescription.date | date:'longDate' }}</p>
            </div>
            <div class="text-right">
               <label class="text-[10px] font-bold text-muted uppercase tracking-widest block mb-1">Prescription ID</label>
               <p class="font-mono text-xs font-bold text-primary">#PR-{{ prescription.id || '2024-001' }}</p>
            </div>
          </div>

          <!-- Rx Symbol & Diagnosis -->
          <div class="mb-12 flex items-start gap-4">
            <div class="rx-symbol text-5xl font-serif text-primary italic opacity-80 mt-[-8px]">℞</div>
            <div class="flex-1">
              <label class="text-xs font-bold text-muted uppercase tracking-widest block mb-1">Impression / Diagnosis</label>
              <p class="text-xl font-medium text-main leading-snug">{{ prescription.diagnosis }}</p>
            </div>
          </div>

          <!-- Medicines Table -->
          <div class="mb-12">
            <label class="text-xs font-bold text-primary uppercase tracking-[0.2em] block mb-6 border-b pb-2">Treatment / Medications</label>
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="text-[10px] font-extrabold text-muted uppercase tracking-widest border-b-2 border-gray-100">
                  <th class="pb-3 w-1/2">Medicine & Dosage</th>
                  <th class="pb-3 text-center">Frequency</th>
                  <th class="pb-3 text-right">Duration</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                <tr *ngFor="let med of parsedMedicines" class="group hover:bg-blue-50/30 transition-colors">
                  <td class="py-4 pr-4">
                     <span class="font-bold text-main block">{{ med.name }}</span>
                     <span class="text-[11px] text-muted italic">Take after meals</span>
                  </td>
                  <td class="py-4 text-center">
                     <span class="inline-flex items-center justify-center bg-blue-50 text-primary font-bold px-4 py-1.5 rounded-full text-xs">
                        {{ med.frequency }} times a day
                     </span>
                  </td>
                  <td class="py-4 text-right">
                     <span class="font-semibold text-main">{{ med.duration }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Notes -->
          <div class="mb-10 p-6 bg-yellow-50/50 rounded-2xl border border-yellow-100 border-l-8 border-l-yellow-400" *ngIf="prescription.notes">
            <label class="text-[10px] font-bold text-yellow-800 uppercase tracking-widest block mb-2">Advice / Follow-up Instructions</label>
            <p class="text-sm text-yellow-900 leading-relaxed font-medium italic">"{{ prescription.notes }}"</p>
          </div>

          <!-- Watermark -->
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
             <span class="text-[150px] font-bold -rotate-45">MEDICONNECT</span>
          </div>
        </div>

        <!-- Footer / Signature -->
        <div class="p-footer mt-16 flex justify-between items-end bg-gray-50 -mx-12 -mb-12 p-12 rounded-b-3xl">
          <div class="flex items-center gap-4">
             <div class="w-24 h-24 bg-white border p-2 rounded-lg shadow-sm">
                <!-- QR Placeholder -->
                <div class="w-full h-full bg-repeating-linear-gradient flex items-center justify-center text-[8px] text-gray-400 text-center font-mono">
                  DIGI-VAL-VERIFIED
                </div>
             </div>
             <p class="text-[9px] text-muted max-w-[120px] leading-tight">Scan QR to verify prescription authenticity digitally at mediconnect.com/verify</p>
          </div>
          <div class="signature-box text-center">
            <div class="signature-img h-12 flex items-center justify-center italic text-primary font-serif text-lg">
               {{ prescription.doctorName?.split(' ')[1] || 'Doctor' }}
            </div>
            <div class="w-48 border-b-2 border-main mb-2"></div>
            <p class="text-[11px] font-bold text-main uppercase tracking-widest">Digital Authorized Signatory</p>
            <p class="text-[10px] text-muted">{{ prescription.doctorName }}</p>
          </div>
        </div>

        <button class="absolute top-6 right-6 text-gray-400 hover:text-primary transition-colors no-print" (click)="close.emit()">
           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        <div class="print-actions mt-10 flex gap-4 no-print">
            <button class="btn btn-primary flex-1 py-4 font-bold shadow-lg flex items-center justify-center gap-3" (click)="print()">
               <span>Download / Print Prescription</span>
            </button>
            <button class="btn btn-outline flex-1 py-4 font-bold" (click)="close.emit()">Return to Dashboard</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .prescription-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.5);
      backdrop-filter: blur(4px);
      z-index: 3000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    .prescription-container {
      background: white;
      width: 100%;
      max-width: 800px;
      max-height: 90vh;
      overflow-y: auto;
      padding: 3rem;
      position: relative;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
    }
    .animate-scale-in {
      animation: scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    @keyframes scaleIn {
      from { transform: scale(0.9); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    @media print {
      .no-print { display: none; }
      .prescription-overlay { position: static; background: none; padding: 0; }
      .prescription-container { box-shadow: none; border: none; max-width: 100%; }
    }
  `]
})
export class PrescriptionViewComponent {
  @Input() prescription: any;
  @Output() close = new EventEmitter<void>();

  get parsedMedicines() {
    if (!this.prescription || !this.prescription.medicines) return [];
    // Format was: name * frequency Unit, name * frequency Unit
    return this.prescription.medicines.split(', ').map((m: string) => {
      const parts = m.split(' * ');
      if (parts.length < 2) return { name: m, frequency: '-', duration: '-' };
      const subParts = parts[1].split(' ');
      return {
        name: parts[0],
        frequency: subParts[0],
        duration: subParts.slice(1).join(' ')
      };
    });
  }

  print() {
    window.print();
  }
}
