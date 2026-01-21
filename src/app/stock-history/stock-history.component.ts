import { Component, Input } from '@angular/core';
import { StockHistoryDTO, StockHistoryService } from '../stock-history.service';
import { CommonModule, DecimalPipe } from '@angular/common';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import * as XLSX from 'xlsx';
@Component({
  selector: 'app-stock-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-history.component.html',
  styleUrl: './stock-history.component.css',
  providers: [DatePipe, DecimalPipe]
})
export class StockHistoryComponent {
  itemId: string | null = null;
  itemName: string | null = null;
  historyLogs: StockHistoryDTO[] = [];
  loading = true;
  p: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 1;

  constructor(
    private route: ActivatedRoute,
    private historyService: StockHistoryService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.itemId = params.get('id');
      this.itemName = params.get('name');
      if (this.itemId) {
        this.fetchData();
      }
    });
  }

  fetchData() {
    this.loading = true;
    this.historyService.getHistoryByItem(this.itemId!).subscribe({
      next: (data) => {
        this.historyLogs = data;
        this.calculatePagination();
        this.loading = false;
      },
      error: (err) => {
        console.error('Fetch error:', err);
        this.loading = false;
      }
    });
  }

  calculatePagination() {
    this.totalPages = Math.ceil(this.historyLogs.length / this.itemsPerPage) || 1;
  }

  loadHistory() {
    this.fetchData();
  }

  exportToPDF() {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Inventory History: ${this.itemName}`, 14, 15);
    
    const rows = this.historyLogs.map(log => [
      this.datePipe.transform(log.timestamp, 'medium') || '',
      log.transactionType.replace('_', ' '),
      (log.quantityChanged > 0 ? '+' : '') + log.quantityChanged,
      `Rs. ${log.priceAtTime.toFixed(2)}`
    ]);

    autoTable(doc, {
      head: [['Date', 'Activity', 'Qty', 'Price']],
      body: rows,
      startY: 25,
      styles: { fontSize: 10 }
    });

    doc.save(`${this.itemName}_History.pdf`);
  }

  exportToExcel() {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.historyLogs);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Stock History');
    XLSX.writeFile(wb, `${this.itemName}_History.xlsx`);
  }

  get paginatedLogs() {
    const start = (this.p - 1) * this.itemsPerPage;
    return this.historyLogs.slice(start, start + this.itemsPerPage);
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.p = page;
    }
  }

  // --- NEW LOGIC FOR ACCURATE CALCULATIONS ---

  get totalTransactions(): number { 
    return this.historyLogs.length; 
  }

  get totalQtyAdded(): number {
    return this.historyLogs
      .filter(log => log.quantityChanged > 0)
      .reduce((sum, log) => sum + log.quantityChanged, 0);
  }

  // Calculates the actual money spent on all "Stock In" entries
  get totalInvestment(): number {
    return this.historyLogs
      .filter(log => log.quantityChanged > 0)
      .reduce((sum, log) => sum + (log.quantityChanged * log.priceAtTime), 0);
  }

  // Divides total money spent by total qty to get the correct average
  get weightedAveragePrice(): number {
    const totalQty = this.totalQtyAdded;
    return totalQty > 0 ? this.totalInvestment / totalQty : 0;
  }
}
