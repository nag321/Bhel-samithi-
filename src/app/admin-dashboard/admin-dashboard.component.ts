import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { BreakfastService } from '../breakfast.service';
import { Chart, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';
Chart.register(...registerables);
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  @ViewChild('costChart') costChart!: ElementRef;
  
  
  
  private chartInstance: Chart | undefined; // 3. Reference to destroy old chart
  allData: any[] = [];
  filteredData: any[] = [];
  searchTerm: string = '';
  
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;

  stats = { students: 0, cost: 0, menu: 'None' };

  constructor(private service: BreakfastService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.service.getAll().subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.allData = data;
          this.applyFilters();
          
          const latest = data[data.length - 1];
          this.stats = {
            students: latest.totalStudents || 0,
            cost: latest.totalPrice || 0,
            menu: latest.itemName || 'Not Set'
          };
          
          // 4. Use a tiny delay to ensure the ViewChild is ready
          setTimeout(() => this.initChart(data), 0);
        }
      }
    });
  }

  applyFilters() {
    this.filteredData = this.allData.filter(item => 
      item.itemName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      item.entryDate.includes(this.searchTerm)
    ).reverse();

    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = 1;
  }

  get paginatedData() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredData.slice(start, start + this.pageSize);
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  initChart(data: any[]) {
    // 5. IMPORTANT: Destroy previous chart if it exists
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    const recent = data.slice(-7);
    const ctx = this.costChart.nativeElement.getContext('2d');
    
    this.chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: recent.map(d => d.entryDate),
        datasets: [{
          label: 'Expenditure',
          data: recent.map(d => d.totalPrice),
          borderColor: '#003366',
          backgroundColor: 'rgba(0, 51, 102, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointHoverRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => {
                const item = recent[context.dataIndex];
                return [
                  `Cost: ₹${item.totalPrice}`,
                  `Menu: ${item.itemName}`,
                  `Students: ${item.totalStudents}`
                ];
              }
            }
          }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
          x: { grid: { display: false } }
        }
      }
    });
  }
}
