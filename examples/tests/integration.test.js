/**
 * Integration Tests for Cross-Application Theme Synchronization
 * Tests the interaction between multiple ThemeSyncManager instances
 */

// Mock BroadcastChannel API for cross-tab simulation
class MockBroadcastChannel {
  constructor(name) {
    this.name = name;
    this.onmessage = null;
    MockBroadcastChannel.channels[name] = this;
  }
  
  postMessage(data) {
    // Simulate message broadcasting to all channels with same name
    setTimeout(() => {
      Object.values(MockBroadcastChannel.channels[this.name]).forEach(channel => {
        if (channel !== this && channel.onmessage) {
          channel.onmessage({ data });
        }
      });
    }, 0);
  }
  
  close() {
    delete MockBroadcastChannel.channels[this.name];
  }
}

MockBroadcastChannel.channels = {};

// Mock localStorage
const localStorageMock = {
  data: {},
  getItem: function(key) {
    return this.data[key] || null;
  },
  setItem: function(key, value) {
    this.data[key] = value;
  },
  removeItem: function(key) {
    delete this.data[key];
  },
  clear: function() {
    this.data = {};
  }
};
global.localStorage = localStorageMock;

// Mock document for each instance
const createMockDocument = () => ({
  documentElement: {
    setAttribute: jest.fn(),
    getAttribute: jest.fn().mockReturnValue('light')
  }
});

// Mock window for each instance
const createMockWindow = () => ({
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
  matchMedia: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }))
});

global.BroadcastChannel = MockBroadcastChannel;

// Load ThemeSyncManager
const ThemeSyncManager = require('../theme-sync-manager.js');

