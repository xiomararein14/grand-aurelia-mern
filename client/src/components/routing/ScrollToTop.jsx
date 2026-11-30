import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function ScrollToTop() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (hash) {
        const element = document.getElementById(hash.slice(1));

        if (element) {
          const header = document.querySelector(".site-header");
          const headerHeight = header?.offsetHeight || 0;

          const position =
            element.getBoundingClientRect().top +
            window.scrollY -
            headerHeight -
            16;

          window.scrollTo({
            top: Math.max(0, position),
            behavior: "instant",
          });

          return;
        }
      }

      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key]);

  return null;
}

export default ScrollToTop;
