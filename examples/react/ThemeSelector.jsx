import React from 'react';
import { useThemeSync } from './theme-sync-hook';

/**
 * Theme Selector Component for React
 * Provides a dropdown to select themes and displays current theme
 */
export function ThemeSelector() {
  const { theme, changeTheme, isInitialized, availableThemes } = useThemeSync();

  if (!isInitialized) {
    return (
      <div className="alert alert-info">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <span>Initializing theme sync...</span>
      </div>
    );
  }

  const lightThemes = availableThemes.filter(t => 
    ['light', 'cupcake', 'bumblebee', 'emerald', 'corporate', 'winter', 'garden', 'lofi', 'pastel', 'fantasy', 'wireframe', 'cmyk', 'autumn', 'retro', 'valentine'].includes(t)
  );

  const darkThemes = availableThemes.filter(t => 
    ['dark', 'synthwave', 'halloween', 'forest', 'black', 'luxury', 'dracula', 'business', 'night', 'coffee', 'dim', 'sunset'].includes(t)
  );

  return (
    <div className="card w-96 bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
          Theme Selector
        </h2>
        
        <div className="form-control w-full max-w-xs">
          <label className="label">
            <span className="label-text">Current Theme</span>
            <span className="label-text-alt badge badge-primary badge-lg">{theme.toUpperCase()}</span>
          </label>
          <select 
            className="select select-bordered" 
            value={theme} 
            onChange={(e) => changeTheme(e.target.value)}
          >
            <option disabled>Choose theme</option>
            <optgroup label="Light Themes">
              {lightThemes.map(t => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </optgroup>
            <optgroup label="Dark Themes">
              {darkThemes.map(t => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="divider">Quick Actions</div>
        
        <div className="grid grid-cols-2 gap-2">
          <button 
            className="btn btn-primary btn-sm" 
            onClick={() => changeTheme('light')}
          >
            Light
          </button>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={() => changeTheme('dark')}
          >
            Dark
          </button>
          <button 
            className="btn btn-accent btn-sm" 
            onClick={() => changeTheme('synthwave')}
          >
            Synthwave
          </button>
          <button 
            className="btn btn-info btn-sm" 
            onClick={() => changeTheme('cupcake')}
          >
            Cupcake
          </button>
        </div>

        <div className="card-actions justify-end">
          <div className="badge badge-outline">Synced across apps</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Theme Display Component
 * Shows the current theme in a styled display
 */
export function ThemeDisplay() {
  const { theme, isInitialized } = useThemeSync();

  if (!isInitialized) {
    return (
      <div className="stat">
        <div className="stat-title">Current Theme</div>
        <div className="stat-value">Loading...</div>
        <div className="stat-desc">Initializing sync</div>
      </div>
    );
  }

  return (
    <div className="stat">
      <div className="stat-title">Current Theme</div>
      <div className="stat-value text-primary">{theme.toUpperCase()}</div>
      <div className="stat-desc">Synced across all applications</div>
    </div>
  );
}