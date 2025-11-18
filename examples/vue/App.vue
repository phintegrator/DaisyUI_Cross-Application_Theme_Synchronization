<template>
  <div data-theme="light" class="min-h-screen bg-base-200">
    <!-- Navigation -->
    <div class="navbar bg-base-100 shadow-lg">
      <div class="flex-1">
        <a class="btn btn-ghost text-xl">Vue Application</a>
      </div>
      <div class="flex-none">
        <div class="badge badge-outline">
          Powered by daisyUI
        </div>
      </div>
    </div>

    <!-- Notification Toast -->
    <div v-if="showNotification" class="toast toast-top toast-end">
      <div class="alert alert-info">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <span>{{ notificationMessage }}</span>
      </div>
    </div>

    <!-- Main Content -->
    <div class="hero min-h-screen bg-base-200">
      <div class="hero-content text-center">
        <div class="max-w-4xl">
          <h1 class="text-5xl font-bold mb-4">Vue Theme Synchronization</h1>
          <p class="text-lg mb-6">
            Experience real-time theme synchronization across multiple applications
          </p>

          <!-- Theme Display Stats -->
          <div class="stats shadow mb-8">
            <ThemeDisplay />
            <div class="stat">
              <div class="stat-title">Framework</div>
              <div class="stat-value text-secondary">Vue.js</div>
              <div class="stat-desc">With Composition API</div>
            </div>
            <div class="stat">
              <div class="stat-title">Sync Method</div>
              <div class="stat-value text-accent">BroadcastChannel</div>
              <div class="stat-desc">Cross-origin enabled</div>
            </div>
          </div>

          <!-- Theme Selector Card -->
          <div class="flex justify-center mb-8">
            <ThemeSelector />
          </div>

          <!-- Information Cards -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="card bg-base-100 shadow-xl">
              <div class="card-body">
                <h2 class="card-title">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  How it works
                </h2>
                <p>This Vue application uses a composable that integrates with ThemeSyncManager to synchronize themes across all browser contexts.</p>
                <div class="card-actions justify-end">
                  <div class="badge badge-primary">Vue Composable</div>
                </div>
              </div>
            </div>

            <div class="card bg-base-100 shadow-xl">
              <div class="card-body">
                <h2 class="card-title">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Features
                </h2>
                <ul class="list-disc list-inside text-left">
                  <li>Real-time theme synchronization</li>
                  <li>Cross-origin communication</li>
                  <li>Persistent theme storage</li>
                  <li>Vue 3 Composition API</li>
                </ul>
                <div class="card-actions justify-end">
                  <div class="badge badge-secondary">daisyUI</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Testing Instructions -->
          <div class="alert alert-warning mt-8">
            <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h3 class="font-bold">Bidirectional Synchronization Test</h3>
              <div class="text-sm">Open this Vue app alongside the vanilla JavaScript examples. Change themes in any application and watch them synchronize back and forth!</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';
import { useThemeSync } from './theme-sync-composable.js';
import ThemeSelector from './ThemeSelector.vue';

export default {
  name: 'App',
  components: {
    ThemeSelector
  },
  setup() {
    const { theme, isInitialized } = useThemeSync();
    const showNotification = ref(false);
    const notificationMessage = ref('');

    // Listen for theme changes from other applications
    onMounted(() => {
      const handleThemeChange = (event) => {
        notificationMessage.value = `Theme changed to: ${event.detail.theme}`;
        showNotification.value = true;
        
        setTimeout(() => {
          showNotification.value = false;
        }, 3000);
      };

      window.addEventListener('themechange', handleThemeChange);
      
      return () => {
        window.removeEventListener('themechange', handleThemeChange);
      };
    });

    return {
      theme,
      isInitialized,
      showNotification,
      notificationMessage
    };
  }
};
</script>