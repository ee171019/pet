/* =====================================================
 * 仿生宠物交互页面 - 纯前端静态版
 * 不依赖任何后端 API，所有动作在本地数据中匹配
 * ===================================================== */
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

  // ===== Action Data (8 preset emotions) =====
  const actions = [
    {
      id: "happy", name: "开心撒娇", emotion: "开心",
      servo: { head: 25, limb: 35, tail: 70 },
      eyes: "smile",
      description: "头部轻摆、尾巴快速晃动，适合用户靠近或呼唤时触发。"
    },
    {
      id: "curious", name: "好奇观察", emotion: "好奇",
      servo: { head: -35, limb: 10, tail: 25 },
      eyes: "wide",
      description: "头部转向声源，眼睛放大，模拟观察环境。"
    },
    {
      id: "sleepy", name: "浅睡眠", emotion: "困倦",
      servo: { head: 0, limb: 0, tail: 0 },
      eyes: "sleep",
      description: "30 秒无互动后进入浅睡眠，等待语音或按键唤醒。"
    },
    {
      id: "wake", name: "唤醒伸展", emotion: "清醒",
      servo: { head: 15, limb: 55, tail: 35 },
      eyes: "awake",
      description: "从休眠中唤醒，执行伸展动作并显示欢迎表情。"
    },
    {
      id: "guard", name: "警觉守护", emotion: "警觉",
      servo: { head: 45, limb: 20, tail: 10 },
      eyes: "focus",
      description: "检测到异常声音时转向声源，降低尾部动作幅度。"
    },
    {
      id: "play", name: "互动玩耍", emotion: "兴奋",
      servo: { head: -20, limb: 65, tail: 85 },
      eyes: "star",
      description: "肢体摆动配合尾巴快速晃动，适合按键触发互动。"
    },
    {
      id: "comfort", name: "安抚陪伴", emotion: "温和",
      servo: { head: 8, limb: 12, tail: 18 },
      eyes: "soft",
      description: "缓慢动作和柔和表情，用于陪伴模式。"
    },
    {
      id: "ota", name: "升级待机", emotion: "维护",
      servo: { head: 0, limb: 0, tail: 5 },
      eyes: "loading",
      description: "WiFi/蓝牙 OTA 升级前的安全待机姿态。"
    }
  ];

  // ===== Command Rules (keyword → action) =====
  const commandRules = [
    { keys: ["睡", "休眠", "安静"], actionId: "sleepy", reply: "已进入浅睡眠模式，功耗降低至约 5mA。" },
    { keys: ["醒", "起来", "唤醒"], actionId: "wake", reply: "我醒啦，正在执行唤醒伸展动作。" },
    { keys: ["玩", "互动", "转圈"], actionId: "play", reply: "进入互动玩耍模式，尾巴和肢体开始联动。" },
    { keys: ["看", "谁", "声音", "好奇"], actionId: "curious", reply: "检测到声音来源，正在好奇观察。" },
    { keys: ["守护", "警觉", "异常"], actionId: "guard", reply: "已切换到警觉守护模式。" },
    { keys: ["陪", "安抚", "乖"], actionId: "comfort", reply: "进入安抚陪伴模式，动作将保持柔和。" },
    { keys: ["升级", "ota", "固件"], actionId: "ota", reply: "进入升级待机姿态，可准备 OTA 固件更新。" },
    { keys: ["开心", "撒娇", "喜欢"], actionId: "happy", reply: "收到喜欢指令，正在开心撒娇。" }
  ];

  // ===== Helpers =====
  function scrollChatToBottom() {
    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
  }

  function appendMessage(role, text, emotion) {
    if (!chatLog) return;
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
    if (leftEye) leftEye.className = "eye";
    if (rightEye) rightEye.className = "eye";
    if (mouth) mouth.className = "mouth";
  }

  function setOnline(isOnline) {
    if (!onlineDot || !onlineText) return;
    if (isOnline) {
      onlineDot.classList.remove("offline");
      onlineText.textContent = "本地运行";
    } else {
      onlineDot.classList.add("offline");
      onlineText.textContent = "离线";
    }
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

  // ===== Local command processing =====
  function matchAction(text) {
    const lowerText = text.toLowerCase();
    const matched = commandRules.find((rule) =>
      rule.keys.some((key) => lowerText.includes(key.toLowerCase()))
    );
    return matched || commandRules[7]; // default to "happy"
  }

  function processCommand(text) {
    const matched = matchAction(text);
    const action = actions.find((a) => a.id === matched.actionId) || actions[0];
    return {
      reply: matched.reply,
      emotion: action.emotion,
      action
    };
  }

  // ===== Public API =====
  function sendCommand(text) {
    if (!text) return;
    appendMessage("user", text);
    if (commandInput) commandInput.value = "";
    if (chatForm) {
      const btn = chatForm.querySelector("button");
      if (btn) btn.disabled = true;
      if (commandInput) commandInput.disabled = true;
    }

    // Simulate brief thinking delay
    setTimeout(() => {
      const result = processCommand(text);
      appendMessage("bot", result.reply, result.emotion);
      if (result.action) applyActionVisual(result.action);
      setOnline(true);

      if (chatForm) {
        const btn = chatForm.querySelector("button");
        if (btn) btn.disabled = false;
        if (commandInput) commandInput.disabled = false;
      }
      if (commandInput) commandInput.focus();
    }, 250);
  }

  // ===== Events =====
  if (chatForm) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = commandInput ? commandInput.value.trim() : "";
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
  setOnline(true);
  updateEyes("smile");
  updateMouth("smile");
  animateTail();

  // Occasional ambient idle animation
  setInterval(() => {
    if (tail && !tail.classList.contains("wag")) {
      // Subtle idle breath
    }
  }, 5000);
})();
