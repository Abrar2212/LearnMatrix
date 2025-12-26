import { useState, useEffect } from 'react';

export const useResizablePanels = (initialHeight: number = 300, initialWidth: number = 50) => {
  const [outputHeight, setOutputHeight] = useState(initialHeight);
  const [leftPanelWidth, setLeftPanelWidth] = useState(initialWidth);
  const [isResizing, setIsResizing] = useState(false);
  const [isResizingPanel, setIsResizingPanel] = useState(false);
  const [initialMouseY, setInitialMouseY] = useState(0);
  const [initialHeightVal, setInitialHeightVal] = useState(initialHeight);
  const [initialMouseX, setInitialMouseX] = useState(0);
  const [initialWidthVal, setInitialWidthVal] = useState(initialWidth);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    setInitialMouseY(e.clientY);
    setInitialHeightVal(outputHeight);
  };

  const handleVerticalDividerMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizingPanel(true);
    setInitialMouseX(e.clientX);
    setInitialWidthVal(leftPanelWidth);
  };

  useEffect(() => {
    let animationFrameId: number;
    let lastHeight = initialHeightVal;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);

      animationFrameId = requestAnimationFrame(() => {
        const delta = initialMouseY - e.clientY;
        const newHeight = Math.max(150, Math.min(800, initialHeightVal + delta));
        if (newHeight !== lastHeight) {
          lastHeight = newHeight;
          setOutputHeight(newHeight);
        }
      });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'row-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, initialMouseY, initialHeightVal]);

  useEffect(() => {
    let animationFrameId: number;
    let lastWidth = initialWidthVal;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingPanel) return;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);

      animationFrameId = requestAnimationFrame(() => {
        const container = document.querySelector('.problem-container');
        if (!container) return;

        const containerRect = container.getBoundingClientRect();
        const delta = e.clientX - initialMouseX;
        const deltaPercent = (delta / containerRect.width) * 100;
        const newLeftWidth = Math.max(20, Math.min(80, initialWidthVal + deltaPercent));

        if (newLeftWidth !== lastWidth) {
          lastWidth = newLeftWidth;
          setLeftPanelWidth(newLeftWidth);
        }
      });
    };

    const handleMouseUp = () => {
      setIsResizingPanel(false);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };

    if (isResizingPanel) {
      document.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizingPanel, initialMouseX, initialWidthVal]);

  return {
    outputHeight,
    setOutputHeight,
    leftPanelWidth,
    setLeftPanelWidth,
    isResizing,
    isResizingPanel,
    handleMouseDown,
    handleVerticalDividerMouseDown,
  };
};
