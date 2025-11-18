import React, { useState } from 'react';
import { ThemeSelector, ThemeDisplay } from './ThemeSelector';

/**
 * Main React Application Component
 * Demonstrates theme synchronization in a React application
 */
export function App() {
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  // Listen for theme changes from other applications
  React.useEffect(() => {
    const handleThemeChange = (event) => {
      setNotificationMessage(`Theme changed to: ${event.detail.theme}`);
      setShowNotification(true);
      
      setTimeout(() => {
        setShowNotification(false);
      }, 3000);
    };

    window.addEventListener('themechange', handleThemeChange);
    
    return () => {
      window.removeEventListener('themechange', handleThemeChange);
    };
  }, []);

  return (
    <div data-theme="light" className="min-h-screen bg-base-200">
      {/* Navigation */}
      <div className="navbar bg-base-100 shadow-lg">
        <div className="flex-1">
          <a className="btn btn-ghost text-xl">React Application</a>
        </div>
        <div className="flex-none">
          <div className="badge badge-outline">
            Powered by daisyUI
          </div>
        </div>
      </div>

      {/* Notification Toast */}
      {showNotification && (
        <div className="toast toast-top toast-end">
          <div className="alert alert-info">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span>{notificationMessage}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="hero min-h-screen bg-base-200">
        <div className="hero-content text-center">
          <div className="max-w-4xl">
            <h1 className="text-5xl font-bold mb-4">React Theme Synchronization</h1>
            <p className="text-lg mb-6">
              Experience real-time theme synchronization across multiple applications
            </p>

            {/* Theme Display Stats */}
            <div className="stats shadow mb-8">
              <ThemeDisplay />
              <div className="stat">
                <div className="stat-title">Framework</div>
                <div className="stat-value text-secondary">React</div>
                <div className="stat-desc">With Custom Hook</div>
              </div>
              <div className="stat">
                <div className="stat-title">Sync Method</div>
                <div className="stat-value text-accent">BroadcastChannel</div>
                <div className="stat-desc">Cross-origin enabled</div>
              </div>
            </div>

            {/* Theme Selector Card */}
            <div className="flex justify-center mb-8">
              <ThemeSelector />
            </div>

            {/* Information Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <h2 className="card-title">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    How it works
                  </h2>
                  <p>This React application uses a custom hook that integrates with the ThemeSyncManager to synchronize themes across all browser contexts.</p>
                  <div className="card-actions justify-end">
                    <div className="badge badge-primary">React Hook</div>
                  </div>
                </div>
              </div>

              <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <h2 className="card-title">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Features
                  </h2>
                  <ul className="list-disc list-inside text-left">
                    <li>Real-time theme synchronization</li>
                    <li>Cross-origin communication</li>
                    <li>Persistent theme storage</li>
                    <li>Custom React hook integration</li>
                  </ul>
                  <div className="card-actions justify-end">
                    <div className="badge badge-secondary">daisyUI</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Testing Instructions */}
            <div className="alert alert-warning mt-8">
              <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h3 className="font-bold">Bidirectional Synchronization Test</h3>
                <div className="text-sm">Open this React app alongside the vanilla JavaScript examples. Change themes in any application and watch them synchronize back and forth!</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Entry point for the application
export default App;