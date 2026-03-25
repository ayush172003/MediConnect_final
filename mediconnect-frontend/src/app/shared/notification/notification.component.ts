import { Component, OnInit } from '@angular/core';
import { NotificationService, Notification } from '../../core/services/notification.service';

@Component({
  selector: 'app-notification',
  template: `
    <div *ngIf="notification.show" 
         class="notification-toast glass-panel animate-slide-up" 
         [ngClass]="notification.type">
      <div class="flex items-center gap-3">
        <span class="icon">{{ icon }}</span>
        <p class="message text-sm font-medium">{{ notification.message }}</p>
        <button class="close-btn" (click)="close()">✕</button>
      </div>
    </div>
  `,
  styles: [`
    .notification-toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      padding: 1rem 1.5rem;
      z-index: 2000;
      min-width: 300px;
      max-width: 450px;
      border-bottom: 4px solid transparent;
    }
    .success { border-bottom-color: var(--success); }
    .error { border-bottom-color: var(--danger); }
    .info { border-bottom-color: var(--primary); }
    
    .icon { font-size: 1.25rem; }
    .close-btn { 
      margin-left: auto;
      opacity: 0.5;
      transition: var(--transition);
    }
    .close-btn:hover { opacity: 1; }

    @keyframes slideUp {
      from { transform: translateY(100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .animate-slide-up {
      animation: slideUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }
  `]
})
export class NotificationComponent implements OnInit {
  notification: Notification = { message: '', type: 'info', show: false };

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.notification$.subscribe(n => {
      this.notification = n;
    });
  }

  get icon(): string {
    switch (this.notification.type) {
      case 'success': return '✅';
      case 'error': return '❌';
      default: return 'ℹ️';
    }
  }

  close() {
    this.notificationService.hide();
  }
}
