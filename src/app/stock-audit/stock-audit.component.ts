import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-stock-audit',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './stock-audit.component.html',
  styleUrl: './stock-audit.component.css'
})
export class StockAuditComponent {
  auditLogs: any[] = [];
  isLoading = true;
  searchTerm: string = '';
  selectedReason: string = '';
  selectedDate: string = '';
  stats = { addedToday: 0, usedToday: 0 };
  currentPage: number = 1;
  pageSize: number = 10;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadLogs();
    this.loadComparisonStats();
  }

  loadLogs() {
    this.isLoading = true;
    this.http.get<any[]>('http://localhost:8080/api/audit-logs').subscribe({
      next: (data) => {
        // Sort logs by timestamp descending (newest first)
        this.auditLogs = data.sort((a, b) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error fetching logs", err);
        this.isLoading = false;
      }
    });
  }

  loadComparisonStats() {
    this.http.get<any>('http://localhost:8080/api/audit-logs/comparison').subscribe({
      next: (data) => this.stats = data,
      error: () => console.warn("Could not load stats")
    });
  }

  formatReason(reason: string): string {
    if (!reason) return '';
    return reason.replace(/_/g, ' ');
  }

  get filteredLogs() {
    return this.auditLogs.filter(log => {
      const matchesItem = log.itemName.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesReason = this.selectedReason ? log.reason === this.selectedReason : true;
      const matchesDate = this.selectedDate ? log.timestamp.startsWith(this.selectedDate) : true;
      return matchesItem && matchesReason && matchesDate;
    });
  }

  get totalPages(): number {
    return Math.ceil(this.filteredLogs.length / this.pageSize) || 1;
  }

  get pagedLogs() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredLogs.slice(startIndex, startIndex + this.pageSize);
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }


  exportToPDF() {
    const doc = new jsPDF();
  
    // 1. Add Title & Header Information
    doc.setFontSize(18);
    doc.text('Stock Audit Trail Report', 14, 20);
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`BHEL Samithi Management System`, 14, 35);
  
    // 2. Prepare Data for Table
    const head = [['Date & Time', 'Item Name', 'Activity', 'Change (kg)', 'Balance (kg)']];
    const data = this.filteredLogs.map(log => [
      new Date(log.timestamp).toLocaleString(),
      log.itemName,
      this.formatReason(log.reason).toUpperCase(),
      log.quantityChanged > 0 ? `+${log.quantityChanged}` : log.quantityChanged,
      log.resultingBalance
    ]);
  
    // 3. Generate Table
    autoTable(doc, {
      startY: 45,
      head: head,
      body: data,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235], textColor: 255 }, // Match your primary blue
      columnStyles: {
        3: { halign: 'right' },
        4: { halign: 'right' }
      },
      didParseCell: (data) => {
        // Color coding the "Change" column
        if (data.section === 'body' && data.column.index === 3) {
          const val = parseFloat(data.cell.text[0]);
          if (val > 0) data.cell.styles.textColor = [16, 185, 129]; // Success Green
          if (val < 0) data.cell.styles.textColor = [239, 68, 68];   // Danger Red
        }
      }
    });
  
    // 4. Save the PDF
    doc.save(`Stock_Audit_${new Date().toISOString().split('T')[0]}.pdf`);
  }





}
