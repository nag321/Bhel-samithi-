import { Component } from '@angular/core';
import { TempleUpdate, TempleUpdateService } from '../temple-update.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-updates',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './admin-updates.component.html',
  styleUrl: './admin-updates.component.css'
})
export class AdminUpdatesComponent {

  updates: any[] = [];
  fileName: string = '';
  newUpdate: any = this.resetForm();
  isEditMode = false;
  constructor(private updateService: TempleUpdateService) {}

  ngOnInit(): void {
    this.loadUpdates();
  }

  resetForm() {
    this.isEditMode = false;
    this.fileName = '';
    return {
      id: null,
      title: '',
      description: '',
      session: 'MORNING',
      eventDate: new Date().toISOString().split('T')[0],
      startTime: '',
      endTime: '',
      bannerUrl: '', // FIXED NAME
      active: true
    };
  }

  loadUpdates() {
    this.updateService.getLatest().subscribe({
      next: (data) => this.updates = data,
      error: (err) => console.error("Error loading updates", err)
    });
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.newUpdate.bannerUrl = e.target.result; // Store Base64 string
      };
      reader.readAsDataURL(file);
    }
  }

  editItem(item: any) {
    this.isEditMode = true;
    this.newUpdate = { ...item }; // Clone the object for the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  removeImage() {
    this.newUpdate.bannerUrl = '';
    this.fileName = '';
  }

 // admin-updates.component.ts

saveUpdate() {
  if (this.isEditMode && this.newUpdate.id) {
    // Calling the newly added update method
    this.updateService.update(this.newUpdate.id, this.newUpdate).subscribe({
      next: (res) => {
        alert("Update successful!");
        this.finalizeSubmission();
      },
      error: (err) => alert("Update failed!")
    });
  } else {
    // Calling the existing save method
    this.updateService.saveUpdate(this.newUpdate).subscribe({
      next: (res) => {
        alert("Published successfully!");
        this.finalizeSubmission();
      },
      error: (err) => alert("Publish failed!")
    });
  }
}

// Helper to clean up after success
finalizeSubmission() {
  this.newUpdate = this.resetForm();
  this.loadUpdates();
  this.isEditMode = false;
}



  deleteItem(id: string) {
    if (confirm("Permanently remove this update?")) {
      this.updateService.deleteUpdate(id).subscribe(() => this.loadUpdates());
    }
  }

}
