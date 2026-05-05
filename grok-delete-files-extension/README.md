# Grok Delete File Uploads (Chrome Extension)

This extension adds a **Delete all files** button on:

- `https://grok.com/files`

When clicked, it:

1. Clicks every visible delete button.
2. Waits for confirmation dialogs.
3. Clicks every confirm button.

## Install (Developer Mode)

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder: `grok-delete-files-extension`.
5. Open `https://grok.com/files` and use the **Delete all files** button.

## Notes

- The extension depends on Grok's current DOM selectors:
  - Delete: `button[aria-label="Delete"]`
  - Confirm: `button[aria-label="Confirm"]`
- If Grok changes its UI structure or labels, selectors may need updates in `content.js`.
