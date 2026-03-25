import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-prescription-print',
  template: `
    <div class="prescription-print-page bg-slate-50 min-h-screen p-4 md:p-12 font-sans" *ngIf="prescription">
      <div class="prescription-container max-w-[850px] mx-auto bg-white border border-slate-200 p-10 md:p-16 relative shadow-xl">
        
        <!-- Header: Official Medical Look -->
        <div class="flex justify-between items-center mb-12 border-b border-blue-100 pb-10">
          <div class="flex items-center gap-6">
             <div class="w-20 h-20 bg-blue-600 text-white flex items-center justify-center text-4xl font-bold rounded-2xl rotate-3 shadow-md">M</div>
             <div>
                <h1 class="text-3xl font-bold tracking-tight text-slate-800 leading-none">MediConnect</h1>
                <p class="text-blue-600 text-xs font-bold tracking-[0.25em] uppercase mt-2">Official Medical Prescription</p>
             </div>
          </div>
          <div class="text-right">
            <h2 class="font-bold text-2xl text-slate-800 leading-none mb-2">Dr. {{ prescription.doctorName }}</h2>
            <p class="bg-blue-50 text-blue-700 font-semibold text-xs px-3 py-1 rounded-full inline-block uppercase tracking-wider border border-blue-100">{{ prescription.doctorSpecialization }}</p>
            <p class="text-[10px] text-slate-400 font-mono mt-3 uppercase tracking-tighter">Registration: MC-{{ prescription.doctorId }}</p>
          </div>
        </div>

        <div class="relative z-10">
          <!-- Patient Summary Bar -->
          <div class="grid grid-cols-3 gap-8 mb-12 py-6 border-y border-slate-100 bg-slate-50/50 rounded-2xl px-8">
            <div class="border-r border-slate-200/60 pr-8">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Patient Identity</label>
              <p class="font-semibold text-lg text-slate-800">{{ prescription.patientName }}</p>
            </div>
            <div class="border-r border-slate-200/60 px-8">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Clinic Visit Date</label>
              <p class="font-semibold text-slate-800 text-lg">{{ prescription.date | date:'MMMM d, y' }}</p>
            </div>
            <div class="text-right pl-8">
               <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Digital Record ID</label>
               <p class="font-mono text-lg font-bold text-blue-600">#PR-{{ prescription.id }}</p>
            </div>
          </div>

          <!-- Rx & Diagnosis -->
          <div class="mb-14 flex items-start gap-8 bg-blue-50/30 p-8 rounded-3xl border border-blue-100 rx-diagnosis-box">
            <div class="rx-symbol text-7xl font-serif text-blue-600 italic leading-none select-none opacity-30">℞</div>
            <div class="flex-1 pt-4">
              <label class="text-[11px] font-bold text-blue-600 uppercase tracking-[0.2em] block mb-2">Primary Diagnosis</label>
              <p class="text-2xl font-bold text-slate-800 leading-tight">{{ prescription.diagnosis }}</p>
            </div>
          </div>

          <!-- Medications: Structured Table -->
          <div class="mb-16">
            <div class="flex items-center gap-4 mb-8">
                <h3 class="text-lg font-bold text-slate-800 uppercase tracking-widest">Prescribed Medications</h3>
                <div class="flex-1 h-[2px] bg-slate-100"></div>
            </div>
            
            <div class="overflow-hidden rounded-3xl border border-slate-200 shadow-sm print-table-container">
                <table class="w-full text-left bg-white">
                  <thead class="bg-blue-50/50 text-blue-900 border-b border-blue-100">
                    <tr class="text-[11px] font-bold uppercase tracking-widest">
                      <th class="p-6">Medicine & Dosage</th>
                      <th class="p-6 text-center">Frequency</th>
                      <th class="p-6 text-right">Duration</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    <tr *ngFor="let med of parsedMedicines; let i = index" [class.bg-slate-50]="i % 2 !== 0">
                      <td class="p-6 font-semibold text-slate-800 text-lg">{{ med.name }}</td>
                      <td class="p-6 text-center">
                         <span class="inline-flex items-center justify-center bg-blue-100 text-blue-800 font-bold px-4 py-1.5 rounded-full text-sm print-badge border border-blue-200">
                            {{ med.frequency }}
                         </span>
                      </td>
                      <td class="p-6 text-right font-semibold text-slate-800 text-lg">{{ med.duration }}</td>
                    </tr>
                    <!-- Empty State Fallback -->
                    <tr *ngIf="parsedMedicines.length === 0">
                        <td colspan="3" class="p-12 text-center text-slate-400 font-bold italic">No medications found.</td>
                    </tr>
                  </tbody>
                </table>
            </div>
          </div>

          <!-- Advice Section -->
          <div class="mb-20 grid grid-cols-1 md:grid-cols-2 gap-8" *ngIf="prescription.notes">
             <div class="p-10 bg-blue-600 text-white rounded-[40px] shadow-xl relative overflow-hidden print-advice-box">
                <label class="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 block mb-4">Doctor's Special Advice</label>
                <p class="text-2xl font-bold leading-relaxed">"{{ prescription.notes }}"</p>
             </div>
             <div class="p-10 border-4 border-dashed border-slate-100 rounded-[40px] flex flex-col justify-center">
                <p class="text-slate-400 text-xs font-bold leading-relaxed">
                    Please ensure to complete the full medication course. If symptoms persist or if you notice any unusual side effects, contact the clinic immediately.
                </p>
             </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="mt-20 pt-16 border-t-2 border-slate-100 flex justify-between items-end">
          <div class="flex items-center gap-8">
             <div class="w-32 h-32 bg-slate-900 p-4 rounded-3xl shadow-2xl relative flex items-center justify-center print-verified-box">
                   <span class="text-white font-black text-xs rotate-45 opacity-40 uppercase tracking-tighter">Verified</span>
             </div>
             <div>
                <p class="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mb-2">Authenticity Link</p>
                <p class="text-xs font-black text-blue-600 font-mono">mediconnect.com/verify/{{ prescription.id }}</p>
             </div>
          </div>
          <div class="text-center w-72">
            <div class="h-24 flex items-end justify-center font-serif italic text-4xl text-blue-600 mb-4 opacity-80">
               {{ (prescription.doctorName || '').split(' ')[1] || 'Doctor' }}
            </div>
            <div class="w-full h-1 bg-slate-900 rounded-full mb-4"></div>
            <p class="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">Authorized Signatory</p>
            <p class="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">Digital Healthcare Signature</p>
          </div>
        </div>

        <!-- Final Notice -->
        <div class="mt-16 text-center">
           <div class="inline-block bg-slate-50 px-6 py-2 rounded-full border border-slate-100">
              <p class="text-[9px] text-slate-400 uppercase tracking-[0.5em] font-black italic">Generated via MediConnect ISO-Certified Smart Network</p>
           </div>
        </div>
      </div>

      <!-- Action Floating Button -->
      <div class="fixed bottom-10 right-10 flex gap-4 hide-on-print">
        <button (click)="print()" class="bg-blue-600 text-white px-10 py-5 rounded-[25px] font-black shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 group">
           <span class="text-2xl group-hover:rotate-12 transition-transform">🖨️</span> 
           <span class="uppercase tracking-widest">Print Official Copy</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    @media print {
      body { background: white !important; }
      .prescription-print-page { padding: 0 !important; }
      
      /* Print specific layout optimizations */
      .prescription-container { 
        max-width: 100% !important; 
        border: none !important; 
        box-shadow: none !important; 
        margin: 0 !important; 
        padding: 0 !important; 
      }
      .hide-on-print { display: none !important; }
      
      /* Ensure colors remain during print */
      .print-badge { box-shadow: none !important; }
      .print-table-container { box-shadow: none !important; border: 1px solid #e2e8f0 !important; }
      .print-advice-box { box-shadow: none !important; }
      .print-verified-box { box-shadow: none !important; }
    }
    .rx-symbol { font-family: 'Times New Roman', serif; }
    
    /* Missing Utility Classes Fix */
    .bg-slate-50 { background-color: #f8fafc; }
    .bg-slate-900 { background-color: #0f172a; }
    .bg-blue-50 { background-color: #eff6ff; }
    .bg-blue-600 { background-color: #2563eb; }
    
    .text-slate-900 { color: #0f172a; }
    .text-slate-800 { color: #1e293b; }
    .text-slate-400 { color: #94a3b8; }
    .text-white { color: #ffffff; }
    .text-blue-600 { color: #2563eb; }
    .text-blue-700 { color: #1d4ed8; }
    
    .border-slate-100 { border-color: #f1f5f9; }
    .border-slate-200 { border-color: #e2e8f0; }
    .border-blue-600 { border-color: #2563eb; }
    
    .divide-slate-100 > :not([hidden]) ~ :not([hidden]) {
        border-top-width: 1px;
        border-top-color: #f1f5f9;
    }
  `]
})
export class PrescriptionPrintComponent implements OnInit {
  prescription: any;
  parsedMedicines: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.apiService.get<any>(`/patient/prescriptions/${id}`).subscribe({
        next: (res) => {
          this.prescription = res;
          this.parseMedicines();
          // Delay print slightly to ensure render
          // setTimeout(() => window.print(), 1000);
        },
        error: (err) => console.error('Failed to load prescription', err)
      });
    }
  }

  parseMedicines() {
    try {
      const raw = this.prescription.medicines;
      if (!raw) {
        this.parsedMedicines = [];
        return;
      }

      if (typeof raw === 'string') {
        // Try JSON first
        if (raw.trim().startsWith('[') || raw.trim().startsWith('{')) {
          try {
            this.parsedMedicines = JSON.parse(raw);
            if (!Array.isArray(this.parsedMedicines)) {
              this.parsedMedicines = [this.parsedMedicines];
            }
            return;
          } catch (e) {
            console.warn('Failed to parse as JSON, falling back to text split');
          }
        }

        // Fallback: Split by newline or comma
        const items = raw.includes('\n') ? raw.split('\n') : raw.split(',');
        this.parsedMedicines = items
          .map(item => item.trim())
          .filter(item => item.length > 0)
          .map(text => {
            // Regex for: Name * Freq Duration (e.g. paracetamol * 2 2 Days)
            const match = text.match(/^([^*]+)\s*\*\s*(\d+)\s*(.*)$/);
            if (match) {
              return {
                name: match[1].trim(),
                frequency: match[2].trim(),
                duration: match[3].trim() || 'Days'
              };
            }
            return {
              name: text,
              frequency: '-',
              duration: '-'
            };
          });
      } else {
        this.parsedMedicines = Array.isArray(raw) ? raw : [raw];
      }
    } catch (e) {
      console.error('Final error in parseMedicines', e);
      this.parsedMedicines = [];
    }
  }

  print() {
    window.print();
  }
}
