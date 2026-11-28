import { Injectable, computed, signal } from '@angular/core';

// Online, the free API server sleeps after 15 minutes without visits and takes up to a minute
// to wake up. Requests that take a while are counted, so the app can explain the wait.
@Injectable({ providedIn: 'root' })
export class ServerStatusService {
  private readonly slowRequests = signal(0);

  readonly waking = computed(() => this.slowRequests() > 0);

  requestIsSlow() {
    this.slowRequests.update((count) => count + 1);
  }

  slowRequestDone() {
    this.slowRequests.update((count) => Math.max(0, count - 1));
  }
}
