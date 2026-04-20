import { Component } from '@angular/core';
import { TaskService } from '../services/task';
import { Task } from '../models/task';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../services/category';
import { Category } from '../models/category';
import { FeatureFlagService } from '../services/feature-flag';
import { Subscription } from 'rxjs';
import { IONIC_BASIC, IONIC_CARD, IONIC_FORM, IONIC_LIST } from '../shared/ionic.module';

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
    IONIC_BASIC
  ],
})
export class HomePage {
  tasks: Task[] = [];
  newTask: string = '';
  
  newCategory: string = '';
  filterCategoryId?: number;
  categories: Category[] = [];
  selectedCategoryId?: number;
  
  categoriesEnabled = false;
  private sub?: Subscription;
  
  constructor(
    private taskService: TaskService, 
    private categoryService: CategoryService,
    private featureFlagService: FeatureFlagService
  ) {}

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
    if (!this.newTask.trim()) {
      return; 
    }

    const categoryId = this.categoriesEnabled ? this.selectedCategoryId : undefined;
    this.taskService.addTask(this.newTask, categoryId);
    this.newTask = '';
    this.selectedCategoryId = undefined;
    this.tasks = this.taskService.getTasks();
  }

  editTask(task: Task) {
    const newTitle = prompt('New task title', task.title);
    if (newTitle && newTitle.trim()) {
      const categoryId = this.categoriesEnabled ? this.selectedCategoryId : undefined;
      this.taskService.editTask(task.id, newTitle, categoryId);
      this.tasks = this.taskService.getTasks();
    }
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
    this.tasks.filter(t => t.categoryId === id).forEach(t => this.taskService.editTask(t.id, t.title));
    this.categoryService.deleteCategory(id);
    this.categories = this.categoryService.getCategories();
  }

  editCategory(id: number) {
    const newName = prompt('New category name');
    if (newName && newName.trim()) {
      this.categoryService.editCategory(id, newName);
      this.categories = this.categoryService.getCategories();
    }
  }

  get filteredTasks(): Task[] {
    if (!this.filterCategoryId) return this.tasks;
    return this.tasks.filter(t => t.categoryId === this.filterCategoryId);
  }
}