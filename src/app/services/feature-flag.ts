import { Injectable } from '@angular/core';
import { fetchAndActivate, getValue, RemoteConfig } from '@angular/fire/remote-config';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FeatureFlagService {
  private categoriesEnabled$ = new BehaviorSubject<boolean>(false);

  constructor(private remoteConfig: RemoteConfig) {}

  async init() {
    this.remoteConfig.settings = {
      fetchTimeoutMillis: 10000,
      minimumFetchIntervalMillis: 60000
    };

    this.remoteConfig.defaultConfig = {
      enable_categories: 'false'
    };

    await this.refresh();
  }

  async refresh() {
    try {
      await fetchAndActivate(this.remoteConfig);

      const value = getValue(this.remoteConfig, 'enable_categories').asString();
      const enabled = value === 'true';

      this.categoriesEnabled$.next(enabled);

    } catch (e) {
      console.error('Remote Config error', e);
    }
  }

  getCategoriesEnabled$() {
    return this.categoriesEnabled$.asObservable();
  }
}