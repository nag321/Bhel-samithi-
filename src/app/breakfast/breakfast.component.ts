import { Component, NgZone, OnInit } from '@angular/core';
import { BreakfastEntry, BreakfastService, IngredientItem } from '../breakfast.service';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { School, SchoolService } from '../school.service';
import { NgxPaginationModule } from 'ngx-pagination';
@Component({
  selector: 'app-breakfast',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NgxPaginationModule
    
  ],
  templateUrl: './breakfast.component.html',
  styleUrl: './breakfast.component.css'
})
export class BreakfastComponent implements OnInit {
  // State Properties
  breakfastList: BreakfastEntry[] = [];
  schools: School[] = [];
  programs: any[] = [];
  breakfastNamesFromDB: any[] = [];
  vegetables: any[] = [];
  provisions: any[] = [];
  imagePreview: string | ArrayBuffer | null = null;
  
  // UI & Search
  p: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;
  showIngredientPopup = false;
  popupSearchText: string = '';
  // selectedSchool: string = '';
  // selectedProgram: string = '';
  
  // Totals & Entry
  totalExpenditure: number = 0;
  monthlyExpenditure: number = 0;
  startDate: string = '';
  endDate: string = '';
  vegSubTotal: number = 0;
  provSubTotal: number = 0;
  newEntry: any = this.initEntry();
  selectedSchool: string | undefined;
  selectedProgram: string | undefined;
  // AI Voice State
  isListening = false;
  recognition: any;

  // Snackbar State
  snackbarMessage: string = '';
  showSnackbar: boolean = false;
  todayDay: string = '';
suggestedMenu: string = '';
 
  readonly breakfastTemplates: any = {
    'Suji Rava Upma': ['Oil', 'Ginger', 'Onion', 'Tomato', 'Potato', 'Green Chili', 'Beans', 'Carrot', 'Curry Leaves', 'Coriander', 'Chana Dal', 'Mustard Seeds', 'Urad Dal', 'Suji Rava'],
    'Wheat Rava Upma': ['Oil', 'Ginger', 'Onion', 'Tomato', 'Potato', 'Green Chili', 'Beans', 'Carrot', 'Curry Leaves', 'Coriander', 'Chana Dal', 'Mustard Seeds', 'Urad Dal', 'Wheat Rava'],
    'Bambino Upma': ['Oil', 'Ginger', 'Onion', 'Tomato', 'Potato', 'Green Chili', 'Beans', 'Carrot', 'Curry Leaves', 'Coriander', 'Chana Dal', 'Mustard Seeds', 'Urad Dal', 'Bambino'],
    'Poha': ['Oil', 'Ginger', 'Onion', 'Tomato', 'Potato', 'Green Chili', 'Beans', 'Carrot', 'Curry Leaves', 'Coriander', 'Chana Dal', 'Mustard Seeds', 'Urad Dal', 'Poha'],
    'Rava Pulihora': ['Oil', 'Tamarind', 'Mustard Seeds', 'Green Chili', 'Chana Dal', 'Urad Dal', 'Curry Leaves', 'Turmeric', 'Suji Rava'],
    'Idly': ['Oil', 'Roasted Gram', 'Groundnuts', 'Green Chili', 'Ginger', 'Salt', 'Idly Ravva']
  };

  weeklyMenu = [
    { day: 'Monday', tiffin: 'Suji Rava Upma' },
    { day: 'Tuesday', tiffin: 'Rava Pulihora' },
    { day: 'Wednesday', tiffin: 'Poha' },
    { day: 'Thursday', tiffin: 'Idly' },
    { day: 'Friday', tiffin: 'Wheat Rava Upma' },
    { day: 'Saturday', tiffin: 'Bambino Upma / Biryani' }
  ];

  constructor(
    private breakfastService: BreakfastService, 
    private schoolService: SchoolService,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.loadDefaults();
    this.initializeDates();
    this.loadMasters();
    this.todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  // Find the tiffin name from your weeklyMenu array
  const suggestion = this.weeklyMenu.find(m => m.day === this.todayDay);
  if (suggestion) {
    this.suggestedMenu = suggestion.tiffin;
  }
    this.refreshHistory();
    this.initVoice();
    this.applySmartPrediction();
  }

  initEntry(): any {
    return {
      itemName: '', totalPrice: 0, ingredientsTotal: 0, labourCost: 0, gasCost: 0,
      entryDate: new Date().toISOString().split('T')[0],
      programName: '', schoolName: '', totalStudents: 0, ingredients: []
    };
  }

