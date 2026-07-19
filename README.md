# 仿生宠物机器人交互页面网页版

这是根据《仿款宠物机器人开发方案（无毛绒玩偶）》生成的前后端示例项目。项目包含仿生宠物封面和语音/文字交互指令栏，可用于模拟 ESP32-S3 宠物机器人的语音指令、动作反馈和情绪表情。

## 技术栈

- 前端：原生 HTML、CSS、JavaScript
- 后端：Node.js、Express
- 通信方式：REST API

## 项目结构

```text
bionic-pet-web/
├── Dockerfile
├── render.yaml
├── package.json
├── server.js
├── README.md
└── public/
    ├── index.html
    ├── styles.css
    └── app.js
```

## 启动方式

在项目目录中执行：

```bash
npm install
npm start
```

启动后访问：

```text
http://localhost:3000
```

如果要让手机、平板、其他电脑在任何地方都能打开，需要部署到公网平台。部署成功后，平台会给你一个类似下面的公网网址：

```text
https://bionic-pet-web.onrender.com
```

以后任何设备都打开这个公网网址，不再使用 `localhost`。

## 公网部署方式

### 方式一：Render 部署

1. 把整个项目上传到 GitHub。
2. 打开 Render，新建 `Web Service`。
3. 连接你的 GitHub 仓库。
4. Build Command 填：

```bash
npm install
```

5. Start Command 填：

```bash
npm start
```

6. 部署完成后，Render 会生成一个公网网址，手机、平板、电脑都可以直接访问。

项目里已经提供 `render.yaml`，如果 Render 识别到该文件，也可以按配置自动部署。

### 方式二：Docker 部署

如果你有云服务器，可以使用 Docker：

```bash
docker build -t bionic-pet-web .
docker run -p 3000:3000 bionic-pet-web
```

然后把服务器的域名或公网 IP 绑定到该服务即可。

## 已实现功能

- 宠物形象动画：头部、尾巴、肢体动作和 OLED 眼部表情模拟
- 语音/文字指令模拟：输入“陪我玩”“进入休眠”“守护模式”“OTA 升级”等指令可触发不同动作
- 手机屏幕自适应：封面、按钮、输入框和聊天区域会自动适配手机宽度
- 云部署支持：已提供 `Dockerfile` 和 `render.yaml`

## 后端接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 服务健康检查 |
| GET | `/api/robot` | 获取机器人当前状态 |
| GET | `/api/actions` | 获取 8 组预设动作 |
| POST | `/api/actions/:id/trigger` | 手动触发指定动作 |
| POST | `/api/chat` | 发送语音或文字指令 |
| GET | `/api/budget` | 获取预算拆分 |
| GET | `/api/timeline` | 获取研发周期 |

## 对接真实硬件建议

当前后端使用模拟数据，便于先完成网页版交互展示。后续可在 `server.js` 中扩展以下能力：

- 串口通信：使用 `serialport` 与 ESP32-S3 通信，将 `/api/actions/:id/trigger` 转发为串口动作指令。
- WebSocket 实时状态：让 ESP32-S3 持续上报电量、舵机角度、语音识别结果和异常状态。
- OTA 升级：为 `/api/firmware/upload` 增加固件上传接口，再由后端推送给设备。
- 指令映射：把 `commandRules` 改成数据库或配置文件，支持自定义唤醒词和互动话术。

## 示例指令

可以在页面输入框中尝试：

- `小宠小宠，陪我玩一会`
- `进入浅睡眠`
- `唤醒一下`
- `开启守护模式`
- `准备 OTA 固件升级`
- `安抚陪伴`
