document.addEventListener("DOMContentLoaded", async () => {
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const saveBtn = document.getElementById("save");
  const status = document.getElementById("status");

  chrome.storage.sync.get(["wifiDidiUser", "wifiDidiPass"], (data) => {
    if (data.wifiDidiUser) usernameInput.value = data.wifiDidiUser;
    if (data.wifiDidiPass) passwordInput.value = data.wifiDidiPass;
  });

  saveBtn.addEventListener("click", () => {
    const user = usernameInput.value.trim();
    const pass = passwordInput.value.trim();
    chrome.storage.sync.set(
      { wifiDidiUser: user, wifiDidiPass: pass },
      () => {
        status.textContent = "✅ Saved!";
        setTimeout(() => (status.textContent = ""), 1500);
      }
    );
  });
});
