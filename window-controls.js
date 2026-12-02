(() => {
  const windows = Array.from(document.querySelectorAll(".win98-window"));
  const taskTabs = Array.from(document.querySelectorAll(".task-tab"));
  const taskTabByWindow = new Map(
    windows.map((window, index) => [window, taskTabs[index]])
  );
  const windowByTaskTab = new Map(
    windows.map((window, index) => [taskTabs[index], window])
  );
  const taskbarLeft = document.querySelector(".taskbar-left");
  let startButton = taskbarLeft && taskbarLeft.querySelector(".start-btn");
  const clock = document.querySelector("#system-clock");

  if (taskbarLeft && startButton) {
    const shortcuts = [
      { href: "index.html", icon: "img/peace-library.png", label: "Peace Library" },
      { href: "browser.html", icon: "img/internet.png", label: "Browse Internet" },
      { href: "computer.html", icon: "img/computer.png", label: "My Computer" }
    ];

    shortcuts.forEach((shortcut, index) => {
      const link = document.createElement("a");
      link.className = "win98-btn taskbar-shortcut";
      link.href = shortcut.href;
      link.title = shortcut.label;
      link.setAttribute("aria-label", shortcut.label);

      const icon = document.createElement("img");
      icon.src = shortcut.icon;
      icon.alt = "";

      const label = document.createElement("span");
      label.className = "taskbar-shortcut-label";
      label.textContent = shortcut.label;
      link.append(icon, label);
      taskbarLeft.insertBefore(link, startButton.nextSibling);
      startButton = link;
    });
  }

  if (clock && clock.parentElement) {
    const rightSide = document.createElement("div");
    rightSide.className = "taskbar-right";

    const clippy = document.createElement("a");
    clippy.className = "win98-btn taskbar-shortcut clippy-task-shortcut";
    clippy.href = "clippy.html";
    clippy.title = "Clippy Assistant";
    clippy.setAttribute("aria-label", "Open Clippy Assistant");

    const clippyIcon = document.createElement("img");
    clippyIcon.src = "img/clippy2.png";
    clippyIcon.alt = "";
    clippy.append(clippyIcon);

    clock.parentElement.insertBefore(rightSide, clock);
    rightSide.append(clippy, clock);
  }

  document.querySelectorAll(".title-controls span").forEach((control) => {
    const symbol = control.textContent.trim();
    const action = symbol === "_" ? "minimize" : symbol.toLowerCase() === "x" ? "close" : null;

    if (action) {
      control.classList.add("window-control");
      control.dataset.action = action;
      control.setAttribute("role", "button");
      control.setAttribute("aria-label", action === "minimize" ? "Minimize window" : "Close window");
      control.tabIndex = 0;
    } else {
      control.setAttribute("aria-hidden", "true");
      control.title = "Maximize is unavailable";
    }
  });

  taskTabs.forEach((taskTab) => {
    taskTab.setAttribute("role", "button");
    taskTab.setAttribute("aria-label", `Restore ${taskTab.textContent.trim()}`);
    taskTab.tabIndex = 0;
  });

  const activate = (target) => {
    if (target.classList.contains("window-control")) {
      const window = target.closest(".win98-window");
      if (!window) return;

      if (target.dataset.action === "minimize") {
        window.hidden = true;
      } else if (target.dataset.action === "close") {
        window.hidden = true;
        const taskTab = taskTabByWindow.get(window);
        if (taskTab) taskTab.hidden = true;
      }
      return;
    }

    const window = windowByTaskTab.get(target);
    if (window) window.hidden = false;
  };

  document.addEventListener("click", (event) => {
    const target = event.target.closest(".window-control, .task-tab");
    if (target) activate(target);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = event.target.closest(".window-control, .task-tab");
    if (!target) return;
    event.preventDefault();
    activate(target);
  });

  if (clock) {
    const updateClock = () => {
      const now = new Date();
      clock.textContent = new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit"
      }).format(now);
      clock.dateTime = now.toISOString();
    };

    updateClock();
    window.setInterval(updateClock, 1000);
  }

  const offlineScreen = document.createElement("section");
  offlineScreen.className = "system-error-screen";
  offlineScreen.hidden = true;
  offlineScreen.setAttribute("role", "alertdialog");
  offlineScreen.setAttribute("aria-modal", "true");
  offlineScreen.setAttribute("aria-labelledby", "system-error-title");
  offlineScreen.setAttribute("aria-describedby", "system-error-message");
  offlineScreen.innerHTML = `
    <div class="system-error-dialog">
      <h1 class="system-error-title" id="system-error-title">Windows 98x - Network Error</h1>
      <p id="system-error-message">A connection error has occurred. The Peace Library website cannot reach the network.</p>
      <p class="system-error-code">Error: NETWORK_UNREACHABLE</p>
      <p>Check your Wi-Fi or network connection, then select Retry. You can also continue using pages already available on this computer.</p>
      <div class="system-error-actions">
        <button class="win98-btn" type="button" data-offline-action="retry">Retry</button>
        <button class="win98-btn" type="button" data-offline-action="continue">Continue Offline</button>
      </div>
    </div>
  `;
  document.body.append(offlineScreen);

  let previouslyFocusedElement = null;

  const showOfflineScreen = () => {
    if (!offlineScreen.hidden) return;
    previouslyFocusedElement = document.activeElement;
    offlineScreen.hidden = false;
    offlineScreen.querySelector('[data-offline-action="retry"]').focus();
  };

  const hideOfflineScreen = () => {
    if (offlineScreen.hidden) return;
    offlineScreen.hidden = true;
    if (previouslyFocusedElement && previouslyFocusedElement.isConnected) {
      if (previouslyFocusedElement !== document.body) {
        previouslyFocusedElement.focus();
      } else {
        document.activeElement.blur();
      }
    }
  };

  offlineScreen.addEventListener("click", (event) => {
    const action = event.target.closest("[data-offline-action]");
    if (!action) return;

    if (action.dataset.offlineAction === "retry") {
      window.location.reload();
    } else {
      hideOfflineScreen();
    }
  });

  offlineScreen.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideOfflineScreen();
      return;
    }
    if (event.key !== "Tab") return;

    const buttons = Array.from(offlineScreen.querySelectorAll("button"));
    const firstButton = buttons[0];
    const lastButton = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === firstButton) {
      event.preventDefault();
      lastButton.focus();
    } else if (!event.shiftKey && document.activeElement === lastButton) {
      event.preventDefault();
      firstButton.focus();
    }
  });

  window.addEventListener("offline", showOfflineScreen);
  window.addEventListener("online", hideOfflineScreen);
  if (!navigator.onLine) showOfflineScreen();
})();
