import { Component } from '@angular/core';
import { EmailService } from '../email.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-email-test',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './email-test.component.html',
  styleUrl: './email-test.component.css'
})
export class EmailTestComponent {

  loading = false;
  message = '';

  constructor(private emailService: EmailService) {}

  triggerTestEmail() {
    this.loading = true;
    this.emailService.sendTestAlert().subscribe({
      next: (res) => {
        this.message = 'Success! Alert sent to nagarajugnrs321@gmail.com';
        this.loading = false;
      },
      error: (err) => {
        this.message = 'Error sending email. Check backend logs.';
        this.loading = false;
        console.error(err);
      }
    });
  }
}
