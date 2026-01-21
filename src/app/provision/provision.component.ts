import { Component, ElementRef, ViewChild } from '@angular/core';
import { MasterItem, ProvisionEntry, ProvisionService } from '../provision.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { HttpClient } from '@angular/common/http';

Chart.register(...registerables);
@Component({
  selector: 'app-provision',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
  ],
  templateUrl: './provision.component.html',
  styleUrl: './provision.component.css'
})
export class ProvisionComponent { 
  @ViewChild('spendingChart') spendingChart!: ElementRef;

  kitchenItemsList: any[] = [];
  vegetableItemsList: any[] = [];
  programList: any[] = [];
  entryMode: 'CONSUMPTION' | 'PURCHASE' = 'PURCHASE';

  kitchenSearchTerm = '';
  vegSearchTerm = '';
  entryDate = new Date().toISOString().split('T')[0];
  selectedProgram = '';
  totalActivePrice: number = 0;
  allKitchenSelected = true;
  allVegSelected = true;
  currentSummary: any = { totalSpent: 0, consumptionRecords: 0 };

  chart: any;

  constructor(private provisionService: ProvisionService,private http: HttpClient) { }

  ngOnInit(): void {
    this.loadMasterItems();
    this.loadPrograms();
    this.refreshSummary();
  }

  ngAfterViewInit() {
    this.initChart();
  }

  // --- Chart Logic ---
  initChart() {
    const ctx = this.spendingChart.nativeElement.getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [{
          label: 'Spending',
          data: [0, 0, 0, 0],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { callback: (val) => '₹' + val } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  updateChart(data: any) {
    if (this.chart) {
      // Logic to spread total monthly spent across weeks for visualization
      this.chart.data.datasets[0].data = [
        data.totalSpent * 0.25, data.totalSpent * 0.15,
        data.totalSpent * 0.35, data.totalSpent * 0.25
      ];
      this.chart.update();
    }
  }

  // --- Data Loading ---
  loadMasterItems() {
    this.provisionService.getActiveMasterItems().subscribe({
      next: (data: any[]) => {
        const mapper = (item: any) => ({
          itemName: item.itemName,
          quantity: 0, // Keep as number for easier calculation
          availableStock: item.currentStock ?? 0,
          price: item.defaultPrice ?? 0, // This is the Weighted Average price from Backend
          enabled: false,
          category: item.category
        });
        this.kitchenItemsList = data.filter(i => i.category === 'PROVISION').map(mapper);
        this.vegetableItemsList = data.filter(i => i.category === 'VEGETABLE').map(mapper);
        this.calculateActiveTotal();
      }
    });
  }

  loadPrograms() {
    this.provisionService.getActivePrograms().subscribe(data => this.programList = data);
  }

  refreshSummary() {
    const date = new Date();
    this.provisionService.getMonthlySummary(date.getMonth() + 1, date.getFullYear()).subscribe({
      next: (data) => {
        this.currentSummary = data;
        this.updateChart(data);
      }
    });
  }

  // --- Calculations ---
  getRowSubtotal(item: any): number {
    // Both modes now use item.price because it holds the master price (Weighted Average)
    return (item.quantity || 0) * (item.price || 0);
  }

  calculateActiveTotal() {
    const kTotal = this.kitchenItemsList
      .filter(i => i.enabled)
      .reduce((sum, i) => sum + this.getRowSubtotal(i), 0);

    const vTotal = this.vegetableItemsList
      .filter(i => i.enabled)
      .reduce((sum, i) => sum + this.getRowSubtotal(i), 0);

    this.totalActivePrice = kTotal + vTotal;
  }

  updateQty(item: any, change: number) {
    let newQty = (item.quantity || 0) + change;

    if (this.entryMode === 'CONSUMPTION' && newQty > item.availableStock) {
      alert(`Insufficient Stock! Only ${item.availableStock}kg available.`);
      return;
    }

    item.quantity = Math.max(0, newQty);
    item.enabled = item.quantity > 0;
    this.calculateActiveTotal();
  }

  // --- Submission ---
  submitAllProvisions(): void {
    // 1. Filter only selected items with quantity
    // We include items that have an 'id' (meaning they are being edited) 
    // or brand new items that are enabled.
    const itemsToSubmit = [...this.kitchenItemsList, ...this.vegetableItemsList]
      .filter(i => i.enabled && i.quantity > 0);
  
    if (itemsToSubmit.length === 0 || !this.selectedProgram) {
      alert('Please select items and a program.');
      return;
    }
  
    // 2. Map to the DTO format (Including ID for the update/delta scenario)
    const payload = itemsToSubmit.map(item => ({
      id: item.id || null,               // IMPORTANT: Sends ID if in Edit Mode, else null
      itemName: item.itemName,
      quantity: item.quantity.toString(), 
      price: item.price,                 
      entryDate: this.entryDate,
      programName: this.selectedProgram,
      type: item.category,               
      mode: this.entryMode
    }));
  
    // 3. Call the service (Using the save-batch endpoint)
    this.provisionService.saveBulk(payload).subscribe({
      next: () => {
        alert(`${this.entryMode} successfully processed!`);
        
        // Reset UI States
        this.totalActivePrice = 0;
        this.selectedProgram = '';
        
        // Clear Edit flags on the local list
        [...this.kitchenItemsList, ...this.vegetableItemsList].forEach(i => {
          i.enabled = false;
          i.isEditing = false;
          i.id = null; // Clear ID so next entry isn't treated as an update
        });
  
        this.loadMasterItems(); // Refresh quantities from Master table
        this.refreshSummary();  // Update the spending chart
      },
      error: (err: any) => {
        console.error('Save failed:', err);
        alert('Error saving transaction: ' + (err.error?.message || err.message));
      }
    });
  }

  // --- Getters & Helpers ---
  get filteredKitchen() { 
    return this.kitchenItemsList.filter(i => i.itemName.toLowerCase().includes(this.kitchenSearchTerm.toLowerCase())); 
  }
  
  get filteredVeg() { 
    return this.vegetableItemsList.filter(i => i.itemName.toLowerCase().includes(this.vegSearchTerm.toLowerCase())); 
  }

  toggleAllKitchen() { 
    this.kitchenItemsList.forEach(i => i.enabled = this.allKitchenSelected); 
    this.calculateActiveTotal(); 
  }

  toggleAllVeg() { 
    this.vegetableItemsList.forEach(i => i.enabled = this.allVegSelected); 
    this.calculateActiveTotal(); 
  }



  enableEditMode(item: any) {
    const encodedName = encodeURIComponent(item.itemName);
    const url = `http://localhost:8080/api/provisions/latest/${encodedName}`;
  
    this.http.get<any>(url).subscribe({
      next: (lastEntry) => {
        if (lastEntry) {
          item.enabled = true;
          item.isEditing = true;
          item.id = lastEntry.id; 
          item.quantity = lastEntry.quantity;
          item.price = lastEntry.price;
          
          this.entryDate = lastEntry.entryDate;
          this.selectedProgram = lastEntry.programName;
          
          this.calculateActiveTotal();
        } else {
          alert("Found record, but data is empty.");
        }
      },
      error: (err) => {
        console.error("Fetch error:", err);
        if (err.status === 403 || err.status === 401) {
          alert("Session expired or Unauthorized access.");
        } else {
          alert(`No previous entry found for "${item.itemName}". Ensure the name matches exactly.`);
        }
      }
    });
  }
}



