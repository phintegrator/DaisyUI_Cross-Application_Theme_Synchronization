<template>
  <div class="card w-96 bg-base-100 shadow-xl">
    <div class="card-body">
      <h2 class="card-title">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
        Theme Selector
      </h2>
      
      <div v-if="!isInitialized" class="alert alert-info">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <span>Initializing theme sync...</span>
      </div>

      <div v-else>
        <div class="form-control w-full max-w-xs">
          <label class="label">
            <span class="label-text">Current Theme</span>
            <span class="label-text-alt badge badge-primary badge-lg">{{ theme.toUpperCase() }}</span>
          </label>
          <select 
            class="select select-bordered" 
            v-model="selectedTheme"
            @change="changeTheme(selectedTheme)"
          >
            <option disabled>Choose theme</option>
            <optgroup label="Light Themes">
              <option v-for="t in lightThemes" :key="t" :value="t">
                {{ t.charAt(0).toUpperCase() + t.slice(1) }}
              </option>
            </optgroup>
            <optgroup label="Dark Themes">
              <option v-for="t in darkThemes" :key="t" :value="t">
                {{ t.charAt(0).toUpperCase() + t.slice(1) }}
              </option>
            </optgroup>
          </select>
        </div>

        <div class="divider">Quick Actions</div>
        
        <div class="grid grid-cols-2 gap-2">
          <button 
            class="btn btn-primary btn-sm" 
            @click="changeTheme('light')"
          >
            Light
          </button>
          <button 
            class="btn btn-secondary btn-sm" 
            @click="changeTheme('dark')"
          >
            Dark
          </button>
          <button 
            class="btn btn-accent btn-sm" 
            @click="changeTheme('synthwave')"
          >
            Synthwave
          </button>
          <button 
            class="btn btn-info btn-sm" 
            @click="changeTheme('cupcake')"
          >
            Cupcake
          </button>
        </div>
      </div>

      <div class="card-actions justify-end">
        <div class="badge badge-outline">Synced across apps</div>
      </div>
    </div>
  </div>
</template>

<script>
import { useThemeSync } from './theme-sync-composable.js';

export default {
  name: 'ThemeSelector',
  setup() {
    const { theme, changeTheme, isInitialized, lightThemes, darkThemes } = useThemeSync();
    
    const selectedTheme = ref(theme.value);

    // Watch for theme changes
    watch(theme, (newTheme) => {
      selectedTheme.value = newTheme;
    });

    return {
      theme,
      changeTheme,
      isInitialized,
      lightThemes,
      darkThemes,
      selectedTheme
    };
  }
};
</script>