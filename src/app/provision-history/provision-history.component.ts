import { CommonModule } from '@angular/common';
import {  Component, OnInit  } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ProvisionEntry, ProvisionService } from '../provision.service';
import {  ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { NgChartsModule } from 'ng2-charts';



import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Program {
  id: string;
  programName: string;
}


@Component({
  selector: 'app-provision-history',
  standalone: true,
  imports: [CommonModule, FormsModule, NgChartsModule],
  templateUrl: './provision-history.component.html',
  styleUrl: './provision-history.component.css'
})
export class ProvisionHistoryComponent implements OnInit {
  programs: any[] = [];
  selectedProgram: string = '';
  fromDate: string = '';
  toDate: string = '';
  
  historyRecords: ProvisionEntry[] = [];
  totalAmount: number = 0;
  ProvisionTotal: number = 0;
  vegTotal: number = 0;
  isLoading: boolean = false;

  // Modern Bar Chart Configuration
  public barChartType: ChartType = 'bar';
  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
    { data: [], label: 'Provisions', backgroundColor: '#f59e0b', borderRadius: 4, barPercentage: 0.5, categoryPercentage: 0.6 },
      { data: [], label: 'Vegetables', backgroundColor: '#10b981', borderRadius: 4, barPercentage: 0.5, categoryPercentage: 0.6 }
    ]
  };

  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' }
    },
    scales: {
      x: { stacked: false }, // Side-by-side
      y: { beginAtZero: true }
      
    }
  };

  constructor(private provisionService: ProvisionService) { }

  ngOnInit(): void {
    this.loadPrograms();
    this.setDefaultDates();
  }

  loadPrograms() {
    this.provisionService.getActivePrograms().subscribe(data => this.programs = data);
  }

  setDefaultDates() {
    const today = new Date();
    this.toDate = today.toISOString().split('T')[0];
    const prev = new Date();
    prev.setDate(today.getDate() - 30);
    this.fromDate = prev.toISOString().split('T')[0];
  }

  searchHistory() {
    if (!this.selectedProgram) return alert('Select a program');
    this.isLoading = true;
    
    this.provisionService.search(this.selectedProgram, this.fromDate, this.toDate).subscribe({
      next: (data) => {
        this.historyRecords = data;
        this.calculateMetrics(data);
        this.updateChart(data);
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  calculateMetrics(records: ProvisionEntry[]) {
    // Reset totals before calculation
    this.totalAmount = 0;
    this.ProvisionTotal = 0;
    this.vegTotal = 0;
  
    records.forEach(r => {
      const cost = Number(r.price) || 0;
      this.totalAmount += cost;
  
      // Check type for sub-totals
      const type = r.type?.toUpperCase();
      if (type === 'KITCHEN' || type === 'PROVISION') {
        this.ProvisionTotal += cost;
      } else if (type === 'VEGETABLE') {
        this.vegTotal += cost;
      }
    });
  }

  updateChart(records: ProvisionEntry[]) {
    const dailyData: { [key: string]: { kitchen: number, veg: number } } = {};

    records.forEach(r => {
      const date = r.entryDate.toString();
      if (!dailyData[date]) dailyData[date] = { kitchen: 0, veg: 0 };
      
      if (r.type === 'kitchen' || r.type === 'PROVISION') {
        dailyData[date].kitchen += (Number(r.price) || 0);
      } else {
        dailyData[date].veg += (Number(r.price) || 0);
      }
    });

    const labels = Object.keys(dailyData).sort();
    
    this.barChartData = {
      labels,
      datasets: [
        { 
          data: labels.map(l => dailyData[l].kitchen), 
          label: 'Provisions (₹)', 
          backgroundColor: '#f59e0b',
          borderRadius: 4,
          barPercentage: 0.4,
          categoryPercentage: 0.5
        },
        { 
          data: labels.map(l => dailyData[l].veg), 
          label: 'Vegetables (₹)', 
          backgroundColor: '#10b981',
          borderRadius: 4,
          barPercentage: 0.4,
          categoryPercentage: 0.5
        }
      ]
    };
  }

  // --- Export Functionality ---
  
  exportExcel() {
    const exportData = this.historyRecords.map(r => ({
      Date: r.entryDate,
      Item: r.itemName,
      Quantity: r.quantity,
      Price: r.price,
      Category: r.type,
      Program: r.programName
    }));

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory Report');
    XLSX.writeFile(wb, `Report_${this.selectedProgram}_${this.fromDate}.xlsx`);
  }
  exportPDF() {
    const doc = new jsPDF();
    
    // 1. Header & Title
    doc.setFontSize(18);
    doc.setTextColor(37, 99, 235); // Blue color
    doc.text('Provision History Report', 14, 20);
    
    // 2. Sub-header (Program and Date details)
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Program: ${this.selectedProgram}`, 14, 28);
    doc.text(`Date Range: ${this.fromDate} to ${this.toDate}`, 14, 34);
  
    // 3. Prepare Table Data
    const body = this.historyRecords.map(r => [
      r.entryDate,
      r.itemName,
      r.quantity,
      `Rs. ${Number(r.price).toFixed(2)}`,
      r.type
    ]);
  
    // 4. Generate Table with Footer
    autoTable(doc, {
      startY: 40,
      head: [['Date', 'Item Name', 'Qty', 'Price', 'Type']],
      body: body,
      foot: [[
        '', // Date column empty
        'TOTAL SUMMARY', // Item Name column
        '', // Qty column empty
        `Rs. ${this.totalAmount.toFixed(2)}`, // Total Price
        ''  // Type column empty
      ]],
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], fontStyle: 'bold' },
      footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
      styles: { fontSize: 10 }
    });
  
    // 5. Add a separate Summary Box at the bottom if needed
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.text(`Provisions Total: Rs. ${this.ProvisionTotal.toFixed(2)}`, 14, finalY);
    doc.text(`Vegetables Total: Rs. ${this.vegTotal.toFixed(2)}`, 14, finalY + 7);
    doc.setFontSize(13);
    doc.text(`Grand Total: Rs. ${this.totalAmount.toFixed(2)}`, 14, finalY + 16);
  
    // 6. Save the File
    doc.save(`History_${this.selectedProgram}_Report.pdf`);
  }

  // --- Delete Functionality ---

  bulkDelete() {
    const count = this.historyRecords.length;
    if (confirm(`Are you sure you want to delete ALL ${count} records shown below? This cannot be undone.`)) {
      // Note: You will need to implement this endpoint in your Java backend
      alert('Bulk delete triggered. (Ensure backend deleteMapping is ready)');
      // Example call:
      // this.provisionService.deleteRange(this.selectedProgram, this.fromDate, this.toDate).subscribe(...)
    }
  }

  deleteEntry(id: string | undefined) {
    if (id && confirm('Delete this specific entry?')) {
      this.provisionService.deleteProvision(id).subscribe(() => {
        this.searchHistory(); // Refresh list
      });
    }
  }

  resetSearch() {
    this.historyRecords = [];
    this.totalAmount = 0;
    this.ProvisionTotal = 0;
    this.vegTotal = 0;
    this.selectedProgram = '';
    this.setDefaultDates();
  }

}
