(function () {
  const { useState, useEffect, useRef } = window.React;

  /**
   * 2-Layer Sticky Flexible Headers Hook
   * - Measures top controlling header height dynamically via ResizeObserver
   * - Tucks controlling header + filter bar smoothly on scroll-down
   * - Glides them back immediately on slight scroll-up
   */
  function useStickyHeader() {
    const headerRef = useRef(null);
    const [controlsHidden, setControlsHidden] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [headerHeight, setHeaderHeight] = useState(0);

    // Measure header height dynamically (handles resize, mobile wrap, font load)
    useEffect(() => {
      const el = headerRef.current;
      if (!el) return;

      const updateHeight = () => {
        const h = Math.round(el.getBoundingClientRect().height);
        setHeaderHeight(h);
        document.documentElement.style.setProperty('--ctrl-header-h', `${h}px`);
      };

      updateHeight();
      let ro = null;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(updateHeight);
        ro.observe(el);
      }
      window.addEventListener('resize', updateHeight);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(updateHeight).catch(() => {});
      }

      return () => {
        if (ro) ro.disconnect();
        window.removeEventListener('resize', updateHeight);
      };
    }, []);

    // Track scroll direction with gentle hysteresis
    useEffect(() => {
      let lastY = window.scrollY || 0;
      let ticking = false;

      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const y = window.scrollY || 0;
          const delta = y - lastY;

          setIsScrolled(y > 8);

          if (y <= 48) {
            setControlsHidden(false);
          } else if (delta > 10 && y > 110) {
            setControlsHidden(true);
          } else if (delta < -6) {
            setControlsHidden(false);
          }

          lastY = y;
          ticking = false;
        });
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Keep --context-top synced so Reading Context Layer sits seamlessly with 0 gap
    useEffect(() => {
      const topOffset = controlsHidden ? 0 : headerHeight;
      document.documentElement.style.setProperty('--context-top', `${topOffset}px`);
    }, [controlsHidden, headerHeight]);

    return { headerRef, controlsHidden, isScrolled, headerHeight };
  }

  window.useStickyHeader = useStickyHeader;
})();
