import { Component, ViewChild } from '@angular/core';
import { TaskService } from '../services/task';
import { Task } from '../models/task';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../services/category';
import { Category } from '../models/category';
import { FeatureFlagService } from '../services/feature-flag';
import { Subscription } from 'rxjs';
import { IonModal } from '@ionic/angular';
import { IONIC_BASIC, IONIC_CARD, IONIC_FORM, IONIC_LIST, IONIC_MODAL } from '../shared/ionic.module';
import { addIcons } from 'ionicons';
import { add, trash, checkmark, calendar, create, pricetag } from 'ionicons/icons';

export interface TaskGroup {
  label: string;
  dateKey: string;
  tasks: Task[];
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IONIC_CARD,
    IONIC_FORM,
    IONIC_LIST,
    IONIC_BASIC,
    IONIC_MODAL
  ],
})
export class HomePage {
  tempDate?: string;
  editDate?: string;
  taskToEdit?: Task;
  tasks: Task[] = [];
  newTask: string = '';
  selectedDate?: string;
  editTempDate?: string;
  editTitle: string = '';
  editCategoryId?: number;
  newCategory: string = '';
  categoryToEdit?: Category;
  filterCategoryId?: number;
  categoriesEnabled = false;
  categories: Category[] = [];
  selectedCategoryId?: number;
  editCategoryName: string = '';

  @ViewChild('addTaskModal') addTaskModal!: IonModal;
  @ViewChild('editTaskModal') editTaskModal!: IonModal;
  @ViewChild('editCategoryModal') editCategoryModal!: IonModal;
  @ViewChild('addDateModal') addDateModal!: IonModal;
  @ViewChild('editDateModal') editDateModal!: IonModal;

  private sub?: Subscription;

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService,
    private featureFlagService: FeatureFlagService
  ) {
    addIcons({
      add,
      trash,
      create,
      pricetag,
      checkmark,
      calendar
    });
  }

  async ionViewWillEnter() {
    await this.featureFlagService.init();
    this.tasks = this.taskService.getTasks();
    
    this.sub = this.featureFlagService.getCategoriesEnabled$().subscribe(enabled => {
      this.categoriesEnabled = enabled;
      
      if (enabled) {
        this.categories = this.categoryService.getCategories();
      } else {
        this.filterCategoryId = undefined;
        this.selectedCategoryId = undefined;
      }
    });
  }

  ionViewWillLeave() {
    this.sub?.unsubscribe();
  }

  addTask() {
    if (!this.newTask.trim()) return;
    const categoryId = this.categoriesEnabled ? this.selectedCategoryId : undefined;
    this.taskService.addTask(this.newTask, categoryId, this.selectedDate);
    this.tasks = this.taskService.getTasks();
    this.addTaskModal.dismiss();
  }

  toggleTask(id: number) {
    this.taskService.toggleTask(id);
  }

  deleteTask(id: number) {
    this.taskService.deleteTask(id);
    this.tasks = this.taskService.getTasks();
  }

  openAddTaskModal() {
    this.newTask = '';
    this.selectedDate = undefined;
    this.selectedCategoryId = undefined;
    this.addTaskModal.present();
  }

  openEditTaskModal(task: Task) {
    this.taskToEdit = task;
    this.editTitle = task.title;
    this.editDate = task.date;
    this.editCategoryId = task.categoryId;
    this.editTaskModal.present();
  }

  confirmEditTask() {
    if (!this.taskToEdit || !this.editTitle.trim()) return;
    const categoryId = this.categoriesEnabled ? this.editCategoryId : undefined;
    this.taskService.editTask(this.taskToEdit.id, this.editTitle, categoryId, this.editDate);
    this.tasks = this.taskService.getTasks();
    this.taskToEdit = undefined;
    this.editTaskModal.dismiss();
  }

  openAddDatePicker() {
    this.tempDate = this.selectedDate ?? new Date().toISOString().split('T')[0];
    this.addDateModal.present();
  }

  confirmAddDate() {
    if (this.tempDate) this.selectedDate = this.tempDate.split('T')[0];
    this.addDateModal.dismiss();
  }

  clearAddDate() {
    this.selectedDate = undefined;
    this.tempDate = undefined;
    this.addDateModal.dismiss();
  }

  openEditDatePicker() {
    this.editTempDate = this.editDate ?? new Date().toISOString().split('T')[0];
    this.editDateModal.present();
  }

  confirmEditDate() {
    if (this.editTempDate) this.editDate = this.editTempDate.split('T')[0];
    this.editDateModal.dismiss();
  }

  clearEditDate() {
    this.editDate = undefined;
    this.editTempDate = undefined;
    this.editDateModal.dismiss();
  }

  openEditCategoryModal(cat: Category) {
    this.categoryToEdit = cat;
    this.editCategoryName = cat.name;
    this.editCategoryModal.present();
  }

  confirmEditCategory() {
    if (!this.categoryToEdit || !this.editCategoryName.trim()) return;
    this.categoryService.editCategory(this.categoryToEdit.id, this.editCategoryName);
    this.categories = this.categoryService.getCategories();
    this.categoryToEdit = undefined;
    this.editCategoryModal.dismiss();
  }

  addCategory() {
    if (!this.newCategory.trim()) return;
    this.categoryService.addCategory(this.newCategory);
    this.newCategory = '';
    this.categories = this.categoryService.getCategories();
  }

  deleteCategory(id: number) {
    this.tasks.filter(t => t.categoryId === id).forEach(t => this.taskService.editTask(t.id, t.title, undefined, t.date));
    this.categoryService.deleteCategory(id);
    this.categories = this.categoryService.getCategories();
  }

  getCategoryName(categoryId?: number): string {
    return this.categories.find(c => c.id === categoryId)?.name ?? '';
  }

  formatDisplayDate(dateKey?: string): string {
    if (!dateKey) return 'No date';
    const today = this.getTodayKey();
    const tomorrow = this.getTomorrowKey();
    if (dateKey === today) return 'Today';
    if (dateKey === tomorrow) return 'Tomorrow';
    const [year, month, day] = dateKey.split('-');
    return `${day}/${month}/${year}`;
  }

  private getTodayKey(): string {
    return new Date().toISOString().split('T')[0];
  }

  private getTomorrowKey(): string {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }

  private formatDateLabel(dateKey: string): string {
    const today = this.getTodayKey();
    const tomorrow = this.getTomorrowKey();
    if (dateKey === today) return 'Today';
    if (dateKey === tomorrow) return 'Tomorrow';
    if (dateKey < today) {
      const [year, month, day] = dateKey.split('-');
      return `⚠️ ${day}/${month}/${year}`;
    }
    const [year, month, day] = dateKey.split('-');
    return `${day}/${month}/${year}`;
  }

  get groupedTasks(): TaskGroup[] {
    const base = this.filterCategoryId
      ? this.tasks.filter(t => t.categoryId === this.filterCategoryId)
      : this.tasks;

    const grouped = new Map<string, Task[]>();
    for (const task of base) {
      const key = task.date ?? 'no-date';
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(task);
    }

    const sorted = [...grouped.entries()].sort(([a], [b]) => {
      if (a === 'no-date') return 1;
      if (b === 'no-date') return -1;
      return a.localeCompare(b);
    });

    return sorted.map(([key, tasks]) => ({
      label: key === 'no-date' ? 'No date' : this.formatDateLabel(key),
      dateKey: key,
      tasks
    }));
  }

  isPastGroup(dateKey: string): boolean {
    return dateKey !== 'no-date' && dateKey < this.getTodayKey();
  }
}