import { useEffect, useState, useRef } from 'react';

/**
 * Custom hook for theme synchronization
 * @param {Object} options - Configuration options
 * @param {string} options.storageKey - localStorage key (default: 'shared-daisy-theme')
 * @param {string} options.channelName - BroadcastChannel name (default: 'theme-sync-channel')
 * @param {string} options.defaultTheme - Default theme (default: 'light')
 * @returns {Object} - Theme state and controls
 */
export function useThemeSync(options = {}) {
  const [theme, setTheme] = useState('light');
  const [isInitialized, setIsInitialized] = useState(false);
  const themeManagerRef = useRef(null);
  
  const storageKey = options.storageKey || 'shared-daisy-theme';
  const channelName = options.channelName || 'theme-sync-channel';
  const defaultTheme = options.defaultTheme || 'light';

  useEffect(() => {
    // Dynamically load ThemeSyncManager
    const script = document.createElement('script');
    script.src = '../theme-sync-manager.js';
    script.async = true;
    
    script.onload = () => {
      if (window.ThemeSyncManager) {
        const manager = new window.ThemeSyncManager({
          storageKey,
          channelName,
          defaultTheme
        });

        themeManagerRef.current = manager;
        setTheme(manager.getCurrentTheme());
        setIsInitialized(true);

        const handleThemeChange = (event) => {
          setTheme(event.detail.theme);
        };

        window.addEventListener('themechange', handleThemeChange);

        return () => {
          window.removeEventListener('themechange', handleThemeChange);
          if (manager) {
            manager.destroy();
          }
        };
      }
    };

    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, [storageKey, channelName, defaultTheme]);

  const changeTheme = (newTheme) => {
    if (themeManagerRef.current) {
      themeManagerRef.current.setTheme(newTheme);
    }
  };

  return { 
    theme, 
    changeTheme, 
    isInitialized,
    availableThemes: [
      // Light themes
      'light', 'cupcake', 'bumblebee', 'emerald', 'corporate', 
      'winter', 'garden', 'lofi', 'pastel', 'fantasy', 'wireframe', 
      'cmyk', 'autumn', 'retro', 'valentine',
      // Dark themes
      'dark', 'synthwave', 'halloween', 'forest', 'black', 
      'luxury', 'dracula', 'business', 'night', 'coffee', 'dim', 'sunset'
    ]
  };
}