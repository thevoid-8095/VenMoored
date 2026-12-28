chrome.runtime.onMessage.addListener((message, sender) => {
    if (message === "on-mooted" && sender.tab) {
        chrome.action.setIcon({ path: "logo.png", tabId: sender.tab.id });
    }
});