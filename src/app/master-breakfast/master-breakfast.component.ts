import { Component } from '@angular/core';
import { BreakfastService } from '../breakfast.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-master-breakfast',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './master-breakfast.component.html',
  styleUrl: './master-breakfast.component.css'
})
export class MasterBreakfastComponent {
  newName: string = '';
  breakfastNames: any[] = [];
  currentPage = 1;
  pageSize = 5;
  isEditMode = false;
  editingId: string | null = null;

  // We are using 'breakfastService' here
  constructor(private breakfastService: BreakfastService) {}

  ngOnInit() { 
    this.loadNames(); 
  }

  loadNames() {
    this.breakfastService.getMasterBreakfastNames().subscribe(data => {
      this.breakfastNames = data;
    });
  }

  get paginatedItems() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.breakfastNames.slice(start, start + this.pageSize);
  }
  
  get totalPages() {
    return Math.ceil(this.breakfastNames.length / this.pageSize);
  }

  editItem(item: any) {
    this.isEditMode = true;
    this.editingId = item.id;
    this.newName = item.itemName;
  }
  
  saveName() {
    if (!this.newName.trim()) return;
  
    if (this.isEditMode && this.editingId) {
      // FIX: Changed 'this.service' to 'this.breakfastService'
      // FIX: Changed 'this.loadItems()' to 'this.loadNames()'
      this.breakfastService.updateMasterBreakfast(this.editingId, this.newName).subscribe(() => {
        this.resetForm();
        this.loadNames();
      });
    } else {
      // FIX: Changed 'this.service' to 'this.breakfastService'
      // FIX: Changed 'this.loadItems()' to 'this.loadNames()'
      this.breakfastService.saveNewBreakfastName(this.newName).subscribe(() => {
        this.newName = '';
        this.loadNames();
      });
    }
  }

  deleteItem(id: string) {
    if (confirm('Delete this breakfast item?')) {
      // FIX: Changed 'this.loadItems()' to 'this.loadNames()'
      this.breakfastService.deleteMasterBreakfast(id).subscribe(() => {
        this.loadNames();
      });
    }
  }

  resetForm() {
    this.isEditMode = false;
    this.editingId = null;
    this.newName = '';
  }

}