  // --- VOICE RECOGNITION SETUP ---
  initVoice() {
    const { webkitSpeechRecognition }: any = window;
    if (!webkitSpeechRecognition) return;

    this.recognition = new webkitSpeechRecognition();
    this.recognition.continuous = false; // Set to false to process one command at a time
    this.recognition.lang = 'en-IN';

    this.recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      console.log("Heard:", transcript);
      
      // Wrap in NgZone to ensure the UI (input fields) update instantly
      this.ngZone.run(() => {
        this.processVoiceCommand(transcript);
      });
    };
    
    this.recognition.onend = () => {
      this.ngZone.run(() => { this.isListening = false; });
    };
  }

  toggleVoice() {
    if (this.isListening) {
      this.recognition.stop();
    } else {
      this.recognition.start();
      this.isListening = true;
    }
  }

  processVoiceCommand(text: string) {
    const input = text.toLowerCase();
    let commandUnderstood = false;
  
    // 1. SELECT PROGRAM (Automatic Selection)
    const programMatch = this.programs.find(p => input.includes(p.programName.toLowerCase()));
    if (programMatch) {
      this.selectedProgram = programMatch.programName;
      this.newEntry.programName = programMatch.programName;
      this.onSelectionChange();
      commandUnderstood = true;
    }
  
    // 2. SELECT SCHOOL
    const schoolMatch = this.schools.find(s => input.includes(s.schoolName.toLowerCase()));
    if (schoolMatch) {
      this.selectedSchool = schoolMatch.schoolName;
      this.newEntry.schoolName = schoolMatch.schoolName;
      this.onSelectionChange();
      commandUnderstood = true;
    }
  
    // 3. SELECT MENU ITEM (e.g., "Menu is Poha")
    const menuMatch = this.breakfastNamesFromDB.find(m => input.includes(m.itemName.toLowerCase()));
    if (menuMatch) {
      this.newEntry.itemName = menuMatch.itemName;
      this.openPopup(); 
      commandUnderstood = true;
    }
  
    // 4. NUMERIC FIELDS (Students, Labour, Gas)
    const numbers = input.match(/\d+/g);
    if (numbers) {
      if (input.includes('student')) {
        this.newEntry.totalStudents = parseInt(numbers[0]);
        commandUnderstood = true;
      } 
      if (input.includes('labour') || input.includes('labor')) {
        this.newEntry.labourCost = parseInt(numbers[0]);
        commandUnderstood = true;
      }
      if (input.includes('gas')) {
        this.newEntry.gasCost = parseInt(numbers[0]);
        commandUnderstood = true;
      }
    }
  
    // 5. INGREDIENT ENTRY (Inside Popup)
    const allIngredients = [...this.vegetables, ...this.provisions];
    const ingredientMatch = allIngredients.find(i => input.includes(i.name.toLowerCase()));
    if (ingredientMatch && numbers) {
      ingredientMatch.selected = true;
      ingredientMatch.quantity = numbers[0];
      ingredientMatch.voiceUpdated = true;
      setTimeout(() => ingredientMatch.voiceUpdated = false, 2000);
      commandUnderstood = true;
    }
  
    // 6. SAVE COMMAND
    if (input.includes('save record') || input.includes('submit')) {
      this.submitIngredients();
      commandUnderstood = true;
    }
  
    // PLAY BEEP AND CALCULATE IF UNDERSTOOD
    if (commandUnderstood) {
       // Play the Google-style "Beep"
      this.calculateGrandTotal();
    }
  }

  // --- CALCULATIONS ---
  calculateGrandTotal() {
    const getSum = (list: any[]) => list.reduce((sum, item) => 
      item.selected ? sum + ((parseFloat(item.quantity) || 0) * (item.unitPrice || 0)) : sum, 0);

    this.vegSubTotal = getSum(this.vegetables);
    this.provSubTotal = getSum(this.provisions);
    this.newEntry.ingredientsTotal = Number((this.vegSubTotal + this.provSubTotal).toFixed(2));
    
    const extraLabour = Number(this.newEntry.labourCost) || 0;
    const extraGas = Number(this.newEntry.gasCost) || 0;
    this.newEntry.totalPrice = Number((this.newEntry.ingredientsTotal + extraLabour + extraGas).toFixed(2));
  }

  // --- DATA & FORM METHODS ---
  loadMasters() {
    this.schoolService.getSchools().subscribe(data => this.schools = data);
    this.breakfastService.getPrograms().subscribe(data => this.programs = data);
    this.breakfastService.getMasterBreakfastNames().subscribe(data => this.breakfastNamesFromDB = data);
    this.breakfastService.getProvisionsFromBackend().subscribe(data => {
      const mapped = data.map(i => ({
        name: i.itemName, quantity: '0', unitPrice: i.defaultPrice || 0,
        type: (i.category || '').toUpperCase(), selected: false, voiceUpdated: false
      }));
      this.vegetables = mapped.filter(i => i.type.includes('VEGETABLE'));
      this.provisions = mapped.filter(i => i.type.includes('PROVISION'));
    });
  }

  submitIngredients() {
    this.onSelectionChange();
    this.newEntry.ingredients = [...this.vegetables, ...this.provisions]
      .filter(i => i.selected && parseFloat(i.quantity) > 0);

    if (this.newEntry.ingredients.length === 0) {
      this.triggerSnackbar("❌ Please configure ingredients first.");
      this.speak("Please configure ingredients.");
      return;
    }

    this.breakfastService.create(this.newEntry).subscribe({
      next: () => {
        this.triggerSnackbar("✅ Record Saved Successfully!");
        this.speak("Success. Record saved.");
        this.resetForm();
        this.refreshHistory();
      },
      error: () => this.triggerSnackbar("❌ Save failed.")
    });
  }

  refreshHistory() {
    this.breakfastService.getAll().subscribe(data => {
      this.breakfastList = data.map(e => ({...e, programName: e.programName || e.programId}))
                               .sort((a,b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());
      this.totalExpenditure = this.breakfastList.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
      this.filterByDateRange();
      this.totalPages = Math.ceil(this.breakfastList.length / this.pageSize);
    });
  }

  filterByDateRange() {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    end.setHours(23, 59, 59);
    this.monthlyExpenditure = this.breakfastList
      .filter(entry => {
        const d = new Date(entry.entryDate);
        return d >= start && d <= end;
      })
      .reduce((acc, curr) => acc + (curr.totalPrice || 0), 0);
  }

  initializeDates() {
    const now = new Date();
    this.startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    this.endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
  }

  onSelectionChange() {
    this.newEntry.programName = this.selectedProgram;
    this.newEntry.schoolName = this.selectedSchool;
    this.newEntry.programId = this.selectedProgram;
  }

  resetForm() {
    this.newEntry = this.initEntry();
    this.selectedProgram = ''; this.selectedSchool = '';
    [...this.vegetables, ...this.provisions].forEach(i => { i.selected = false; i.quantity = '0'; });
    this.calculateGrandTotal();
  }

  openPopup() {
    if (!this.newEntry.itemName) {
      this.triggerSnackbar("⚠️ Select a Menu Item first!");
      return;
    }
    const template = this.breakfastTemplates[this.newEntry.itemName] || [];
    [...this.vegetables, ...this.provisions].forEach(item => {
      item.selected = template.includes(item.name);
    });
    this.showIngredientPopup = true;
    this.calculateGrandTotal();
  }

  closePopup() { this.showIngredientPopup = false; }

  getSmartFilteredIngredients(list: any[]) {
    return list.filter(item => 
      item.selected || 
      (this.newEntry.itemName && (this.breakfastTemplates[this.newEntry.itemName] || []).includes(item.name)) || 
      (this.popupSearchText && item.name.toLowerCase().includes(this.popupSearchText.toLowerCase()))
    );
  }

  triggerSnackbar(msg: string) {
    this.snackbarMessage = msg;
    this.showSnackbar = true;
    setTimeout(() => this.showSnackbar = false, 3000);
  }

  speak(text: string) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    window.speechSynthesis.speak(utterance);
  }

  exportToPDF() {
    const doc = new jsPDF();
    const head = [['Date', 'Program', 'School', 'Menu', 'Students', 'Total Cost']];
    const body = this.breakfastList.map(entry => [
      entry.entryDate,
      entry.programName || entry.programId || 'N/A',
      entry.schoolName || 'N/A',
      entry.itemName,
      entry.totalStudents,
      `₹${entry.totalPrice.toFixed(2)}`
    ]);

    autoTable(doc, {
      head: head,
      body: body,
      startY: 20,
      theme: 'grid',
      headStyles: { fillColor: [99, 102, 241] }
    });
    doc.save(`Breakfast_Report_${new Date().toLocaleDateString()}.pdf`);
  }

  exportToExcel() {
    const ws = XLSX.utils.json_to_sheet(this.breakfastList);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Records');
    XLSX.writeFile(wb, `Breakfast_Records.xlsx`);
  }




  applySmartPrediction() {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const menuSuggestion = this.weeklyMenu.find(m => m.day === today);
  
    if (menuSuggestion) {
      // AI predicts today's breakfast based on your weeklyMenu array
      this.newEntry.itemName = menuSuggestion.tiffin;
      
      // Automatically select the template ingredients for that dish
      const template = this.breakfastTemplates[this.newEntry.itemName] || [];
      [...this.vegetables, ...this.provisions].forEach(item => {
        item.selected = template.includes(item.name);
      });
      
      // Set most common student count from history
      if (this.breakfastList.length > 0) {
        this.newEntry.totalStudents = this.breakfastList[0].totalStudents;
        this.selectedProgram = this.breakfastList[0].programName;
        this.selectedSchool = this.breakfastList[0].schoolName;
        this.onSelectionChange();
      }
    }
  }


  // Shorthand: itemName totalStudents labourCost (Optional: gasCost)
