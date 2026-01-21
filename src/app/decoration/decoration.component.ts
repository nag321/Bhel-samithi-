import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { DecorationService } from '../decoration.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-decoration',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './decoration.component.html',
  styleUrl: './decoration.component.css'
})
export class DecorationComponent  implements OnInit {
 // Data lists
 history: any[] = [];
 filteredHistory: any[] = [];
 
 // UI State
 totalCost: number = 0;
 searchText: string = '';
 startDate: string = '';
 endDate: string = '';
 showModal: boolean = false;
 isEditMode: boolean = false;
 selectedFile: File | null = null;
 totalExpenditure: number = 0;
totalOccasionsCount: number = 0;

 // Current Form Object
 currentEntry: any = this.initEntry();

 constructor(private decService: DecorationService, private http: HttpClient) {}

 ngOnInit() {
   this.setDefaultDates();
   this.loadHistory();
 }

 // --- INITIALIZATION ---
 initEntry() {
   return {
     id: null,
     entryDate: new Date().toISOString().split('T')[0],
     occasion: '',
     itemName: '',
     quantity: 0,
     unit: 'Numbers',
     unitPrice: 0,
     vendorName: ''
   };
 }

 setDefaultDates() {
   const now = new Date();
   // Start of current month
   this.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
   // Today
   this.endDate = now.toISOString().split('T')[0];
 }

 // --- CORE ACTIONS ---

 calculateSummaries() {
  // Sum up the 'totalPrice' from the filtered history array
  this.totalExpenditure = this.filteredHistory.reduce((acc, item) => acc + (item.totalPrice || 0), 0);
  
  // Count unique occasions
  const uniqueOccasions = new Set(this.filteredHistory.map(item => item.occasion));
  this.totalOccasionsCount = uniqueOccasions.size;
}

 filterData() {
   this.filteredHistory = this.history.filter(item => 
     item.occasion.toLowerCase().includes(this.searchText.toLowerCase()) ||
     item.itemName.toLowerCase().includes(this.searchText.toLowerCase()) ||
     item.vendorName.toLowerCase().includes(this.searchText.toLowerCase())
   );
   this.calculateTotal();
 }

 calculateTotal() {
   this.totalCost = this.filteredHistory.reduce((sum, item) => sum + item.totalPrice, 0);
 }

 // --- FORM & MODAL ---
 openEntryModal() {
   this.isEditMode = false;
   this.currentEntry = this.initEntry();
   this.showModal = true;
 }

 editEntry(item: any) {
   this.isEditMode = true;
   this.currentEntry = { ...item }; // Clone object
   this.showModal = true;
 }

 

 onFileSelected(event: any) {
   this.selectedFile = event.target.files[0];
 }

 loadHistory() {
  // Add a safety check: if dates are empty, maybe send null or handle accordingly
  const sDate = this.startDate || '';
  const eDate = this.endDate || '';

  this.decService.getHistory(sDate, eDate).subscribe({
    next: (res) => {
      this.filteredHistory = res;
      this.calculateSummaries();
      this.calculateGrandTotal();
      this.clearFilters();
    },
    error: (err) => console.error("Error fetching history:", err)
  });
}

 



clearFilters() {
   // Clears the "Search occasion or item..." input
  this.startDate = '';  // Clears start date
  this.endDate = '';    // Clears end date
  this.loadHistory();
}

 // Inside decoration.component.ts
 saveEntry() {
  const action = this.isEditMode 
    ? this.decService.updateEntry(this.currentEntry.id, this.currentEntry, this.selectedFile!)
    : this.decService.saveEntry(this.currentEntry, this.selectedFile!);

  action.subscribe({
    next: (res) => {
      alert('Data Saved Successfully!');
      
      // 1. Reset form fields to empty (IMPORTANT)
      this.currentEntry = {
        entryDate: new Date().toISOString().split('T')[0],
        occasion: '', itemName: '', quantity: 0, unitPrice: 0, vendorName: ''
      };
      
      // 2. Hide modal and refresh table
      this.showModal = false;
      this.loadHistory(); 
    }
  });
}

closeModal() {
  this.showModal = false;
  this.isEditMode = false;
  this.selectedFile = null;
  this.currentEntry = {};
  this.currentEntry = this.initEntry();
   // This clears all fields for the next entry
}

 

 // --- EXPORTS & DOWNLOADS ---
 downloadBill(id: string) {
   // Open the download link in a new tab
   window.open(`/api/decorations/download-bill/${id}`, '_blank');
 }

 export(type: 'pdf' | 'excel') {
   this.decService.exportFile(type, this.startDate, this.endDate);
 }

 private onSuccess(msg: string) {
   alert(msg);
   this.closeModal();
   this.loadHistory();
 }
 // Add this helper to your .ts file
updateRowTotal() {
  this.currentEntry.totalPrice = this.currentEntry.quantity * this.currentEntry.unitPrice;
}

calculateGrandTotal() {
  this.totalExpenditure = this.filteredHistory.reduce((sum, item) => {
    return sum + (item.quantity * item.unitPrice);
  }, 0);
}

getDownloadUrl(id: string): string {
  return this.decService.getBillDownloadUrl(id);
}

// decoration.component.ts

deleteEntry(id: string) {
  if (!id) {
    console.error("Delete failed: No ID provided");
    return;
  }

  if (confirm('Are you sure you want to delete this expenditure?')) {
    this.decService.deleteEntry(id).subscribe({
      next: () => {
        // Refresh the list and update the dashboard stats
        this.loadHistory();
        alert('Record deleted successfully');
      },
      error: (err) => {
        console.error("Delete error:", err);
        alert('Failed to delete the record. Please try again.');
      }
    });
  }
}

}
