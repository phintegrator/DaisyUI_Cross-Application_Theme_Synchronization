/**
 * Unit Tests for ThemeSyncManager
 * Using Jest testing framework
 */

// Mock BroadcastChannel API
global.BroadcastChannel = class MockBroadcastChannel {
  constructor(name) {
    this.name = name;
    this.onmessage = null;
  }
  
  postMessage(data) {
    // Mock implementation
    setTimeout(() => {
      if (this.onmessage) {
        this.onmessage({ data });
      }
    }, 0);
  }
  
  close() {
    // Mock implementation
  }
};

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
};
global.localStorage = localStorageMock;

// Mock document
global.document = {
  documentElement: {
    setAttribute: jest.fn(),
    getAttribute: jest.fn()
  }
};

// Mock window
global.window = {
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
};

// Import ThemeSyncManager after mocking
const ThemeSyncManager = require('../theme-sync-manager.js');

describe('ThemeSyncManager', () => {
  let manager;
  
  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Reset localStorage mock
    localStorageMock.getItem.mockReturnValue(null);
    
    // Create new manager instance
    manager = new ThemeSyncManager({
      storageKey: 'test-theme',
      channelName: 'test-channel',
      defaultTheme: 'light'
    });
  });
  
  afterEach(() => {
    if (manager) {
      manager.destroy();
    }
  });

  test('should initialize with default theme', () => {
    expect(manager.getCurrentTheme()).toBe('light');
  });

  test('should use custom configuration', () => {
    const customManager = new ThemeSyncManager({
      storageKey: 'custom-theme',
      channelName: 'custom-channel',
      defaultTheme: 'dark'
    });
    
    expect(customManager.storageKey).toBe('custom-theme');
    expect(customManager.channelName).toBe('custom-channel');
    expect(customManager.defaultTheme).toBe('dark');
    
    customManager.destroy();
  });

  test('should set theme correctly', () => {
    manager.setTheme('dark');
    
    expect(manager.getCurrentTheme()).toBe('dark');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('test-theme', 'dark');
    expect(document.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'dark');
  });

  test('should apply theme to document', () => {
    manager.setTheme('synthwave');
    
    expect(document.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'synthwave');
  });

  test('should dispatch themechange event', () => {
    const mockEvent = { detail: { theme: 'dracula' } };
    const dispatchEventSpy = jest.spyOn(window, 'dispatchEvent');
    
    manager.setTheme('dracula');
    
    expect(dispatchEventSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: { theme: 'dracula' }
      })
    );
  });

  test('should broadcast theme changes', (done) => {
    const testChannel = new BroadcastChannel('test-channel');
    
    testChannel.onmessage = (event) => {
      expect(event.data.type).toBe('theme-change');
      expect(event.data.theme).toBe('cyberpunk');
      expect(event.data.timestamp).toBeDefined();
      done();
    };
    
    manager.setTheme('cyberpunk');
  });

  test('should load saved theme from localStorage', () => {
    localStorageMock.getItem.mockReturnValue('forest');
    
    const savedManager = new ThemeSyncManager({
      storageKey: 'test-theme',
      channelName: 'test-channel'
    });
    
    expect(savedManager.getCurrentTheme()).toBe('forest');
    
    savedManager.destroy();
  });

  test('should handle storage events', () => {
    const storageEvent = {
      key: 'test-theme',
      newValue: 'cupcake'
    };
    
    // Simulate storage event
    const storageCallback = window.addEventListener.mock.calls.find(
      call => call[0] === 'storage'
    )[1];
    
    storageCallback(storageEvent);
    
    expect(document.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'cupcake');
  });

  test('should handle BroadcastChannel messages', () => {
    const messageEvent = {
      data: {
        type: 'theme-change',
        theme: 'valentine'
      }
    };
    
    // Simulate BroadcastChannel message
    manager.channel.onmessage(messageEvent);
    
    expect(localStorageMock.setItem).toHaveBeenCalledWith('test-theme', 'valentine');
    expect(document.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'valentine');
  });

  test('should ignore irrelevant storage events', () => {
    const storageEvent = {
      key: 'other-key',
      newValue: 'some-value'
    };
    
    const originalAttribute = document.documentElement.setAttribute.mock.calls.length;
    
    // Simulate storage event
    const storageCallback = window.addEventListener.mock.calls.find(
      call => call[0] === 'storage'
    )[1];
    
    storageCallback(storageEvent);
    
    // Should not have called setAttribute
    expect(document.documentElement.setAttribute.mock.calls.length).toBe(originalAttribute);
  });

  test('should ignore irrelevant BroadcastChannel messages', () => {
    const messageEvent = {
      data: {
        type: 'other-type',
        theme: 'some-theme'
      }
    };
    
    const originalSetItem = localStorageMock.setItem.mock.calls.length;
    
    manager.channel.onmessage(messageEvent);
    
    // Should not have called setItem
    expect(localStorageMock.setItem.mock.calls.length).toBe(originalSetItem);
  });

  test('should detect system theme preference', () => {
    // Mock dark mode preference
    window.matchMedia.mockImplementation(query => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
    
    const systemManager = new ThemeSyncManager({
      storageKey: 'system-theme-test',
      defaultTheme: 'light'
    });
    
    // Should set to dark when system prefers dark and no saved theme exists
    expect(localStorageMock.setItem).toHaveBeenCalledWith('system-theme-test', 'dark');
    
    systemManager.destroy();
  });

  test('should clean up resources on destroy', () => {
    const closeSpy = jest.spyOn(manager.channel, 'close');
    
    manager.destroy();
    
    expect(closeSpy).toHaveBeenCalled();
  });
});