// Example: "rava 120 250"
parseQuickCommand(event: any) {
  const cmd = event.target.value.toLowerCase().trim();
  if (!cmd) return;

  const parts = cmd.split(' ');
  
  // 1. IDENTIFY THE MENU ITEM (First word)
  const menuMatch = this.breakfastNamesFromDB.find(m => 
    m.itemName.toLowerCase().includes(parts[0])
  );

  if (menuMatch) {
    this.newEntry.itemName = menuMatch.itemName;
     // Google-style beep
  } else {
    this.triggerSnackbar("❌ Menu not found. Try 'poha' or 'rava'");
    return;
  }

  // 2. IDENTIFY NUMBERS (Students, Labour, Gas)
  // We filter out any non-numeric strings from the parts array
  const numbers = parts.filter((p: string) => !isNaN(Number(p)) && p !== '');

  if (numbers.length >= 1) {
    this.newEntry.totalStudents = parseInt(numbers[0]);
  }
  if (numbers.length >= 2) {
    this.newEntry.labourCost = parseInt(numbers[1]);
  }
  if (numbers.length >= 3) {
    this.newEntry.gasCost = parseInt(numbers[2]);
  }

  // 3. AUTO-CALCULATE AND FEEDBACK
  this.calculateGrandTotal();
  this.triggerSnackbar(`🚀 AI Parsed: ${this.newEntry.itemName} for ${this.newEntry.totalStudents} students`);
  
  // Clear the command bar after success
  event.target.value = '';
}




