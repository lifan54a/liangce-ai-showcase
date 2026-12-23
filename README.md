# 良策AI · 企业应用案例展示

良策AI的静态展示站点，面向企业客户介绍 AI 应用案例、演示视频、AIGC 内容生产能力及公司介绍。页面支持桌面和移动设备浏览。

## 页面内容

- **企业 AI 应用案例库**　进入独立案例库，浏览生产、研发、质量、营销与项目管理等场景。案例库顶部的品牌入口可返回网站首页。
- **演示视频**　按分类与关键词查找案例，点击封面打开播放器。播放器支持播放、暂停、进度调整和全屏。
- **AIGC 创意体验**　展示 VERISH、Arencia 和 Laundryyou 等案例，包括图像对比、商品场景、短视频和多语言音轨。
- **AI 视频创作**　浏览完整作品及创意、场景、剧情、特写等开头素材。
- **关于良策AI**　查看服务介绍，在线翻阅 24 页公司介绍，或从下载资料菜单获取 PPTX 和 PDF。

## 本地预览

需要 Node.js。进入项目目录后运行

```powershell
node server.cjs
```

打开 [本地首页](http://127.0.0.1:5173/)。如端口已占用，可在 PowerShell 中设置其他端口

```powershell
$env:PORT = "5174"
node server.cjs
```

预览服务仅监听本机，支持视频所需的 HTTP Range 请求。请通过本地服务访问，避免直接双击 HTML 导致浏览器限制媒体加载。

## 交互与媒体

- 视频封面使用统一居中的播放图标。点击后进入播放器。
- 公司介绍支持在线翻页。全屏时隐藏页面说明，鼠标移动时显示翻页按钮，也可使用方向键或左右滑动翻页。
- 在线演示保留项目中已配置的幻灯片动画、GIF 和视频内容。实际效果取决于源文件及已转换的素材。
- 视频和下载资源包含分片及播放清单。移动或部署项目时，请保留资源目录和清单的相对路径。

## 文件结构

```text
index.html                 首页结构与品牌外壳
styles.css                 页面布局、响应式样式和控件
app.js                     案例筛选、媒体播放、PPT 翻阅等交互
media-data.js              媒体时长数据
video-parts.js             视频分片清单
stream-data.js             流媒体资源清单
stream-player.js           流媒体播放逻辑
slide-motion-data.js       幻灯片动态内容配置
server.cjs                 本地预览服务
vendor/                    随站点提供的播放器依赖
templates/                 品牌图标与站点资源
assets/
  case-library/            独立案例库及其资源
  aigc/                    AIGC 图片、视频与音轨
  ai-video/                AI 视频作品素材
  posters/                 演示视频封面
  slides/                  公司介绍缩略图
  slides-hd/               公司介绍高清备用页面
  slides-sharp/            从 PDF 生成的 4K 无损页面
  slide-motion/            幻灯片动态素材
  hls/                     流媒体分片
  videos/                  视频资源
  video-parts/             视频分片
  documents/               公司介绍下载资料
```

## 更新与部署

站点可部署到支持静态文件的托管服务。部署时保留首页、脚本和全部资源的相对路径，并确认服务器能提供正确的媒体类型和 Range 响应。公司介绍更新时需同步检查页数、高清图片、动态素材及下载文件。GitHub Pages 的发布方式取决于仓库的 Pages 配置。

本地修改经确认后再提交并推送到远程仓库。

## PPT 保真与换版

每次更换公司介绍都以原始 PPTX 为准，保留原文件、字体、图片、动画、GIF 和视频。详细要求见 [PPT 展示与换版规范](AGENTS.md)。

当前版本的原 PPTX 保存在 `assets/documents/` 的分片中，SHA-256 为 `0524F2EEDA85A6CEEDA3F41D3FBE1213C50FEFC468E13175D9AD2140FAB1DEB3`。页面静态图来自随原 PPT 导出的 PDF，使用无损 PNG。原始视频和 GIF 从 PPTX 原样提取。HEVC 视频另备同分辨率 H.264 兼容副本，浏览器无法解码原件时使用。

浏览器可能限制有声自动播放，此时可点击播放并开启声音。静态 PNG 无法包含 PPT 动画。当前第 4 页动画由网页重现，尚未经过原生 PowerPoint 逐项对照验证，不能保证与原生效果完全一致。

### 原生导出

在安装 Microsoft PowerPoint 和所需字体的 Windows 电脑上运行

```powershell
# 检查原文件尺寸和显式字体
.\scripts\export-ppt-original.ps1 -Pptx "C:\资料\新版.pptx" -OutputDirectory "C:\资料\新版导出" -InspectOnly

# 使用新的输出目录导出
.\scripts\export-ppt-original.ps1 -Pptx "C:\资料\新版.pptx" -OutputDirectory "C:\资料\新版导出"
```

脚本保留原 PPTX、原始媒体、幻灯片 XML 和关系文件，并通过 PowerPoint 导出 PNG。缺少可检测的字体时会停止。主题字体、嵌入字体和动画仍需在 PowerPoint 中逐页核验。复杂动画和触发效果可用 PowerPoint 原生导出视频，核验后再接入播放器。更新页数、比例、媒体位置和下载资料后，检查全屏、声音、GIF、点击触发与翻页。确认前不推送。

演示画布按原 PPT 比例统一缩放。普通模式可通过「页面总览」缩略图跳转，左右方向键也可翻页。
