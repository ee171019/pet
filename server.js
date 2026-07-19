const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const hardwareModules = [
  {
    name: "ESP32-S3 主控",
    status: "online",
    description: "负责 WiFi/蓝牙、舵机、传感器和语音模块串口通信。",
    metrics: { voltage: "5.0V", latency: "38ms", temperature: "36℃" }
  },
  {
    name: "AI 语音机芯盒",
    status: "online",
    description: "支持唤醒词、离线语音识别和在线 AI 对话。",
    metrics: { mode: "离线识别", wakeWord: "小宠小宠", noise: "低" }
  },
  {
    name: "SG90 舵机组",
    status: "online",
    description: "头部、肢体、尾巴 3 路动作执行。",
    metrics: { count: 3, range: "0-180°", delay: "<50ms" }
  },
  {
    name: "OLED 眼部显示",
    status: "online",
    description: "0.96 寸 I2C OLED，用于表情和状态显示。",
    metrics: { resolution: "128×64", brightness: "82%", expression: "开心" }
  },
  {
    name: "供电续航",
    status: "warning",
    description: "1500mAh 锂电池、TP4056 充电和 5V 升压模块。",
    metrics: { battery: "76%", current: "185mA", endurance: "约3.4小时" }
  }
];

const actions = [
  {
    id: "happy",
    name: "开心撒娇",
    emotion: "开心",
    servo: { head: 25, limb: 35, tail: 70 },
    sound: "轻快叫声",
    eyes: "smile",
    description: "头部轻摆、尾巴快速晃动，适合用户靠近或呼唤时触发。"
  },
  {
    id: "curious",
    name: "好奇观察",
    emotion: "好奇",
    servo: { head: -35, limb: 10, tail: 25 },
    sound: "短促提示音",
    eyes: "wide",
    description: "头部转向声源，眼睛放大，模拟观察环境。"
  },
  {
    id: "sleepy",
    name: "浅睡眠",
    emotion: "困倦",
    servo: { head: 0, limb: 0, tail: 0 },
    sound: "低功耗静音",
    eyes: "sleep",
    description: "30 秒无互动后进入浅睡眠，等待语音或按键唤醒。"
  },
  {
    id: "wake",
    name: "唤醒伸展",
    emotion: "清醒",
    servo: { head: 15, limb: 55, tail: 35 },
    sound: "开机欢迎音",
    eyes: "awake",
    description: "从休眠中唤醒，执行伸展动作并显示欢迎表情。"
  },
  {
    id: "guard",
    name: "警觉守护",
    emotion: "警觉",
    servo: { head: 45, limb: 20, tail: 10 },
    sound: "警示提示音",
    eyes: "focus",
    description: "检测到异常声音时转向声源，降低尾部动作幅度。"
  },
  {
    id: "play",
    name: "互动玩耍",
    emotion: "兴奋",
    servo: { head: -20, limb: 65, tail: 85 },
    sound: "玩耍音效",
    eyes: "star",
    description: "肢体摆动配合尾巴快速晃动，适合按键触发互动。"
  },
  {
    id: "comfort",
    name: "安抚陪伴",
    emotion: "温和",
    servo: { head: 8, limb: 12, tail: 18 },
    sound: "柔和陪伴音",
    eyes: "soft",
    description: "缓慢动作和柔和表情，用于陪伴模式。"
  },
  {
    id: "ota",
    name: "升级待机",
    emotion: "维护",
    servo: { head: 0, limb: 0, tail: 5 },
    sound: "升级提示音",
    eyes: "loading",
    description: "WiFi/蓝牙 OTA 升级前的安全待机姿态。"
  }
];

const budget = [
  { category: "核心智能控制模块", amount: 148 },
  { category: "仿生动作执行模块", amount: 60 },
  { category: "供电续航模块", amount: 35 },
  { category: "外观与交互配件", amount: 78 },
  { category: "辅助焊接与固定配件", amount: 41 },
  { category: "研发辅助与算力", amount: 37 }
];

const timeline = [
  { stage: "硬件结构设计 + 3D 打印支架", long: "28周", short: "6周", priority: "最高" },
  { stage: "底层驱动与软件算法开发", long: "28周", short: "6周", priority: "最高" },
  { stage: "硬件组装与功能调试", long: "2-3周", short: "2-3周", priority: "高" },
  { stage: "批量组装与品控优化", long: "1-2周", short: "1-2周", priority: "中" }
];

let robotState = {
  online: true,
  battery: 76,
  mode: "互动模式",
  emotion: "开心",
  activeActionId: "happy",
  lastCommand: "系统初始化完成",
  sleepCountdown: 30,
  updatedAt: new Date().toISOString()
};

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

function getAction(actionId) {
  return actions.find((item) => item.id === actionId) || actions[0];
}

function applyAction(actionId, commandText) {
  const action = getAction(actionId);
  robotState = {
    ...robotState,
    mode: actionId === "sleepy" ? "浅睡眠" : "互动模式",
    emotion: action.emotion,
    activeActionId: action.id,
    lastCommand: commandText,
    sleepCountdown: actionId === "sleepy" ? 0 : 30,
    updatedAt: new Date().toISOString()
  };
  return action;
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "仿生宠物后端服务运行中" });
});

app.get("/api/robot", (req, res) => {
  const action = getAction(robotState.activeActionId);
  res.json({ state: robotState, action, modules: hardwareModules });
});

app.get("/api/actions", (req, res) => {
  res.json(actions);
});

app.post("/api/actions/:id/trigger", (req, res) => {
  const action = actions.find((item) => item.id === req.params.id);
  if (!action) {
    return res.status(404).json({ message: "未找到该动作" });
  }

  applyAction(action.id, `手动触发：${action.name}`);
  res.json({
    message: `已触发动作：${action.name}`,
    state: robotState,
    action
  });
});

app.post("/api/chat", (req, res) => {
  const text = String(req.body?.text || "").trim();
  if (!text) {
    return res.status(400).json({ message: "请输入语音或文字指令" });
  }

  const matched = commandRules.find((rule) =>
    rule.keys.some((key) => text.toLowerCase().includes(key.toLowerCase()))
  );
  const selected = matched || commandRules[7];
  const action = applyAction(selected.actionId, `语音/文字指令：${text}`);

  res.json({
    reply: matched ? selected.reply : "我听到你啦，先用开心撒娇回应你。",
    intent: matched ? selected.actionId : "fallback",
    state: robotState,
    action
  });
});

app.get("/api/budget", (req, res) => {
  const total = budget.reduce((sum, item) => sum + item.amount, 0);
  res.json({ total, items: budget });
});

app.get("/api/timeline", (req, res) => {
  res.json(timeline);
});

app.use((req, res) => {
  res.status(404).json({ message: "接口不存在" });
});

if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`仿生宠物交互服务已启动：http://localhost:${PORT}`);
    console.log(`公网部署后可使用平台分配的网址随时随地访问`);
  });
}

module.exports = app;
