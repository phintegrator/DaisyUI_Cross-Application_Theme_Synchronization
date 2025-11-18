import { ref, onMounted, onUnmounted } from 'vue';

/**
 * Vue composable for theme synchronization
 * @param {Object} options - Configuration options
 * @param {string} options.storageKey - localStorage key (default: 'shared-daisy-theme')
 * @param {string} options.channelName - BroadcastChannel name (default: 'theme-sync-channel')
 * @param {string} options.defaultTheme - Default theme (default: 'light')
 * @returns {Object} - Theme state and controls
 */
export function useThemeSync(options = {}) {
  const theme = ref('light');
  const isInitialized = ref(false);
  let themeManager = null;
  
  const storageKey = options.storageKey || 'shared-daisy-theme';
  const channelName = options.channelName || 'theme-sync-channel';
  const defaultTheme = options.defaultTheme || 'light';

  onMounted(() => {
    // Dynamically load ThemeSyncManager
    const script = document.createElement('script');
    script.src = '../theme-sync-manager.js';
    script.async = true;
    
    script.onload = () => {
      if (window.ThemeSyncManager) {
        themeManager = new window.ThemeSyncManager({
          storageKey,
          channelName,
          defaultTheme
        });

        theme.value = themeManager.getCurrentTheme();
        isInitialized.value = true;

        const handleThemeChange = (event) => {
          theme.value = event.detail.theme;
        };

        window.addEventListener('themechange', handleThemeChange);
      }
    };

    document.head.appendChild(script);
  });

  onUnmounted(() => {
    window.removeEventListener('themechange', handleThemeChange);
    if (themeManager) {
      themeManager.destroy();
    }
  });

  const changeTheme = (newTheme) => {
    if (themeManager) {
      themeManager.setTheme(newTheme);
    }
  };

  const availableThemes = [
    // Light themes
    'light', 'cupcake', 'bumblebee', 'emerald', 'corporate', 
    'winter', 'garden', 'lofi', 'pastel', 'fantasy', 'wireframe', 
    'cmyk', 'autumn', 'retro', 'valentine',
    // Dark themes
    'dark', 'synthwave', 'halloween', 'forest', 'black', 
    'luxury', 'dracula', 'business', 'night', 'coffee', 'dim', 'sunset'
  ];

  const lightThemes = availableThemes.filter(t => 
    ['light', 'cupcake', 'bumblebee', 'emerald', 'corporate', 'winter', 'garden', 'lofi', 'pastel', 'fantasy', 'wireframe', 'cmyk', 'autumn', 'retro', 'valentine'].includes(t)
  );

  const darkThemes = availableThemes.filter(t => 
    ['dark', 'synthwave', 'halloween', 'forest', 'black', 'luxury', 'dracula', 'business', 'night', 'coffee', 'dim', 'sunset'].includes(t)
  );

  return { 
    theme, 
    changeTheme, 
    isInitialized,
    availableThemes,
    lightThemes,
    darkThemes
  };
}