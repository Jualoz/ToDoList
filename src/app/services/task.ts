import { Injectable } from '@angular/core';
import { Task } from '../models/task';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private tasks: Task[] = [];

  constructor() {
    this.load();
  }

  private save() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
  }

  private load() {
    const data = localStorage.getItem('tasks');
    this.tasks = data ? JSON.parse(data) : [];
  }

  getTasks(): Task[] {
    return this.tasks;
  }

  addTask(title: string, categoryId?: number) {
    const newTask: Task = {
      id: Date.now(),
      title,
      completed: false,
      categoryId
    };
    this.tasks.push(newTask);
    this.save();
  }

  toggleTask(id: number) {
    const task = this.tasks.find((t) => t.id === id);

    if (task) {
      task.completed = !task.completed;
      this.save();
    }
  }

  editTask(id: number, title: string, categoryId?: number) {
    const task = this.tasks.find((t) => t.id === id);
    if (task) {
      task.title = title;
      task.categoryId = categoryId;
      this.save();
    }
  }

  deleteTask(id: number) {
    this.tasks = this.tasks.filter((t) => t.id !== id);
    this.save();
  }
}