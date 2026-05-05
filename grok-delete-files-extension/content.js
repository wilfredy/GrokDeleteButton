(() => {
  "use strict";

  const CONFIG = {
    BUTTON_ID: "grok-delete-all-btn",
    BUTTON_TEXT: "Delete all files",
    STOP_BUTTON_ID: "grok-stop-delete-btn",
    STOP_BUTTON_TEXT: "Stop",
    STATUS_ID: "grok-delete-status",
    BUTTON_STYLES: {
      backgroundColor: "white",
      color: "black",
      padding: "8px 12px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      marginBottom: "30px"
    },
    STOP_BUTTON_STYLES: {
      backgroundColor: "#dc2626",
      color: "white",
      padding: "8px 12px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      marginBottom: "30px",
      marginLeft: "8px"
    },
    STATUS_STYLES: {
      marginBottom: "12px",
      fontSize: "14px"
    },
    CONTAINER_SELECTOR: ".max-w-\\[50rem\\]",
    DELETE_BUTTON_SELECTOR: 'button[aria-label="Delete"]',
    CONFIRM_BUTTON_SELECTOR: 'button[aria-label="Confirm"]',
    DELAYS: {
      DELETE_BUTTON: 200,
      CONFIRM_BUTTON: 200,
      MODAL_RENDER: 500
    }
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let isDeleting = false;
  let shouldCancel = false;

  function setStatus(text) {
    const statusEl = document.getElementById(CONFIG.STATUS_ID);
    if (statusEl) {
      statusEl.textContent = text;
    }
  }

  function setButtonsState() {
    const deleteBtn = document.getElementById(CONFIG.BUTTON_ID);
    const stopBtn = document.getElementById(CONFIG.STOP_BUTTON_ID);

    if (deleteBtn) {
      deleteBtn.disabled = isDeleting;
      deleteBtn.style.opacity = isDeleting ? "0.7" : "1";
      deleteBtn.style.cursor = isDeleting ? "not-allowed" : "pointer";
    }

    if (stopBtn) {
      stopBtn.disabled = !isDeleting;
      stopBtn.style.opacity = isDeleting ? "1" : "0.6";
      stopBtn.style.cursor = isDeleting ? "pointer" : "not-allowed";
    }
  }

  async function deleteAll() {
    if (isDeleting) {
      return;
    }

    const deleteButtons = Array.from(
      document.querySelectorAll(CONFIG.DELETE_BUTTON_SELECTOR)
    );

    if (deleteButtons.length === 0) {
      setStatus("No files found to delete.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${deleteButtons.length} file(s)? This cannot be undone.`
    );
    if (!confirmed) {
      setStatus("Deletion canceled.");
      return;
    }

    isDeleting = true;
    shouldCancel = false;
    setButtonsState();

    let deletedCount = 0;
    const total = deleteButtons.length;

    try {
      for (const button of deleteButtons) {
        if (shouldCancel) {
          setStatus(`Stopped. Deleted ${deletedCount}/${total}`);
          return;
        }

        button.click();
        await sleep(CONFIG.DELAYS.DELETE_BUTTON);

        const confirmButton = document.querySelector(CONFIG.CONFIRM_BUTTON_SELECTOR);
        if (confirmButton) {
          confirmButton.click();
          deletedCount += 1;
          setStatus(`Deleted ${deletedCount}/${total}`);
          await sleep(CONFIG.DELAYS.CONFIRM_BUTTON);
        } else {
          await sleep(CONFIG.DELAYS.MODAL_RENDER);
          const delayedConfirmButton = document.querySelector(
            CONFIG.CONFIRM_BUTTON_SELECTOR
          );
          if (delayedConfirmButton) {
            delayedConfirmButton.click();
            deletedCount += 1;
            setStatus(`Deleted ${deletedCount}/${total}`);
            await sleep(CONFIG.DELAYS.CONFIRM_BUTTON);
          }
        }
      }

      setStatus(`Done. Deleted ${deletedCount}/${total}`);
    } finally {
      isDeleting = false;
      shouldCancel = false;
      setButtonsState();
    }
  }

  function addButton() {
    const container = document.querySelector(CONFIG.CONTAINER_SELECTOR);
    const hasButton = document.getElementById(CONFIG.BUTTON_ID);
    const hasStopButton = document.getElementById(CONFIG.STOP_BUTTON_ID);
    const hasStatus = document.getElementById(CONFIG.STATUS_ID);

    if (!container) {
      return;
    }

    if (!hasStatus) {
      const status = document.createElement("div");
      status.id = CONFIG.STATUS_ID;
      status.textContent = "Ready";
      Object.assign(status.style, CONFIG.STATUS_STYLES);
      container.insertBefore(status, container.firstChild);
    }

    if (!hasButton) {
      const button = document.createElement("button");
      button.id = CONFIG.BUTTON_ID;
      button.textContent = CONFIG.BUTTON_TEXT;
      Object.assign(button.style, CONFIG.BUTTON_STYLES);
      button.addEventListener("click", deleteAll);
      container.insertBefore(button, container.firstChild.nextSibling);
    }

    if (!hasStopButton) {
      const stopButton = document.createElement("button");
      stopButton.id = CONFIG.STOP_BUTTON_ID;
      stopButton.textContent = CONFIG.STOP_BUTTON_TEXT;
      Object.assign(stopButton.style, CONFIG.STOP_BUTTON_STYLES);
      stopButton.addEventListener("click", () => {
        shouldCancel = true;
        setStatus("Stopping...");
      });
      container.insertBefore(stopButton, container.firstChild.nextSibling.nextSibling);
    }

    setButtonsState();
  }

  const observer = new MutationObserver(addButton);
  observer.observe(document.body, { childList: true, subtree: true });

  addButton();
})();
