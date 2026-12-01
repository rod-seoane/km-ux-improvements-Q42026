import { useState, useCallback, useEffect } from 'react';

interface UseDropdownKeyboardOptions {
  itemCount: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function useDropdownKeyboard({ itemCount, onSelect, onClose }: UseDropdownKeyboardOptions) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [itemCount]);

  const handleKeyDown = useCallback(
    (e: { key: string; preventDefault: () => void; target?: EventTarget | null }) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex((prev) => Math.min(prev + 1, itemCount - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex((prev) => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          onSelect(activeIndex);
          break;
        case ' ':
          if (e.target instanceof HTMLInputElement) return;
          e.preventDefault();
          onSelect(activeIndex);
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
        case 'Home':
          e.preventDefault();
          setActiveIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setActiveIndex(itemCount - 1);
          break;
        default:
          return;
      }
    },
    [itemCount, onSelect, onClose, activeIndex]
  );

  return { activeIndex, setActiveIndex, handleKeyDown };
}
