import { getCurrentWindow } from '@tauri-apps/api/window';
import { X, Minus, Square, Maximize } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const checkMaximized = async () => {
      const appWindow = getCurrentWindow();
      setIsMaximized(await appWindow.isMaximized());
    };
    
    const appWindow = getCurrentWindow();
    const unlisten = appWindow.onResized(checkMaximized);
    
    checkMaximized();

    return () => {
        unlisten.then(f => f());
    }
  }, []);

  const minimize = async () => {
    await getCurrentWindow().minimize();
  };

  const toggleMaximize = async () => {
    const appWindow = getCurrentWindow();
    const maximized = await appWindow.isMaximized();
    if (maximized) {
      await appWindow.unmaximize();
      setIsMaximized(false);
    } else {
      await appWindow.maximize();
      setIsMaximized(true);
    }
  };

  const close = async () => {
    await getCurrentWindow().close();
  };

  return (
    <div data-tauri-drag-region className="titlebar">
      <div className="titlebar-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="23 7 16 12 23 17 23 7"></polygon>
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
        </svg>
        <span>VTool</span>
      </div>
      <div className="titlebar-controls">
        <button onClick={minimize} className="titlebar-button">
          <Minus size={16} />
        </button>
        <button onClick={toggleMaximize} className="titlebar-button">
          {isMaximized ? <Square size={14} /> : <Maximize size={14} />}
        </button>
        <button onClick={close} className="titlebar-button close">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
