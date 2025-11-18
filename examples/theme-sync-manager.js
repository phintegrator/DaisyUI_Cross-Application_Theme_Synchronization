/**
 * Cross-Application Theme Synchronization Manager
 * @class ThemeSyncManager
 * @description Manages theme synchronization across multiple browser contexts
 */
class ThemeSyncManager {
  /**
   * @constructor
   * @param {Object} options - Configuration options
   * @param {string} options.storageKey - localStorage key (default: 'shared-daisy-theme')
   * @param {string} options.channelName - BroadcastChannel name (default: 'theme-sync-channel')
   * @param {string} options.defaultTheme - Default theme (default: 'light')
   */
  constructor(options = {}) {
    this.storageKey = options.storageKey || 'shared-daisy-theme';
    this.channelName = options.channelName || 'theme-sync-channel';
    this.defaultTheme = options.defaultTheme || 'light';
    
    // Initialize BroadcastChannel
    this.channel = new BroadcastChannel(this.channelName);
    
    this.init();
  }

  /**
   * Initialize the theme synchronization system
   * @private
   */
  init() {
    // Retrieve saved theme or use default
    const savedTheme = localStorage.getItem(this.storageKey) || this.defaultTheme;
    this.applyTheme(savedTheme);

    // Register storage event listener (same-origin synchronization)
    window.addEventListener('storage', (event) => {
      if (event.key === this.storageKey && event.newValue) {
        this.applyTheme(event.newValue);
      }
    });

    // Register BroadcastChannel message listener (cross-origin synchronization)
    this.channel.onmessage = (event) => {
      if (event.data.type === 'theme-change') {
        localStorage.setItem(this.storageKey, event.data.theme);
        this.applyTheme(event.data.theme);
      }
    };

    // Optional: System theme preference monitoring
    this.watchSystemTheme();
  }

  /**
   * Apply theme to the document
   * @param {string} theme - daisyUI theme name
   * @private
   */
  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    
    // Dispatch custom event for application-specific handlers
    window.dispatchEvent(new CustomEvent('themechange', { 
      detail: { theme } 
    }));
  }

  /**
   * Set theme and synchronize across all contexts
   * @param {string} theme - daisyUI theme name
   * @public
   */
  setTheme(theme) {
    // Persist to localStorage
    localStorage.setItem(this.storageKey, theme);
    
    // Broadcast to all listening contexts
    this.channel.postMessage({
      type: 'theme-change',
      theme: theme,
      timestamp: Date.now()
    });
    
    // Apply to current context
    this.applyTheme(theme);
  }

  /**
   * Get current theme
   * @returns {string} Current theme name
   * @public
   */
  getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') || this.defaultTheme;
  }

  /**
   * Monitor system theme preference changes
   * @private
   */
  watchSystemTheme() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Auto-initialize based on system preference if no saved preference exists
    if (!localStorage.getItem(this.storageKey)) {
      const systemTheme = mediaQuery.matches ? 'dark' : 'light';
      this.setTheme(systemTheme);
    }

    // Optional: Respond to system theme changes
    // Uncomment to enable automatic theme switching
    // mediaQuery.addEventListener('change', (e) => {
    //   const newTheme = e.matches ? 'dark' : 'light';
    //   this.setTheme(newTheme);
    // });
  }

  /**
   * Clean up resources
   * @public
   */
  destroy() {
    this.channel.close();
  }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ThemeSyncManager;
}