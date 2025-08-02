<div align="center">
<img src="./docs/images/logo-light.png" alt="icon"/>

<h1 align="center">小光AI - 新一代智能体协作平台</h1>

小光AI是一个全面重构的AI助手平台，从2023年5月首次发布以来不断创新发展。虽然最初基于ChatGPT-Next-Web框架，但我们经过90%的代码重写，完全重构了核心架构，解决了原框架代码结构混乱的问题，打造出真正适合现代AI应用的全新平台。

</div>

## ✨ 核心优势

### 🤖 专业智能体矩阵

- **200+ 定制智能体**: 每个智能体都经过专门优化，覆盖各行各业的专业需求
- **精准角色定位**: 从商务助手到技术专家，从创意设计到数据分析，满足不同场景需求
- **持续优化更新**: 基于用户反馈和实际使用场景不断迭代优化

### 🔄 智能体整合式工作流

- **可视化拖拽组合**: 自由组合多个智能体，构建个性化工作流程
- **智能任务分配**: 根据任务特性自动分配给最适合的智能体
- **流程化协作**: 智能体之间无缝协作，提高工作效率

### 💬 独创多智能体聊天室

- **无限智能体加入**: 在同一聊天室中加入任意数量的智能体
- **智能路由系统**: 配备先进的智能路由，让AI根据对话内容自主选择最适合的智能体参与
- **动态主题切换**: 智能体能够根据对话主题的变化自动调整参与策略

### 🚀 Nova 单智能体增强模式

- **行业领先**: 早于市面上的Manus、天工等产品推出的单智能体增强模式
- **深度优化**: 针对单智能体场景进行深度优化，提供更专业的服务体验
- **创新先驱**: 在单智能体增强领域的开发时间和推出时间都处于行业领先地位

## 🎯 产品特色

### 无限制AI模式

突破传统对话限制，激发更多创意可能，让AI真正成为你的智能伙伴。

### 智能工作流

高效的任务处理和自动化流程，让复杂工作变得简单高效。

### AI创意工具套件

- 🎨 **图像识别与生成**: 支持DALL-E 3、Stable Diffusion等多种AI绘图工具
- 📄 **文档智能分析**: 多格式文档解析和深度分析
- 🔍 **智能搜索**: 集成Google、Bing、维基百科等多重搜索能力

### 丰富插件生态

- **搜索引擎集成**: Google、Bing、DuckDuckGo多引擎支持
- **网页浏览能力**: 智能网页内容抓取和总结
- **计算工具**: 内置多种计算和数据处理工具

## 🛠 技术架构

### 全新重构

- **90%代码重写**: 彻底解决原框架的结构问题
- **现代化架构**: 采用最新技术栈，确保系统稳定性和扩展性
- **性能优化**: 大幅提升响应速度和并发处理能力

### 智能路由系统

- **动态智能体选择**: 根据用户输入智能匹配最适合的智能体
- **负载均衡**: 智能分配任务，确保系统高效运行
- **实时优化**: 根据使用情况实时优化路由策略

## 🌐 插件能力

### 搜索与信息获取

- 🔍 **实时搜索**: 支持Google、Bing、DuckDuckGo等多个搜索引擎
- 📚 **维基百科**: 快速访问和总结维基百科内容
- 🌐 **网页浏览**: 能够访问和解析网页内容，提供信息总结

### AI创意工具

- 🎨 **DALL-E 3绘图**: 支持最新的DALL-E 3模型，生成高质量图像
- 🖼 **Stable Diffusion**: 提供自定义图像生成能力
- 📝 **文档分析**: 支持多种格式的文档解析和分析

## 🔧 环境变量配置

### 必需配置

#### `OPENAI_API_KEY` (必填)

OpenAI API密钥，用于访问OpenAI服务。

#### `CODE` (可选)

访问密码，多个密码用英文逗号分隔。

### 搜索功能配置

#### `SERPAPI_API_KEY` (可选)

[SerpApi: Google Search API](https://serpapi.com/) 的API密钥。

#### `BING_SEARCH_API_KEY` (可选)

[Bing Web Search API](https://www.microsoft.com/en-us/bing/apis/bing-web-search-api) 的API密钥。

#### `CHOOSE_SEARCH_ENGINE` (可选)

直连搜索引擎选项，可选值：

- google
- baidu

### OpenAI服务配置

#### `BASE_URL` (可选)

> 默认值: `https://api.openai.com`
> 示例: `http://your-openai-proxy.com`

#### `OPENAI_ORG_ID` (可选)

OpenAI组织ID。

小光AI 只支持 OpenAI 接口模式

### OneAPI代理配置

#### `BASE_URL` (可选)

如果您使用其他API服务商提供的接口，可以通过 [OneAPI](https://github.com/songquanpeng/one-api) 进行代理转发。设置 `BASE_URL` 为您的 OneAPI 服务地址即可。

> 示例: `https://your-oneapi-service.com/v1`

OneAPI 支持多种模型服务商:

- OpenAI
- Azure OpenAI
- Claude (Anthropic)
- PaLM2 (Google)
- 智谱 AI
- 百度文心
- 讯飞星火
- 等等

通过 OneAPI 代理，您可以使用统一的接口格式访问不同厂商的模型服务。

### 存储配置

#### `ALIYUN_OSS_REGION` (可选)

阿里云OSS区域。

> 示例: `oss-cn-hangzhou`

#### `ALIYUN_OSS_BUCKET` (可选)

阿里云OSS存储桶名称。

#### `ALIYUN_OSS_ACCESS_KEY_ID` (可选)

阿里云OSS访问密钥ID。

#### `ALIYUN_OSS_ACCESS_KEY_SECRET` (可选)

阿里云OSS访问密钥密码。

#### `ALIYUN_OSS_ENDPOINT` (可选)

阿里云OSS访问域名。

> 示例: `oss-cn-hangzhou.aliyuncs.com`

## 📈 发展历程

- **2023年5月**: 首次发布，基于ChatGPT-Next-Web框架
- **2023年中**: 开始大规模重构，解决原框架结构问题
- **2023年末**: 完成90%代码重写，推出Nova单智能体增强模式
- **2024年**: 推出多智能体聊天室和智能体工作流功能
- **至今**: 持续优化，拥有200+专业智能体，成为业界领先的AI协作平台

## 🎉 创新亮点

1. **行业先驱**: 在单智能体增强模式方面早于市面主流产品
2. **技术重构**: 90%代码重写确保系统稳定性和可扩展性
3. **智能协作**: 独创的多智能体协作机制
4. **工作流创新**: 可视化智能体工作流设计
5. **专业精准**: 200+专门优化的定制智能体

## License

This project is licensed under the Apache License, Version 2.0 - see the [LICENSE](LICENSE) file for details.
