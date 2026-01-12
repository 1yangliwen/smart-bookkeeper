# 📱 SmartBookkeeper

<div align="center">

**AI 智能记账助手 - 上传账单截图，自动识别并记录交易**

[English](#english) | [中文](#中文)

</div>

---

## 📸 界面预览

<div align="center">

| 主界面 | 月度统计 |
|:---:|:---:|
| ![主界面](screenshots/main.png) | ![月度统计](screenshots/stats.png) |

| 交易记录 | 手动添加 |
|:---:|:---:|
| ![交易记录](screenshots/transactions.png) | ![手动添加](screenshots/add-transaction.png) |

</div>

---

## 中文

### ✨ 功能特点

- 🤖 **AI 智能识别** - 上传微信/支付宝账单截图，自动识别商户、金额、日期
- 🏷️ **自动标签分类** - 智能识别商户类型（拼多多、淘宝、美团等）
- 📊 **月度统计** - 可视化展示每月支出趋势
- 💾 **本地存储** - 使用 SQLite 数据库，数据安全存储在本地
- 🎨 **精美界面** - 毛玻璃效果 + 暗色主题
- ✏️ **手动编辑** - 支持手动添加/编辑/删除交易
- 📤 **数据导出** - 支持导出为 CSV 格式

### 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| **Next.js 16** | React 框架 |
| **Prisma + SQLite** | 数据库 |
| **百度 OCR API** | 文字识别 |
| **Lucide Icons** | 图标库 |

### 📦 快速开始

```bash
# 1. 克隆项目
git clone https://github.com/your-username/smart-bookkeeper.git
cd smart-bookkeeper

# 2. 安装依赖
npm install

# 3. 配置百度 OCR API
# 创建 .env.local 文件，填入你的 API 密钥
BAIDU_OCR_API_KEY=your_api_key
BAIDU_OCR_SECRET_KEY=your_secret_key

# 4. 初始化数据库
npx prisma generate
npx prisma db push

# 5. 启动开发服务器
npm run dev
```

### 🔧 获取百度 OCR API

1. 访问 [百度智能云控制台](https://console.bce.baidu.com/ai/#/ai/ocr/overview/index)
2. 注册并创建应用
3. 获取 API Key 和 Secret Key
4. 免费额度：通用文字识别 500次/天

### 📁 项目结构

```
smart-bookkeeper/
├── src/
│   ├── app/           # Next.js 页面和 API 路由
│   │   ├── page.js    # 主页面
│   │   └── api/       # API 端点
│   │       ├── ocr/   # OCR 识别接口
│   │       └── transactions/ # 交易 CRUD
│   ├── components/    # React 组件
│   ├── hooks/         # 自定义 Hooks
│   ├── lib/           # 工具库（Prisma 客户端）
│   └── utils/         # 工具函数
├── prisma/
│   └── schema.prisma  # 数据库模型
└── public/            # 静态资源
```

### 📝 License

MIT

---

## English

### ✨ Features

- 🤖 **AI-Powered OCR** - Upload payment screenshots, auto-extract merchant, amount, and date
- 🏷️ **Auto Tagging** - Smart merchant categorization
- 📊 **Monthly Stats** - Visual expense trends
- 💾 **Local Storage** - SQLite database, privacy-first
- 🎨 **Beautiful UI** - Glassmorphism + Dark theme
- ✏️ **Manual Edit** - Add/Edit/Delete transactions
- 📤 **CSV Export** - Export your data

### 🚀 Quick Start

```bash
git clone https://github.com/your-username/smart-bookkeeper.git
cd smart-bookkeeper
npm install

# Create .env.local with Baidu OCR API keys
npx prisma generate && npx prisma db push
npm run dev
```

### License

MIT
