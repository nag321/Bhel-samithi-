import { Component, OnInit } from '@angular/core';
import { BreakfastEntry, BreakfastService, IngredientItem } from '../breakfast.service';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-breakfast',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    
  ],
  templateUrl: './breakfast.component.html',
  styleUrl: './breakfast.component.css'
})
export class BreakfastComponent implements OnInit {


  breakfastList: BreakfastEntry[] = [];
  programList: any[] = [];
  breakfastNamesFromDB: any[] = [];

  // UI State
  showIngredientPopup = false;
  searchText: string = '';
  reportStartDate: string = '';
  reportEndDate: string = '';
  filteredTotalCost: number = 0;
  vegSubTotal: number = 0;
  provSubTotal: number = 0;

  // Pagination
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;
  isEditMode: boolean = false;
  // Form
  newEntry: BreakfastEntry = this.initEntry();
  vegetables: IngredientItem[] = [];
  provisions: IngredientItem[] = [];
  popupSearchText: string = '';
  currentMonthTotal = 0;
  monthlyReport: any;
currentMonthName: string = '';
currentYear: number = new Date().getFullYear();
showModal: boolean = false;
  selectedEntry: any = null;

currentEntry: any = {
  itemName: '',
  totalPrice: 0,
  entryDate: '',
  programId: '',
  totalStudents: 0,
  ingredients: []
};

  constructor(private breakfastService: BreakfastService) {}

  ngOnInit(): void {
    this.refreshHistory();
    this.loadMasters();
    this.loadMonthlyStats();
    this.fetchExpenditure();
  }

  initEntry(): BreakfastEntry {
    return {
      itemName: '',
      totalPrice: 0,
      entryDate: new Date().toISOString().split('T')[0],
      programId: '',
      totalStudents: 0,
      ingredients: []
    };
  }

  loadMasters() {
    // 1. Fetch Programs
    this.breakfastService.getPrograms().subscribe({
      next: (data) => this.programList = data,
      error: (err) => console.error('Programs failed to load', err)
    });

    // 2. Fetch Menu Names
    this.breakfastService.getMasterBreakfastNames().subscribe({
      next: (data) => this.breakfastNamesFromDB = data,
      error: (err) => console.error('Menu items failed to load', err)
    });

    // 3. Fetch Ingredients
    this.breakfastService.getProvisionsFromBackend().subscribe({
      next: (data) => {
        const mapper = (i: any): IngredientItem => {
          // Fix: Use the defaultPrice directly as unitPrice if it's already averaged by backend
          // or use the logic below if it's total value.
          return {
            name: i.itemName,
            quantity: '0',
            unitPrice: i.defaultPrice || 0, 
            totalStockPrice: i.defaultPrice || 0, // Added to fix ts(2739)
          totalStockWeight: i.currentStock || 0,
            type: i.category || i.type,
            selected: false
          };
        };

        this.vegetables = data
          .filter(i => (i.category || i.type || '').toUpperCase() === 'VEGETABLE')
          .map(mapper);
        this.provisions = data
          .filter(i => (i.category || i.type || '').toUpperCase() === 'PROVISION')
          .map(mapper);
          
        console.log('Ingredients Loaded:', { vegs: this.vegetables.length, provs: this.provisions.length });
      },
      error: (err) => console.error('Ingredients failed to load', err)
    });
  }

  fetchExpenditure() {
    const d = new Date();
    const month = d.getMonth() + 1;
    const year = d.getFullYear();
    
    this.currentMonthName = d.toLocaleString('default', { month: 'long' });
  
    this.breakfastService.getMonthlyExpenditureReport(year, month).subscribe({
      next: (data) => this.monthlyReport = data,
      error: (err) => console.error("Could not load report", err)
    });
  }


  loadMonthlyStats() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1; // JS months are 0-11
  
