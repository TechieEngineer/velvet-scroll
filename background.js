chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, { action: "TOGGLE_UI" }).catch(() => {
      // Fallback if content script hasn't loaded yet on restricted pages
      console.log("Cannot run on this browser system page.");
    });
  }
});