quickFill(menuName: string) {
  this.newEntry.itemName = menuName;
  this.speak(`Applied ${menuName} template`);
  this.triggerSnackbar(`Applied ${menuName} template!`);
  this.openPopup(); // Opens the ingredient list automatically
}


applyTemplate() {
  // 1. Get the list of ingredients for the selected menu
  const selectedMenu = this.newEntry.itemName;
  const recipe = this.breakfastTemplates[selectedMenu];

  if (recipe) {
    // 2. Reset and Auto-Select Vegetables
    this.vegetables.forEach(item => {
      // If the vegetable name is in the recipe list, check it!
      item.selected = recipe.includes(item.name);
      if (item.selected) {
        item.voiceUpdated = true; // Visual glow effect
        setTimeout(() => item.voiceUpdated = false, 2000);
      }
    });

    // 3. Reset and Auto-Select Provisions
    this.provisions.forEach(item => {
      item.selected = recipe.includes(item.name);
      if (item.selected) {
        item.voiceUpdated = true;
      }
    });

    // 4. Update the total immediately
    this.calculateGrandTotal();
    this.triggerSnackbar(`AI: ${selectedMenu} ingredients selected!`);
  }
}


loadDefaults() {
  // 1. Default Program
  this.selectedProgram = "Daily Breakfast";
  this.newEntry.programName = "Daily Breakfast";

  // 2. Default Date
  this.newEntry.entryDate = new Date().toISOString().split('T')[0];

  // 3. Automatic Day-wise Menu
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const suggestion = this.weeklyMenu.find(m => m.day === today);
  
  if (suggestion) {
    this.newEntry.itemName = suggestion.tiffin;
    // This triggers the breakfastTemplates to check all ingredient boxes automatically
    this.applyTemplate(); 
  }
}





onPhotoUpload(event: any) {
  const file = event.target.files[0];
  if (!file) return;

  // 2. Generate a local preview for the UI immediately
  const reader = new FileReader();
  reader.onload = () => {
    this.imagePreview = reader.result;
  };
  reader.readAsDataURL(file);

  // --- Your existing AI Scanning Logic ---
  this.snackbarMessage = "AI is reading your photo... Please wait.";
  this.showSnackbar = true;

  const formData = new FormData();
  formData.append('file', file);

  this.breakfastService.uploadAndScan(formData).subscribe({
    next: (res) => {
      this.newEntry.totalStudents = res.count || 0;
      this.newEntry.labourCost = res.labour || 0;
      this.newEntry.gasCost = res.gas || 0;

      this.calculateGrandTotal();
      this.snackbarMessage = "✅ AI successfully extracted data!";
      setTimeout(() => this.showSnackbar = false, 3000);
    },
    error: (err) => {
      this.snackbarMessage = "❌ AI could not read the photo.";
      setTimeout(() => this.showSnackbar = false, 3000);
    }
  });
}
}



 
  




