import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  message: string;
  type: 'success' | 'error' | 'info';
  show: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationSubject = new BehaviorSubject<Notification>({
    message: '',
    type: 'info',
    show: false
  });

  notification$: Observable<Notification> = this.notificationSubject.asObservable();

  showSuccess(message: string) {
    this.show(message, 'success');
  }

  showError(message: string) {
    this.show(message, 'error');
  }

  showInfo(message: string) {
    this.show(message, 'info');
  }

  private show(message: string, type: 'success' | 'error' | 'info') {
    this.notificationSubject.next({ message, type, show: true });
    setTimeout(() => {
      this.hide();
    }, 5000);
  }

  hide() {
    this.notificationSubject.next({ ...this.notificationSubject.value, show: false });
  }
}
