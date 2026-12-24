(function () {
  "use strict";

  var root = document.documentElement;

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

  /* Homepage workbench: switch the preview without loading a new page. */
  var workbench = document.querySelector("[data-workbench]");
  if (workbench) {
    var dockItems = Array.prototype.slice.call(workbench.querySelectorAll("[data-dock]"));
    var shots = Array.prototype.slice.call(workbench.querySelectorAll("[data-shot]"));
    var stageName = workbench.querySelector("[data-stage-name]");
    var stageTitle = workbench.querySelector("[data-stage-title]");
    var stageDesc = workbench.querySelector("[data-stage-desc]");
    var stageLink = workbench.querySelector("[data-stage-link]");

    var selectTool = function (button) {
      var slug = button.getAttribute("data-dock");

      dockItems.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", active ? "true" : "false");
      });

      shots.forEach(function (shot) {
        var active = shot.getAttribute("data-shot") === slug;
        shot.classList.toggle("is-active", active);
        shot.hidden = !active;
      });

      if (stageName) stageName.textContent = button.getAttribute("data-name") || "";
      if (stageTitle) {
        stageTitle.textContent =
          (button.getAttribute("data-name") || "") + " " + (button.getAttribute("data-cn") || "");
      }
      if (stageDesc) stageDesc.textContent = button.getAttribute("data-desc") || "";
      if (stageLink) stageLink.setAttribute("href", button.getAttribute("data-link") || "#");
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
})();