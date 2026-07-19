(function () {
  "use strict";

  // ===== DOM Ref =====
  const onlineDot = document.getElementById("onlineDot");
  const onlineText = document.getElementById("onlineText");
  const robotAvatar = document.getElementById("robotAvatar");
  const leftEye = document.getElementById("leftEye");
  const rightEye = document.getElementById("rightEye");
  const mouth = document.getElementById("mouth");
  const tail = document.getElementById("tail");
  const limbLeft = document.getElementById("limbLeft");
  const limbRight = document.getElementById("limbRight");
  const chatLog = document.getElementById("chatLog");
  const chatForm = document.getElementById("chatForm");
  const commandInput = document.getElementById("commandInput");
  const primaryBtn = document.querySelector(".primary-btn");
  const ghostBtn = document.querySelector(".ghost-btn");

  const API = "/api";

  // ===== Helpers =====
  function scrollChatToBottom() {
    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
  }

  function appendMessage(role, text, emotion) {
    const div = document.createElement("div");
    div.className = `message ${role}`;

    if (role === "bot" && emotion) {
      const badge = document.createElement("span");
      badge.className = "emotion-badge";
      badge.textContent = emotion;
      div.appendChild(badge);
    }

    div.appendChild(document.createTextNode(text));
    chatLog.appendChild(div);
    scrollChatToBottom();
  }

  function clearEyeMouthStyles() {
    if (leftEye)
      leftEye.className = "eye";
    if (rightEye)
      rightEye.className = "eye";
    if (mouth)
      mouth.className = "mouth";
  }

  // ===== Robot UI Updates =====
  function updateEyes(expression) {
    clearEyeMouthStyles();
    if (leftEye) leftEye.classList.add(expression);
    if (rightEye) rightEye.classList.add(expression);
  }

  function updateMouth(expression) {
    if (mouth) mouth.className = `mouth ${expression}`;
  }

  function animateTail() {
    if (tail) {
      tail.classList.remove("wag");
      void tail.offsetWidth;
      tail.classList.add("wag");
    }
  }

  function animateLimbs() {
    [limbLeft, limbRight].forEach((el) => {
      if (el) {
        el.classList.remove("active");
        void el.offsetWidth;
        el.classList.add("active");
      }
    });
  }

  function shakeAvatar() {
    if (robotAvatar) {
      robotAvatar.classList.remove("shake");
      void robotAvatar.offsetWidth;
      robotAvatar.classList.add("shake");
    }
  }

  function applyActionVisual(action) {
    const eyesExp = action.eyes || "smile";
    updateEyes(eyesExp);
    updateMouth(eyesExp);

    const servo = action.servo || {};
    if (servo.tail && servo.tail !== 0) animateTail();
    if ((servo.limb && servo.limb !== 0) || (servo.head && servo.head !== 0)) {
      animateLimbs();
      if (Math.abs(servo.head || 0) > 20) shakeAvatar();
    }
  }

  // ===== API Calls =====
  async function fetchStatus() {
    try {
      const res = await fetch(`${API}/robot`);
      if (!res.ok) throw new Error("离线");
      const data = await res.json();
      setOnline(true);
      const action = data.action || {};
      applyActionVisual(action);
    } catch {
      setOnline(false);
    }
  }

  async function sendCommand(text) {
    appendMessage("user", text);
    commandInput.value = "";
    if (chatForm) {
      chatForm.querySelector("button").disabled = true;
      commandInput.disabled = true;
    }

    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });

      if (!res.ok) {
        appendMessage("bot", "抱歉，指令处理失败，请稍后重试。");
        return;
      }

      const data = await res.json();
      appendMessage("bot", data.reply, data.action?.emotion);
      if (data.action) applyActionVisual(data.action);
      setOnline(true);
    } catch {
      appendMessage("bot", "无法连接服务，请检查网络或后端状态。");
      setOnline(false);
    } finally {
      if (chatForm) {
        chatForm.querySelector("button").disabled = false;
        commandInput.disabled = false;
      }
      commandInput.focus();
    }
  }

  function setOnline(isOnline) {
    if (isOnline) {
      onlineDot.classList.remove("offline");
      onlineText.textContent = "在线";
    } else {
      onlineDot.classList.add("offline");
      onlineText.textContent = "离线";
    }
  }

  // ===== Events =====
  if (chatForm) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = commandInput.value.trim();
      if (text) sendCommand(text);
    });
  }

  if (primaryBtn) {
    primaryBtn.addEventListener("click", () => {
      const cmd = primaryBtn.getAttribute("data-command") || "小宠小宠，陪我玩一会";
      sendCommand(cmd);
    });
  }

  if (ghostBtn) {
    ghostBtn.addEventListener("click", () => {
      const cmd = ghostBtn.getAttribute("data-command") || "进入浅睡眠";
      sendCommand(cmd);
    });
  }

  // ===== Init =====
  fetchStatus();

  // Periodically check robot status
  setInterval(fetchStatus, 15000);

  // Initial eye/mouth: happy (default)
  updateEyes("smile");
  updateMouth("smile");
})();
