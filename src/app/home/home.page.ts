import { Component } from '@angular/core';
import { IonButton, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonList, IonLabel, IonCheckbox, IonSelect, IonSelectOption, IonCardSubtitle, IonCard, IonCardContent } from '@ionic/angular/standalone';
import { TaskService } from '../services/task';
import { Task } from '../models/task';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../services/category';
import { Category } from '../models/category';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonCard, 
    CommonModule,
    FormsModule,
    IonButton,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonInput,
    IonList,
    IonLabel,
    IonCheckbox,
    IonSelect, 
    IonSelectOption,
    IonCardSubtitle,
    IonCard,
    IonCardContent
  ],
})
export class HomePage {
  tasks: Task[] = [];
  newTask: string = '';

  newCategory: string = '';
  filterCategoryId?: number;
  categories: Category[] = [];
  selectedCategoryId?: number;
  
  constructor(
    private taskService: TaskService, 
    private categoryService: CategoryService
  ) {}

  ionViewWillEnter() {
    this.tasks = this.taskService.getTasks();
    this.categories = this.categoryService.getCategories();
  }

  addTask() {
    if (!this.newTask.trim()) return;

    this.taskService.addTask(this.newTask, this.selectedCategoryId);
    this.newTask = '';
    this.selectedCategoryId = undefined;
    this.tasks = this.taskService.getTasks();
  }

  toggleTask(id: number) {
    this.taskService.toggleTask(id);
  }

  deleteTask(id: number) {
    this.taskService.deleteTask(id);
    this.tasks = this.taskService.getTasks();
  }

  addCategory() {
    if (!this.newCategory.trim()) return;

    this.categoryService.addCategory(this.newCategory);
    this.newCategory = '';
    this.categories = this.categoryService.getCategories();
  }

  getCategoryName(categoryId?: number): string {
    const cat = this.categories.find(c => c.id === categoryId);
    return cat ? cat.name : '';
  }

  deleteCategory(id: number) {
    this.categoryService.deleteCategory(id);
    this.categories = this.categoryService.getCategories();
  }

  get filteredTasks(): Task[] {
    if (!this.filterCategoryId) return this.tasks;
    return this.tasks.filter(t => t.categoryId === this.filterCategoryId);
  }
}