    this.breakfastService.getMonthlyExpenditureReport(year, month).subscribe({
      next: (report) => {
        this.currentMonthTotal = report.totalSpend;
        console.log('Monthly Records:', report.records);
      },
      error: (err) => console.error('Error fetching report', err)
    });
  }

  // UPDATED: Reliable Popup Control
  openPopup() {
    console.log("Attempting to open popup...");
    // Check if data exists
    if (this.vegetables.length === 0 && this.provisions.length === 0) {
      console.warn("No ingredients loaded yet. Reloading...");
      this.loadMasters();
    }
    this.showIngredientPopup = true;
  }

  closePopup() {
    this.calculateRunningTotal();
    this.showIngredientPopup = false;
  }

  calculateRunningTotal(): number {
    const getSum = (list: any[]) => {
      return list.reduce((sum, item) => {
        if (!item.selected) return sum;
        const qty = typeof item.quantity === 'string'
          ? parseFloat(item.quantity.replace(/[^0-9.]/g, "")) || 0
          : (item.quantity || 0);
        return sum + (qty * (item.unitPrice || 0));
      }, 0);
    };

    this.vegSubTotal = getSum(this.vegetables);
    this.provSubTotal = getSum(this.provisions);

    const total = Number((this.vegSubTotal + this.provSubTotal).toFixed(2));
    this.newEntry.totalPrice = total;
    return total;
  }

  submitIngredients() {
    const activeIngredients = [
      ...this.vegetables.filter(v => v.selected && parseFloat(v.quantity) > 0),
      ...this.provisions.filter(p => p.selected && parseFloat(p.quantity) > 0)
    ];

    if (activeIngredients.length === 0) {
      alert("Please select at least one ingredient and enter its quantity!");
      return;
    }

    const finalPayload: BreakfastEntry = {
      ...this.newEntry,
      totalPrice: this.calculateRunningTotal(),
      ingredients: activeIngredients
    };

    this.breakfastService.create(finalPayload).subscribe({
      next: (res) => {
        alert('✅ Entry Saved and Stock Deducted Successfully!');
        this.refreshHistory(); // Refresh the full list
        this.resetForm();
      },
      error: (err) => {
        console.error(err);
        alert('❌ Failed to save. Check stock levels.');
      }
    });
  }

  resetForm() {
    this.newEntry = this.initEntry();
    this.vegetables.forEach(v => { v.selected = false; v.quantity = '0'; });
    this.provisions.forEach(p => { p.selected = false; p.quantity = '0'; });
    this.vegSubTotal = 0;
    this.provSubTotal = 0;
  }

  refreshHistory() {
    this.breakfastService.getAll().subscribe(data => {
      this.breakfastList = data.sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());
      this.updatePagination();
    });
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.breakfastList.length / this.pageSize);
  }

  get paginatedList() {
    const search = this.searchText.toLowerCase();
    const filtered = this.breakfastList.filter(item =>
      (item.itemName?.toLowerCase() || '').includes(search) ||
      (item.programId?.toLowerCase() || '').includes(search)
    );
    const start = (this.currentPage - 1) * this.pageSize;
    return filtered.slice(start, start + this.pageSize);
  }

  generateReport() {
    if (!this.reportStartDate || !this.reportEndDate) {
      alert("Please select both start and end dates.");
      return;
    }

    this.breakfastService.getFilteredHistory(this.reportStartDate, this.reportEndDate).subscribe({
      next: (data: BreakfastEntry[]) => {
        this.breakfastList = data;
        this.filteredTotalCost = data.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
        this.currentPage = 1;
        this.updatePagination();
      },
      error: (err) => alert('Could not fetch report data.')
    });
  }

  // --- Summary Getters ---
  get totalStudentsCount(): number {
    return this.paginatedList.reduce((sum, entry) => sum + (entry.totalStudents || 0), 0);
  }

  get avgCostPerStudent(): number {
    const totalStudents = this.totalStudentsCount;
    // We use total price of the paginated list or filtered list
    const currentListCost = this.paginatedList.reduce((sum, e) => sum + (e.totalPrice || 0), 0);
    return totalStudents > 0 ? (currentListCost / totalStudents) : 0;
  }

  getFilteredIngredients(list: IngredientItem[]): IngredientItem[] {
    if (!this.popupSearchText) return list;
    const search = this.popupSearchText.toLowerCase();
    return list.filter(item => item.name.toLowerCase().includes(search));
  }

  exportToPDF() {
    const doc = new jsPDF();
    doc.text('BHEL Samithi Breakfast Report', 14, 20);
    autoTable(doc, { html: '#reportTable', startY: 30 });
    doc.save('Report.pdf');
  }

  exportToExcel() {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.breakfastList);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Records');
    XLSX.writeFile(wb, 'Breakfast_Export.xlsx');
  }

  downloadMonthlyPDF() {
    const doc = new jsPDF();
    const title = `Expenditure Report: ${this.currentMonthName} ${this.currentYear}`;
    
    // 1. Add Header
    doc.setFontSize(18);
    doc.text('BHEL Samithi - Breakfast Management', 14, 20);
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(title, 14, 30);
    doc.text(`Total Spend: Rs. ${this.monthlyReport.totalSpend}`, 14, 38);
  
    // 2. Format Table Data
    const tableData = this.monthlyReport.records.map((entry: any) => [
      entry.entryDate,
      entry.itemName,
      entry.programId,
      entry.totalStudents,
      `Rs. ${entry.totalPrice.toFixed(2)}`
    ]);
  
    // 3. Generate Table
    autoTable(doc, {
      startY: 45,
      head: [['Date', 'Item Name', 'Program', 'Students', 'Subtotal']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [30, 41, 59] } // Match your dashboard blue
    });
  
    // 4. Save the file
    doc.save(`Report_${this.currentMonthName}_${this.currentYear}.pdf`);
  }


  editEntry(entry: BreakfastEntry) {
    // 1. Safety check: does the entry have an ID from MongoDB?
    if (!entry || !entry.id) {
      console.error("Cannot edit: Entry ID is missing.");
      alert("Error: This record does not have a valid ID.");
      return;
    }
  
    // 2. Set the Edit Mode
    this.isEditMode = true;
  
    // 3. Clone the entry into your form model
    // We use JSON parse/stringify or spread to ensure it's a deep copy
    this.currentEntry = JSON.parse(JSON.stringify(entry));
  
    // 4. If you use a Modal, open it here
    this.showModal = true;
    
    console.log('Editing Entry ID:', this.currentEntry.id);
  }


 
  }




