import { Component, OnInit } from '@angular/core';
import { MasterItem, ProvisionService } from '../provision.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-master-item-admin',
  standalone: true,
  imports: [
    CommonModule,
     FormsModule,
     RouterModule
  ],
  templateUrl: './master-item-admin.component.html',
  styleUrl: './master-item-admin.component.css'
})
export class MasterItemAdminComponent  implements OnInit{
  items: any[] = []; 
  pageSize = 11; // Updated to 11 as per your requirement
  p = 1;
  searchTerm: string = '';
  isEditMode = false;

  newItem: MasterItem = {
    itemName: '',
    category: 'PROVISION',
    defaultUnit: 'kg',
    defaultPrice: 0,
    currentStock: 0,
    isActive: true
  };

  constructor(private provisionService: ProvisionService) { }

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems() {
    this.provisionService.getMasterItems().subscribe({
      next: (data) => { this.items = data; },
      error: (err) => console.error("Error loading master items", err)
    });
  }

  // Logic to show exactly how much money is invested in this item
  getItemStockValue(item: any): number {
    return (item.currentStock || 0) * (item.defaultPrice || 0);
  }

  get filteredItems() {
    return this.items.filter(item =>
      item.itemName.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  get paginatedItems() {
    const start = (this.p - 1) * this.pageSize;
    return this.filteredItems.slice(start, start + this.pageSize);
  }

  get totalPages() {
    return Math.ceil(this.filteredItems.length / this.pageSize) || 1;
  }

  clearSearch() {
    this.searchTerm = '';
    this.p = 1;
  }

  submitItem() {
    if (!this.newItem.itemName) return;
    this.provisionService.saveMasterItem(this.newItem).subscribe({
      next: (res) => {
        if (this.isEditMode) {
          const index = this.items.findIndex(i => i.id === res.id);
          if (index !== -1) this.items[index] = res;
        } else {
          this.items.push(res);
        }
        this.resetForm();
      },
      error: (err) => alert("Save failed!")
    });
  }

  toggleStatus(item: MasterItem) {
    if (!item.id) return;
    this.provisionService.saveMasterItem(item).subscribe({
      next: (res) => console.log('Update success'),
      error: (err: any) => {
        item.isActive = !item.isActive;
      }
    });
  }

  editItem(item: any) {
    this.isEditMode = true;
    this.newItem = { ...item };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteItem(id: string) {
    if (confirm('Are you sure you want to delete this item?')) {
      this.provisionService.deleteMasterItem(id).subscribe(() => {
        this.items = this.items.filter(item => item.id !== id);
      });
    }
  }

  resetForm() {
    this.isEditMode = false;
    this.newItem = { itemName: '', category: 'PROVISION', defaultUnit: 'kg', defaultPrice: 0, currentStock: 0, isActive: true };
  }

  getPriceExplanation(item: any): string {
    return `Inventory Value: ₹${this.getItemStockValue(item).toFixed(2)}. Calculated as Stock (${item.currentStock}) × Avg Price (₹${item.defaultPrice}).`;
  }
  // Calculates the total value of EVERY item in the warehouse
get grandTotalValue(): number {
  return this.items.reduce((sum, item) => {
    return sum + ((item.currentStock || 0) * (item.defaultPrice || 0));
  }, 0);
}
}
