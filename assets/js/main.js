(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* When public/index.html is opened directly via file://, folder links
     resolve to their index.html so browsing still works without a server. */
  if (window.location.protocol === "file:") {
    var localizeHref = function (href) {
      if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return href;
      var url = new URL(href, window.location.href);
      if (url.pathname.charAt(url.pathname.length - 1) === "/") {
        url.pathname += "index.html";
        return url.href;
      }
      return href;
    };
    document.querySelectorAll("a[href]").forEach(function (link) {
      link.setAttribute("href", localizeHref(link.getAttribute("href")));
    });
    document.querySelectorAll("[data-link]").forEach(function (button) {
      button.setAttribute("data-link", localizeHref(button.getAttribute("data-link")));
    });
  }

  /* Theme toggle: respects system preference until the user chooses. */
  var themeButtons = document.querySelectorAll("[data-theme-toggle]");
  themeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var current =
        root.dataset.theme ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      var next = current === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("xmlrxxx-theme", next);
      } catch (error) {}
      var label = next === "dark" ? "切换到浅色" : "切换到深色";
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    });
  });

  /* Mobile navigation */
  var menuToggle = document.querySelector("[data-menu-toggle]");
  var mainNav = document.getElementById("main-nav");
  if (menuToggle && mainNav) {
    var setMenu = function (open) {
      mainNav.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    };

    menuToggle.addEventListener("click", function () {
      setMenu(!mainNav.classList.contains("is-open"));
    });

    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        mainNav.classList.contains("is-open") &&
        !mainNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenu(false);
      }
    });
  }

  /* Desktop tools mega menu: hover, keyboard focus, Escape, outside click. */
  var navMenu = document.querySelector("[data-nav-menu]");
  if (navMenu) {
    var navTrigger = navMenu.querySelector(".nav-menu-trigger");
    var desktopMenu = window.matchMedia("(min-width: 901px)");
    var menuCloseTimer = null;
    var suppressFocusOpen = false;

    var setDesktopMenu = function (open) {
      if (menuCloseTimer) {
        clearTimeout(menuCloseTimer);
        menuCloseTimer = null;
      }
      if (!desktopMenu.matches) open = false;
      navMenu.classList.toggle("is-open", open);
      if (navTrigger) navTrigger.setAttribute("aria-expanded", open ? "true" : "false");
    };

    var scheduleMenuClose = function () {
      if (menuCloseTimer) clearTimeout(menuCloseTimer);
      menuCloseTimer = setTimeout(function () {
        setDesktopMenu(false);
      }, 120);
    };

    navMenu.addEventListener("mouseenter", function () {
      if (desktopMenu.matches) setDesktopMenu(true);
    });

    navMenu.addEventListener("mouseleave", function () {
      if (desktopMenu.matches) scheduleMenuClose();
    });

    navMenu.addEventListener("focusin", function () {
      if (desktopMenu.matches && !suppressFocusOpen) setDesktopMenu(true);
    });

    navMenu.addEventListener("focusout", function (event) {
      if (!navMenu.contains(event.relatedTarget)) scheduleMenuClose();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" || event.key === "Esc") {
        if (navMenu.classList.contains("is-open")) {
          setDesktopMenu(false);
          if (navTrigger) {
            suppressFocusOpen = true;
            navTrigger.focus();
            setTimeout(function () {
              suppressFocusOpen = false;
            }, 0);
          }
        }
      }
    });

    navMenu.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowDown" || !desktopMenu.matches) return;
      if (document.activeElement !== navTrigger) return;
      event.preventDefault();
      setDesktopMenu(true);
      var firstItem = navMenu.querySelector(".mega-item");
      if (firstItem) firstItem.focus();
    });

    document.addEventListener("click", function (event) {
      if (navMenu.classList.contains("is-open") && !navMenu.contains(event.target)) {
        setDesktopMenu(false);
      }
    });

    var handleMenuViewport = function () {
      if (!desktopMenu.matches && navMenu.classList.contains("is-open")) {
        setDesktopMenu(false);
      }
    };

    if (desktopMenu.addEventListener) {
      desktopMenu.addEventListener("change", handleMenuViewport);
    } else if (desktopMenu.addListener) {
      desktopMenu.addListener(handleMenuViewport);
    }
  }

  /* Header compact state + hero background parallax. */
  var header = document.querySelector(".site-header");
  var hero = document.querySelector("[data-hero]");

  var updateScroll = function () {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle("is-scrolled", y > 16);
    if (hero) {
      if (!reduceMotion.matches && window.innerWidth > 760) {
        hero.style.setProperty("--hero-shift", Math.min(y * 0.045, 24).toFixed(2) + "px");
        hero.style.setProperty("--wb-shift", (-Math.min(y * 0.012, 4)).toFixed(2) + "px");
      } else {
        hero.style.removeProperty("--hero-shift");
        hero.style.removeProperty("--wb-shift");
      }
    }
  };

  var scrollTicking = false;
  var requestScrollUpdate = function () {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateScroll();
    });
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateScroll();

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", requestScrollUpdate);
  } else if (reduceMotion.addListener) {
    reduceMotion.addListener(requestScrollUpdate);
  }

  /* Homepage workbench: switch preview + circular mask reveal. */
  var workbench = document.querySelector("[data-workbench]");
  if (workbench) {
    var stageWindow = workbench.querySelector(".stage-window");
    var dockItems = Array.prototype.slice.call(workbench.querySelectorAll("[data-dock]"));
    var shots = Array.prototype.slice.call(workbench.querySelectorAll("[data-shot]"));
    var stageName = workbench.querySelector("[data-stage-name]");
    var stageTitle = workbench.querySelector("[data-stage-title]");
    var stageDesc = workbench.querySelector("[data-stage-desc]");
    var stageLink = workbench.querySelector("[data-stage-link]");
    var activeDock = dockItems.filter(function (item) {
      return item.classList.contains("is-active");
    })[0];
    var currentSlug = activeDock ? activeDock.getAttribute("data-dock") : null;

    var playMaskReveal = function (button, figure) {
      if (!stageWindow || !figure || reduceMotion.matches) return;
      var winRect = stageWindow.getBoundingClientRect();
      var btnRect = button.getBoundingClientRect();
      var originX = Math.round(btnRect.left + btnRect.width / 2 - winRect.left);
      var originY = Math.round(btnRect.top + btnRect.height / 2 - winRect.top);
      var dx = Math.max(originX, winRect.width - originX);
      var dy = Math.max(originY, winRect.height - originY);
      var radius = Math.ceil(Math.sqrt(dx * dx + dy * dy));
      stageWindow.style.setProperty("--reveal-x", originX + "px");
      stageWindow.style.setProperty("--reveal-y", originY + "px");
      stageWindow.style.setProperty("--reveal-r", radius + "px");
      figure.classList.remove("is-mask-in");
      void figure.offsetWidth;
      figure.classList.add("is-mask-in");
      figure.addEventListener(
        "animationend",
        function () {
          figure.classList.remove("is-mask-in");
        },
        { once: true }
      );
    };

    var selectTool = function (button) {
      var slug = button.getAttribute("data-dock");
      var changed = currentSlug !== slug;
      var activeFigure = null;
      currentSlug = slug;

      dockItems.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });

      shots.forEach(function (shot) {
        var active = shot.getAttribute("data-shot") === slug;
        shot.classList.remove("is-mask-in");
        shot.classList.toggle("is-active", active);
        shot.hidden = !active;
        if (active) activeFigure = shot;
      });

      if (stageName) stageName.textContent = button.getAttribute("data-name") || "";
      if (stageTitle) {
        stageTitle.textContent =
          (button.getAttribute("data-name") || "") + " " + (button.getAttribute("data-cn") || "");
      }
      if (stageDesc) stageDesc.textContent = button.getAttribute("data-desc") || "";
      if (stageLink) stageLink.setAttribute("href", button.getAttribute("data-link") || "#");

      if (changed && activeFigure) playMaskReveal(button, activeFigure);
    };

    dockItems.forEach(function (button, index) {
      button.addEventListener("click", function () {
        selectTool(button);
      });

      button.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        var dir = event.key === "ArrowRight" ? 1 : -1;
        var next = dockItems[(index + dir + dockItems.length) % dockItems.length];
        next.focus();
        selectTool(next);
      });
    });
  }

  /* Scroll reveal: only elements below the fold animate in once. */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (revealItems.length && "IntersectionObserver" in window && !reduceMotion.matches) {
    revealItems.forEach(function (item) {
      var group = item.closest ? item.closest("[data-reveal-group]") : null;
      var peers = group ? Array.prototype.slice.call(group.querySelectorAll("[data-reveal]")) : [item];
      var index = peers.indexOf(item);
      if (index > 0) item.style.setProperty("--reveal-delay", Math.min(index * 55, 220) + "ms");
      if (item.getBoundingClientRect().top < window.innerHeight * 0.94) {
        item.classList.add("is-visible", "reveal-instant");
      }
    });

    root.classList.add("reveal-enabled");

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0 }
    );

    revealItems.forEach(function (item) {
      if (!item.classList.contains("is-visible")) revealObserver.observe(item);
    });
  }

  /* Gallery rails: make horizontal scroll areas keyboard-focusable only when scrollable. */
  var updateGalleryRails = function () {
    document.querySelectorAll("[data-gallery-rail]").forEach(function (rail) {
      if (rail.scrollWidth > rail.clientWidth + 4) {
        rail.setAttribute("tabindex", "0");
      } else {
        rail.removeAttribute("tabindex");
      }
    });
  };

  updateGalleryRails();
  window.addEventListener("resize", function () {
    window.requestAnimationFrame(updateGalleryRails);
  });
})();