import { Injectable } from '@angular/core';
import { Category } from '../models/category';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {

  private categories: Category[] = [];

  constructor() {
    this.load();
  }

  private save() {
    localStorage.setItem('categories', JSON.stringify(this.categories));
  }

  private load() {
    const data = localStorage.getItem('categories');
    this.categories = data ? JSON.parse(data) : [];
  }

  getCategories(): Category[] {
    return this.categories;
  }

  addCategory(name: string) {
    const newCategory: Category = {
      id: Date.now(),
      name
    };
    this.categories.push(newCategory);
    this.save();
  }

  editCategory(id: number, name: string) {
    const category = this.categories.find(c => c.id === id);
    if (category) {
      category.name = name;
      this.save();
    }
  }

  deleteCategory(id: number) {
    this.categories = this.categories.filter(c => c.id !== id);
    this.save();
  }
}