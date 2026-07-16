import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { MasterItem, ProvisionEntry, ProvisionService } from '../provision.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EmailService } from '../email.service';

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
  masterInventory: any[] = [];
  programList: any[] = [];
  recentEntries: any[] = [];
  workingRows: any[] = [];
  retryCount: number = 0;
  isSheetOpen = false;
  entryMode: 'PURCHASE' | 'CONSUMPTION' = 'PURCHASE';
  masterSearchTerm = '';
  showModal = false;
  activeItem: any = null;
  isUpdateMode = false;

  readonly PROVISION_LIMIT = 3.0;
  readonly VEGETABLE_LIMIT = 1.0;

  billPreviewUrl: string | null = null;
  isScanning = false;
  isZoomed = false;
  zoomStyle = 'scale(1) translateY(0)';
  focusedRowIndex: number | null = null;
  activeZoomLabel = '';

  modalDate: string = new Date().toISOString().split('T')[0];
  modalProgram: string = '';
  snackbarMessage: string = '';

  historyPage = 1;
  pageSize = 10;
  currentPage: number = 1;
  itemsPerPage: number = 10;
  constructor(
    private provisionService: ProvisionService,
    private snackBar: MatSnackBar,
    private emailService: EmailService
  ) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  // --- Load initial data ---
  loadInitialData(): void {
    this.provisionService.getActiveMasterItems().subscribe({
      next: (data) => {
        this.masterInventory = data.map(item => ({
          ...item,
          availableStock: Number(item.currentStock ?? 0)
        }));
        this.checkAndSendAlerts(this.masterInventory);
      },
      error: () => this.showToast('Failed to load inventory items')
    });

    this.provisionService.getActivePrograms().subscribe(p => this.programList = p);
    this.loadHistory();
  }

  loadHistory(): void {
    this.provisionService.getAll().subscribe(h => {
      this.recentEntries = h.sort((a, b) =>
        new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime()
      );
    });
  }

  // --- Sheet Management ---
  setMode(mode: 'PURCHASE' | 'CONSUMPTION'): void {
    this.entryMode = mode;
    this.isSheetOpen = true;
    if (this.workingRows.length === 0) {
      this.addNewRow();
    }
  }

  addNewRow(): void {
    this.workingRows.push({
      itemId: null,
      tempItemName: '',
      itemName: '',
      availableStock: 0,
      pendingQty: 1, // default quantity
      pendingPrice: 0,
      pendingProgram: '',
      isSelected: true
    });
  }

  removeRow(index: number): void {
    this.workingRows.splice(index, 1);
    if (this.workingRows.length === 0) this.isSheetOpen = false;
  }

  // --- Item selection ---
 // --- Item selection ---
 onItemSelect(row: any) {
  // 1. Search using row.itemName (matches your HTML ngModel)
  const selectedItem = this.masterInventory.find(
      i => i.itemName.toLowerCase() === row.itemName?.toLowerCase()
  );
  
  if (selectedItem) {
      row.itemId = selectedItem.id;
      row.itemName = selectedItem.itemName; // Sync exact casing from master
      
      // 2. IMPORTANT: Your HTML uses 'row.remainingQuantity' to show stock
      // We must set this so the "0 kg" text updates
      row.remainingQuantity = Number(selectedItem.availableStock || 0);
      
      // 3. Set default quantity and price
      row.quantity = "1"; 
      row.price = selectedItem.defaultPrice || 0;
      
      row.category = selectedItem.category;
      console.log(`✅ Linked: ${row.itemName} | Stock: ${row.remainingQuantity}`);
  } else {
      // Reset if no match found
      row.remainingQuantity = 0;
  }
}

  // --- Save logic ---
  saveAllSelected(): void {
    // Debug: Check if workingRows actually has data
    console.log('Current working rows:', this.workingRows);
  
    const selectedRows = this.workingRows.filter(row => {
      // Check if the row is selected
      const isSelected = row.isSelected === true;
      
      // Check for quantity in any available field
      const qty = Number(row.pendingQty ?? row.quantity ?? 0);
      
      return isSelected && qty > 0;
    });
  
    if (selectedRows.length === 0) {
      this.showToast('⚠️ Please select at least one item and ensure quantity is greater than zero.');
      return;
    }
  
    // Rest of your logic...
    if (this.entryMode === 'CONSUMPTION') {
      const hasMissingProgram = selectedRows.some(row => !row.pendingProgram && !row.programName);
      if (hasMissingProgram) {
        this.showToast('⚠️ Select a Program for all consumption items');
        return;
      }
    }
  
    const payload = selectedRows.map(row => this.mapToPayload(row));
    this.createNewEntry(payload);
  }
  private mapToPayload(row: any): any {
    return {
      id: this.isUpdateMode ? row.id : undefined,
      itemName: row.itemName || row.tempItemName,
      quantity: String(row.pendingQty ?? row.quantity ?? 0), // fallback for AI scanned rows
      price: row.pendingPrice ?? row.price ?? 0,
      entryDate: this.modalDate,
      programName: this.entryMode === 'PURCHASE' ? 'General Store' : (row.pendingProgram ?? row.programName ?? ''),
      type: row.category ?? 'PROVISION',
      mode: this.entryMode
    };
  }
  

  createNewEntry(payloadArray: ProvisionEntry[]): void {
    this.provisionService.saveBulk(payloadArray).subscribe({
      next: () => {
        this.handleSuccess(`${payloadArray.length} entries saved successfully`);
        this.workingRows = [];
        this.isSheetOpen = false;
      },
      error: () => this.showToast('❌ Error saving data to server')
    });
  }

  // --- Modal & Update ---
  openEntryForm(row: any, existingEntry?: any) {
    if (existingEntry) {
      this.activeItem = { ...existingEntry };
      this.modalProgram = existingEntry.programName;
      this.isUpdateMode = true;
    } else if (row) {
      if (!row.itemId && !row.tempItemName) {
        this.showToast('ℹ️ Please select an item first');
        return;
      }

      this.activeItem = {
        ...row,
        itemName: row.itemName || row.tempItemName,
        quantity: row.pendingQty || 1,
        price: row.pendingPrice || 0
      };
      this.modalProgram = row.pendingProgram || '';
      this.isUpdateMode = false;
    }
    this.showModal = true;
  }

  confirmModalSave() {
    if (!this.activeItem) return;

    if (this.isUpdateMode) {
      this.processEntryAndUpdate();
    } else {
      const row = this.workingRows.find(r =>
        r.itemId === this.activeItem.itemId ||
        r.tempItemName === this.activeItem.itemName
      );
      if (row) {
        row.pendingQty = Number(this.activeItem.quantity) || 1;
        row.pendingPrice = this.activeItem.price;
        row.pendingProgram = this.modalProgram;
        this.showToast('✅ Item updated in grid');
      }
      this.showModal = false;
    }
  }

  processEntryAndUpdate(): void {
    const payload: ProvisionEntry = {
      itemName: this.activeItem.itemName,
      quantity: (Number(this.activeItem.quantity) || 1).toString(),
      price: this.activeItem.price,
      entryDate: this.modalDate,
      programName: this.entryMode === 'PURCHASE' ? 'General Store' : this.modalProgram,
      type: this.activeItem.category || 'PROVISION',
      mode: this.entryMode
    };

    if (this.isUpdateMode && this.activeItem.id) {
      this.provisionService.update(this.activeItem.id, payload).subscribe({
        next: () => this.handleSuccess('✅ Entry updated successfully'),
        error: () => this.showToast('❌ Update failed')
      });
    } else {
      this.createNewEntry([payload]);
    }
  }

  // --- AI Bill Scanning ---
  onBillScan(event: any) {
    const file = event.target.files[0];
    if (!file) return;
  
    // Initial setup
    const reader = new FileReader();
    reader.onload = () => { this.billPreviewUrl = reader.result as string; };
    reader.readAsDataURL(file);
  
    this.isScanning = true;
    this.retryCount = 0; // Reset for new scan
  
    this.provisionService.scanBill(file).subscribe({
      next: (scannedItems: ProvisionEntry[]) => {
        const mappedItems = scannedItems.map(item => {
          const masterMatch = this.masterInventory.find(
            m => m.itemName.toLowerCase() === item.itemName.toLowerCase()
          );
  
          return {
            ...item,
            isSelected: true,
            itemName: masterMatch ? masterMatch.itemName : item.itemName,
            remainingQuantity: masterMatch ? masterMatch.availableStock : 0,
            quantity: item.quantity || "1", 
            pendingQty: Number(item.quantity) || 1,
            price: item.price || (masterMatch ? masterMatch.defaultPrice : 0),
            pendingPrice: item.price || (masterMatch ? masterMatch.defaultPrice : 0),
            entryDate: new Date().toISOString().split('T')[0],
            mode: 'PURCHASE',
            programName: 'General Store'
          };
        });
  
        this.workingRows = [...mappedItems, ...this.workingRows];
        this.isScanning = false;
        this.retryCount = 0; // Success, clear retry
        this.showToast(`✅ ${scannedItems.length} items extracted from bill`);
        
        if (mappedItems.length > 0) {
            setTimeout(() => this.focusBillArea(0, mappedItems[0].itemName), 100);
        }
      },
      error: (err) => {
        console.error('Scanning Error:', err);
        this.isScanning = false;
        this.retryCount = 0; // Reset on final error
        this.showToast('❌ AI failed after multiple attempts. Please check image clarity.');
      }
    });
  }

  focusBillArea(index: number, itemName: string) {
    this.focusedRowIndex = index;
    this.activeZoomLabel = itemName || `Item ${index + 1}`;
    const verticalShift = index * 12;
    this.zoomStyle = `scale(2.2) translateY(-${verticalShift}%)`;
  }

  

  // --- Helpers ---
  showToast(msg: string): void {
    this.snackBar.open(msg, 'OK', {
      duration: 3000,
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
      panelClass: ['professional-snackbar']
    });
  }

  handleSuccess(msg: string): void {
    this.showToast(msg);
    this.showModal = false;

    this.provisionService.getActiveMasterItems().subscribe(data => {
      this.masterInventory = data.map(item => ({
        ...item,
        availableStock: Number(item.currentStock ?? 0)
      }));
      this.checkAndSendAlerts(this.masterInventory);
    });

    this.loadHistory();
  }

  checkAndSendAlerts(items: any[]): void {
    items.forEach(item => {
      const stock = Number(item.currentStock || item.availableStock);
      const category = (item.category || '').toLowerCase();
      let shouldNotify = false;

      if (category.includes('vegetable')) {
        if (stock < this.VEGETABLE_LIMIT) shouldNotify = true;
      } else {
        if (stock < this.PROVISION_LIMIT) shouldNotify = true;
      }

      if (shouldNotify) this.triggerEmail(item, stock);
    });
  }

  private triggerEmail(item: any, currentStock: number): void {
    const payload = {
      itemName: item.itemName,
      category: item.category || 'Provisions',
      currentStock,
      unit: 'Kg'
    };

    this.emailService.sendLowStockAlert(payload).subscribe({
      next: () => this.showToast(`📧 Alert sent: ${item.itemName} is low!`),
      error: err => console.error('Email failed:', err)
    });
  }
  



  closeSheet() { this.isSheetOpen = false; }
  toggleAll(event: any) { 
    const checked = event.target.checked; 
    this.workingRows.forEach(r => r.isSelected = checked); 
  }
  resetZoom() { this.zoomStyle = 'scale(1) translateY(0)'; this.focusedRowIndex = null; }
  

  get paginatedEntries() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.recentEntries.slice(startIndex, startIndex + this.itemsPerPage);
  }
  
  // Total pages calculation
  get totalPages() {
    return Math.ceil(this.recentEntries.length / this.itemsPerPage);
  }
  
  // Change page method
  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }







}