describe('Cross-Application Theme Synchronization', () => {
  let app1Manager, app2Manager, app3Manager;
  let mockDoc1, mockDoc2, mockDoc3;
  let mockWin1, mockWin2, mockWin3;
  
  beforeEach(() => {
    // Clear localStorage
    localStorageMock.clear();
    
    // Clear BroadcastChannel channels
    MockBroadcastChannel.channels = {};
    
    // Create mock documents and windows for each app
    mockDoc1 = createMockDocument();
    mockDoc2 = createMockDocument();
    mockDoc3 = createMockDocument();
    
    mockWin1 = createMockWindow();
    mockWin2 = createMockWindow();
    mockWin3 = createMockWindow();
    
    // Mock global document and window for each manager
    global.document = mockDoc1;
    global.window = mockWin1;
    app1Manager = new ThemeSyncManager({
      storageKey: 'shared-theme',
      channelName: 'sync-channel'
    });
    
    global.document = mockDoc2;
    global.window = mockWin2;
    app2Manager = new ThemeSyncManager({
      storageKey: 'shared-theme',
      channelName: 'sync-channel'
    });
    
    global.document = mockDoc3;
    global.window = mockWin3;
    app3Manager = new ThemeSyncManager({
      storageKey: 'shared-theme',
      channelName: 'sync-channel'
    });
  });
  
  afterEach(() => {
    if (app1Manager) app1Manager.destroy();
    if (app2Manager) app2Manager.destroy();
    if (app3Manager) app3Manager.destroy();
  });

  test('should sync theme from app1 to app2 and app3', (done) => {
    let syncCount = 0;
    const expectedSyncs = 2; // app2 and app3 should receive the sync
    
    // Listen for theme changes in app2
    mockWin2.addEventListener.mockImplementation((event, callback) => {
      if (event === 'themechange') {
        callback({ detail: { theme: 'cyberpunk' } });
        syncCount++;
        if (syncCount === expectedSyncs) {
          expect(mockDoc2.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'cyberpunk');
          expect(mockDoc3.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'cyberpunk');
          done();
        }
      }
    });
    
    // Listen for theme changes in app3
    mockWin3.addEventListener.mockImplementation((event, callback) => {
      if (event === 'themechange') {
        callback({ detail: { theme: 'cyberpunk' } });
        syncCount++;
        if (syncCount === expectedSyncs) {
          expect(mockDoc2.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'cyberpunk');
          expect(mockDoc3.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'cyberpunk');
          done();
        }
      }
    });
    
    // Change theme in app1
    app1Manager.setTheme('cyberpunk');
  });

  test('should maintain theme consistency across all apps', () => {
    // Set theme in app1
    app1Manager.setTheme('forest');
    
    // All apps should have the same theme
    expect(app1Manager.getCurrentTheme()).toBe('forest');
    expect(app2Manager.getCurrentTheme()).toBe('forest');
    expect(app3Manager.getCurrentTheme()).toBe('forest');
  });

  test('should handle rapid theme changes', () => {
    const themes = ['dark', 'light', 'synthwave', 'cupcake', 'dracula'];
    
    themes.forEach(theme => {
      app1Manager.setTheme(theme);
    });
    
    // Final theme should be the last one set
    expect(app1Manager.getCurrentTheme()).toBe('dracula');
    expect(app2Manager.getCurrentTheme()).toBe('dracula');
    expect(app3Manager.getCurrentTheme()).toBe('dracula');
  });

  test('should load saved theme consistently across apps', () => {
    // Set initial theme
    localStorageMock.setItem('shared-theme', 'valentine');
    
    // Create new managers
    const newApp1 = new ThemeSyncManager({
      storageKey: 'shared-theme',
      channelName: 'sync-channel'
    });
    
    global.document = createMockDocument();
    global.window = createMockWindow();
    const newApp2 = new ThemeSyncManager({
      storageKey: 'shared-theme',
      channelName: 'sync-channel'
    });
    
    // Both should load the saved theme
    expect(newApp1.getCurrentTheme()).toBe('valentine');
    expect(newApp2.getCurrentTheme()).toBe('valentine');
    
    newApp1.destroy();
    newApp2.destroy();
  });

  test('should handle different storage keys independently', () => {
    // Create managers with different storage keys
    const privateApp1 = new ThemeSyncManager({
      storageKey: 'private-theme-1',
      channelName: 'sync-channel'
    });
    
    global.document = createMockDocument();
    global.window = createMockWindow();
    const privateApp2 = new ThemeSyncManager({
      storageKey: 'private-theme-2',
      channelName: 'sync-channel'
    });
    
    // Set different themes
    privateApp1.setTheme('dark');
    privateApp2.setTheme('light');
    
    // Should maintain different themes
    expect(privateApp1.getCurrentTheme()).toBe('dark');
    expect(privateApp2.getCurrentTheme()).toBe('light');
    
    privateApp1.destroy();
    privateApp2.destroy();
  });

  test('should handle different channel names independently', () => {
    // Create managers with different channel names
    const channelApp1 = new ThemeSyncManager({
      storageKey: 'shared-theme',
      channelName: 'channel-1'
    });
    
    global.document = createMockDocument();
    global.window = createMockWindow();
    const channelApp2 = new ThemeSyncManager({
      storageKey: 'shared-theme',
      channelName: 'channel-2'
    });
    
    // Set theme in channel 1
    channelApp1.setTheme('halloween');
    
    // Channel 2 should not be affected
    expect(channelApp1.getCurrentTheme()).toBe('halloween');
    expect(channelApp2.getCurrentTheme()).toBe('light'); // Default theme
    
    channelApp1.destroy();
    channelApp2.destroy();
  });

  test('should handle manager destruction gracefully', () => {
    // Destroy app2 manager
    app2Manager.destroy();
    
    // Set theme in app1
    app1Manager.setTheme('business');
    
    // app1 and app3 should sync, app2 should be unaffected
    expect(app1Manager.getCurrentTheme()).toBe('business');
    expect(app3Manager.getCurrentTheme()).toBe('business');
  });

  test('should handle localStorage events', () => {
    // Simulate localStorage event
    const storageEvent = {
      key: 'shared-theme',
      newValue: 'coffee'
    };
    
    // Trigger storage event in app2
    const storageCallback = mockWin2.addEventListener.mock.calls.find(
      call => call[0] === 'storage'
    )[1];
    
    storageCallback(storageEvent);
    
    // App2 should update its theme
    expect(mockDoc2.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'coffee');
  });
});