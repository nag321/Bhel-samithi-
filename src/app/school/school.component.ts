import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { School, SchoolService } from '../school.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-school',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './school.component.html',
  styleUrl: './school.component.css'
})
export class SchoolComponent {
  schools: School[] = [];
  newSchool: School = { schoolName: '', schoolCode: '', location: '', isActive: true };
  isEditMode: boolean = false;

  constructor(private schoolService: SchoolService) {}

  ngOnInit(): void { this.loadSchools(); }

  loadSchools() {
    this.schoolService.getSchools().subscribe(data => this.schools = data);
  }

  editSchool(school: School) {
    this.isEditMode = true;
    this.newSchool = { ...school };
  }

  saveSchool() {
    console.log("Saving data:", this.newSchool); // Important for debugging
  
    if (this.isEditMode && this.newSchool.id) {
      this.schoolService.updateSchool(this.newSchool.id, this.newSchool).subscribe({
        next: (res) => {
          alert('School updated!');
          this.resetForm();
          this.loadSchools();
        },
        error: (err) => console.error("Error updating", err)
      });
    } else {
      // Force isActive to true for new records
      const payload = { ...this.newSchool, isActive: true };
      this.schoolService.addSchool(payload).subscribe({
        next: (res) => {
          alert('School saved successfully!');
          this.resetForm();
          this.loadSchools();
        },
        error: (err) => {
          console.error("Error saving", err);
          alert('Save failed: Check console or if School Code exists');
        }
      });
    }
  }

  resetForm() {
    this.isEditMode = false;
    this.newSchool = { schoolName: '', schoolCode: '', location: '', isActive: true };
  }
}
