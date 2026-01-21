import { Component } from '@angular/core';
import { ProvisionService } from '../provision.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-program-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './program-admin.component.html',
  styleUrl: './program-admin.component.css'
})
export class ProgramAdminComponent {
  programs: any[] = [];
  pageSize = 5;
currentPage = 1;
isEditMode = false;
  
  // Model for the "Add New" form
  newProgram = {
    programName: '',
    description: '',
    isActive: true
  };

  constructor(private provisionService: ProvisionService) {}

  ngOnInit(): void {
    this.loadPrograms();
  }

  loadPrograms() {
    this.provisionService.getPrograms().subscribe({
      next: (data) => this.programs = data,
      error: (err: any) => console.error("Error loading programs", err)
    });
  }

  submitProgram() {
    if (!this.newProgram.programName) return;

    // Use the saveProgram method (we will add this to the service)
    this.provisionService.saveProgram(this.newProgram).subscribe({
      next: (res) => {
        this.programs.push(res);
        this.resetForm();
      },
      error: (err: any) => alert("Save failed!")
    });
  }

  toggleProgramStatus(program: any) {
    // Flip the status using the correct name
    program.isActive = !program.isActive;
  
    this.provisionService.saveProgram(program).subscribe({
      next: (res) => {
        console.log("Updated successfully:", res);
      },
      error: (err) => {
        console.error("Update failed", err);
        program.isActive = !program.isActive; // Revert UI if error
      }
    });
  }

  resetForm() {
    this.newProgram = { programName: '', description: '', isActive: true };
  }
  editProgram(program: any) {
    this.isEditMode = true;
    this.newProgram = { ...program }; // Clone data to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  
  deleteProgram(id: string) {
    if (confirm('Permanently delete this program?')) {
      this.provisionService.deleteProgram(id).subscribe(() => {
        this.loadPrograms();
      });
    }
  }


  get paginatedPrograms() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.programs.slice(start, start + this.pageSize);
  }
  
  get totalPages() {
    return Math.ceil(this.programs.length / this.pageSize);
  }

}
