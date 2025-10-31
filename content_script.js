(async function() {
  const { wifiDidiUser: USERNAME, wifiDidiPass: PASSWORD } = await new Promise((resolve) => {
    chrome.storage.sync.get(["wifiDidiUser", "wifiDidiPass"], resolve);
  });

  if (!USERNAME || !PASSWORD) {
    console.log("WiFi Didi AutoFill: No credentials saved.");
    return;
  }

  function dispatchInput(el) {
    if (!el) return;
    el.focus && el.focus();
    const ev = new Event("input", { bubbles: true });
    el.dispatchEvent(ev);
  }

  function tryFillAndSubmit() {
    const usernameEl =
      document.querySelector('input[name="username"]') ||
      document.querySelector('input[placeholder*="نام کاربری"]') ||
      document.querySelector('input[type="text"]');

    const passwordEl =
      document.querySelector('input[name="password"]') ||
      document.querySelector('input[placeholder*="کلمه"]') ||
      document.querySelector('input[type="password"]');

    const formEl =
      document.querySelector("form#loginForm") ||
      (usernameEl && usernameEl.form) ||
      document.querySelector("form");

    const submitButton = formEl
      ? formEl.querySelector('button[type="submit"]')
      : document.querySelector('button[type="submit"]');

    if (!usernameEl || !passwordEl || !formEl) return false;

    usernameEl.value = USERNAME;
    dispatchInput(usernameEl);
    passwordEl.value = PASSWORD;
    dispatchInput(passwordEl);

    setTimeout(() => {
      let clicked = false;
      if (submitButton) {
        submitButton.click();
        clicked = true;
      } else {
        const buttons = Array.from(document.querySelectorAll("button"));
        for (const b of buttons) {
          if ((b.textContent || b.innerText || "").trim().includes("ورود")) {
            b.click();
            clicked = true;
            break;
          }
        }
      }

      if (!clicked) {
        try {
          formEl.submit();
        } catch (e) {
          const ev = new Event("submit", { bubbles: true, cancelable: true });
          formEl.dispatchEvent(ev);
        }
      }
    }, 200);

    return true;
  }

  const maxAttempts = 40;
  let attempts = 0;
  const interval = setInterval(() => {
    attempts++;
    const ok = tryFillAndSubmit();
    if (ok) {
      clearInterval(interval);
      console.log("WiFi Didi AutoFill: filled and submitted.");
    } else if (attempts >= maxAttempts) {
      clearInterval(interval);
      console.log("WiFi Didi AutoFill: form not found.");
    }
  }, 250);

  const observer = new MutationObserver(() => {
    if (tryFillAndSubmit()) observer.disconnect();
  });
  observer.observe(document.documentElement || document.body, {
    childList: true,
    subtree: true,
  });
})();
