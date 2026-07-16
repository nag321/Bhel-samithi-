import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { BreakfastService } from '../breakfast.service';
import { Chart, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';
import { School, SchoolService } from '../school.service';
Chart.register(...registerables);
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('costChart') costChart!: ElementRef;

  allData: any[] = [];
  filteredData: any[] = [];
  schools: School[] = [];
  isMonthlyView: boolean = false;
  // REQUIREMENT: Set Vemukunta Govt School as the default selection
  selectedSchool: string = 'Vemukunta Govt School'; 
  searchTerm: string = '';
  private chartInstance: Chart | undefined;

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;

  stats = { 
    students: 0, 
    cost: 0, 
    menu: 'None', 
    avgCostPerStudent: 0, 
    todayDate: new Date() 
  };

  constructor(
    private service: BreakfastService,
    private schoolService: SchoolService
  ) {}

  ngOnInit() {
    this.loadInitialData();
  }

  ngAfterViewInit() {
    // Initial chart render after view is ready
    if (this.allData.length > 0) {
      this.initBarChart();
    }
  }

  loadInitialData() {
    // 1. Load Schools first to ensure dropdown is ready
    this.schoolService.getSchools().subscribe(schools => {
      this.schools = schools;
      
      // 2. Load Breakfast Consumption Data
      this.service.getAll().subscribe({
        next: (data) => {
          if (data && data.length > 0) {
            this.allData = data;
            // Triggers filter with the default school
            this.onFilterChange(); 
          }
        },
        error: (err) => console.error('Error loading dashboard data:', err)
      });
    });
  }

  onFilterChange() {
    // Logic to separate Program filtering from School filtering
    this.filteredData = this.allData.filter(item => {
      // REQUIREMENT: Filter by schoolName property
      const matchesSchool = this.selectedSchool === 'ALL' || item.schoolName === this.selectedSchool;
      
      const search = this.searchTerm.toLowerCase();
      const matchesSearch = 
        (item.itemName && item.itemName.toLowerCase().includes(search)) ||
        (item.schoolName && item.schoolName.toLowerCase().includes(search)) ||
        (item.programName && item.programName.toLowerCase().includes(search)) ||
        (item.entryDate && item.entryDate.includes(search));

      return matchesSchool && matchesSearch;
    }).sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());

    this.updateStats();
    this.updatePagination();
    
    // Ensure the chart updates after the data filter is applied
    setTimeout(() => this.initBarChart(), 0);
  }

  updateStats() {
    if (this.filteredData.length > 0) {
      // Stats reflect the most recent entry for the selected filter
      const latest = this.filteredData[0];
      this.stats = {
        students: latest.totalStudents || 0,
        cost: latest.totalPrice || 0,
        menu: latest.itemName || 'Not Set',
        avgCostPerStudent: latest.totalStudents > 0 ? (latest.totalPrice / latest.totalStudents) : 0,
        todayDate: new Date(latest.entryDate)
      };
    } else {
      this.stats = { students: 0, cost: 0, menu: 'N/A', avgCostPerStudent: 0, todayDate: new Date() };
    }
  }

  initBarChart() {
    if (!this.costChart || !this.costChart.nativeElement) return;
  
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }
  
    let labels: string[] = [];
    let values: number[] = [];
  
    if (this.selectedSchool === 'ALL') {
      // OVERVIEW: Show total spending per school
      labels = this.schools.map(s => s.schoolName);
      values = this.schools.map(s => {
        return this.allData
          .filter(d => d.schoolName === s.schoolName)
          .reduce((sum, curr) => sum + (Number(curr.totalPrice) || 0), 0);
      });
    } else {
      // SCHOOL VIEW: Show history for the specific selected school
      const schoolEntries = [...this.filteredData].slice(0, 7).reverse();
      labels = schoolEntries.map(d => d.entryDate);
      values = schoolEntries.map(d => Number(d.totalPrice) || 0);
    }
  
    const ctx = this.costChart.nativeElement.getContext('2d');
    
    this.chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: this.selectedSchool === 'ALL' ? 'Total Expenditure per Center' : `Expenditure Trend: ${this.selectedSchool}`,
          data: values,
          backgroundColor: '#6366f1', 
          borderColor: '#4f46e5',
          borderWidth: 1,
          borderRadius: 4,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: this.selectedSchool === 'ALL' }
        },
        scales: {
          y: { 
            beginAtZero: true,
            ticks: { callback: (value) => '₹' + value }
          }
        }
      }
    });
  }

  // --- Helpers & UI Handlers ---
  
  get paginatedData() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredData.slice(start, start + this.pageSize);
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = 1;
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  applyFilters() {
    this.onFilterChange();
  }

  onSchoolChange() {
    this.currentPage = 1;
    this.onFilterChange();
  }


 
  
  // Helper function to group data by month
  groupByMonth(data: any[]) {
    const groups = data.reduce((acc, item) => {
      const date = new Date(item.entryDate);
      const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
      if (!acc[monthYear]) {
        acc[monthYear] = { 
          entryDate: monthYear, 
          totalPrice: 0, 
          totalStudents: 0, 
          schoolName: item.schoolName,
          isGrouped: true 
        };
      }
      acc[monthYear].totalPrice += Number(item.totalPrice) || 0;
      acc[monthYear].totalStudents += Number(item.totalStudents) || 0;
      return acc;
    }, {});
    return Object.values(groups);
  }
  
  toggleView() {
    this.isMonthlyView = !this.isMonthlyView;
    this.onFilterChange();
  }
}
