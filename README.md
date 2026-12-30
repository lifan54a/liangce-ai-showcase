# 良策AI · 企业应用案例展示

良策 AI 的静态展示站点，面向企业客户提供应用案例、演示视频、AIGC 作品和公司介绍，支持电脑、手机和微信内浏览。

## 访问入口

| 入口 | 用途 |
| --- | --- |
| [正式网站](https://showcase.liangce.ai/) | 良策 AI 案例展示 |
| [企业 AI 应用案例库](https://showcase.liangce.ai/assets/case-library/index.html) | 直接进入案例目录 |
| [GitHub 仓库](https://github.com/lifan54a/liangce-ai-showcase) · [Actions](https://github.com/lifan54a/liangce-ai-showcase/actions) · [Releases](https://github.com/lifan54a/liangce-ai-showcase/releases) | 管理源码、查看发布日志和上传 PPT 附件 |
| [GitHub Pages](https://lifan54a.github.io/liangce-ai-showcase/) | 由 `main` 分支根目录构建。用于查看仓库内站点文件，单独同步到 COS 的 PPT 素材仅在正式站提供 |

## 页面内容

- **企业 AI 应用案例库**　进入独立案例库，浏览生产、研发、质量、营销与项目管理等场景。案例库顶部的品牌入口可返回网站首页。
- **演示视频**　按分类与关键词查找案例，点击封面打开播放器。播放器支持播放、暂停、进度调整和全屏。
- **AIGC 创意体验**　展示 VERISH、Arencia 和 Laundryyou 等案例，包括图像对比、商品场景、短视频和多语言音轨。
- **AI 视频创作**　浏览完整作品及创意、场景、剧情、特写等开头素材。
- **关于良策 AI**　查看服务介绍、在线翻阅公司介绍，或下载 PPTX 原件。

## 交互与媒体

- 视频封面使用统一居中的播放图标。点击后进入播放器。
- 公司介绍支持在线翻页。全屏时隐藏页面说明，鼠标移动时显示翻页按钮，也可使用方向键或左右滑动翻页。
- 在线演示保留项目中已配置的幻灯片动画、GIF 和视频内容。实际效果取决于源文件及已转换的素材。
- 视频和下载资源包含分片及播放清单。移动或部署项目时，请保留资源目录和清单的相对路径。

## 给 AI 助手的任务话术

在 AI 助手中打开本仓库，粘贴对应模板，把方括号替换为实际信息。提交或上线前，先看预览和核验结果。素材可直接附上文件，或提供助手能访问的本地路径。

### 更换公司介绍 PPT

```text
请在良策 AI 案例展示项目 lifan54a/liangce-ai-showcase 中，将公司介绍换成我提供的 [PPTX 文件路径或附件]。新版本号是 [版本号]。

先阅读 README 和 AGENTS.md。以这份 PPTX 为准，保留原字体、版式、颜色、图片清晰度和页面比例。各页显示尺寸保持一致，保留并检查原有视频、GIF、动画和触发效果。静态页用无损高清图，网页无法完整还原的动画请写明页码和差异。发布时只保留 PPTX 原件及网页逐页素材，不上传 PDF。

请更新封面、页数、翻页、动态素材和 PPTX 下载入口，先提供预览，并检查桌面、手机、全屏、视频进度拖动和动图。告诉我具体改了哪些文件、哪些效果已验证、哪些仍需核对。

等我明确说「推送」后，一次完成 GitHub Release 上传与发布，更新网站的 PPT 版本并推送 `main`。Actions 会先同步 COS，再自动切换正式站。推送后检查 Actions 和正式站。提交标题和说明用中文，保留上一版用于回退。
```

### 修改网页内容

```text
请在良策 AI 案例展示项目 lifan54a/liangce-ai-showcase 中修改 [页面地址、板块名称或截图位置]。将 [现有内容] 改为 [新文案、交互要求或素材路径]。修改范围是 [明确列出要改的区域]，其他区块及原有品牌素材保持原样。

先阅读 README 和 AGENTS.md，沿用现有版式与组件。检查桌面和手机的布局、链接和操作。如果涉及视频，请实际打开播放，检查进度条可见、可拖动，拖动后画面和时间能同步。

请提供预览链接、改动文件和验证结果。等我明确说「推送」再用中文提交到 GitHub，并检查 Actions 和正式站是否生效。
```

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

## 正式站部署

```mermaid
flowchart LR
    Local["本地修改与预览"] --> Main["批准后推送 GitHub main"]
    Main --> Deploy["GitHub Actions 核对 PPT 并增量部署"]
    Main --> Pages["GitHub Pages"]
    Deploy --> COS["腾讯云 COS 香港私有桶"]
    Release["GitHub Release PPT 附件"] --> Deploy
    User["电脑、手机或微信"] --> DNS["showcase.liangce.ai · Cloudflare DNS"]
    DNS --> CDN["腾讯云境外 CDN"]
    CDN -->|缓存未命中时 HTTPS 鉴权回源| COS
```

- **网站代码**　推送 `main` 后，[COS 部署流程](https://github.com/lifan54a/liangce-ai-showcase/actions/workflows/deploy-cos.yml) 先检查首页选定的 PPT Release，缺少资源时自动从 GitHub 同步到 COS。校验通过后才增量发布网页，首页最后更新。已同步的版本无需重复上传，旧版目录可用于回退。
- **存储和访问**　源站为香港 `ap-hongkong` 的 `liangce-demo-1301008423`，桶保持私有读写。正式域名通过 Cloudflare DNS 指向腾讯云境外 CDN，CDN 未命中时通过 HTTPS 鉴权回源。对外共享正式域名，日常发布无需改 DNS 或开放桶权限。
- **发布授权**　获得明确授权后再提交和推送，提交标题与说明默认用中文。发布后在 Actions 查看运行结果，并打开正式网站确认更新。
- **上传凭据**　Actions 使用 GitHub 的 `showcase` 环境，`COS_BUCKET`、`COS_REGION` 为环境变量，`COS_SECRET_ID`、`COS_SECRET_KEY` 为 Secrets。按组织权限配置协作者，提交代码或准备附件的人员无需知道 COS 密钥。
- **流量**　当前 CDN 部署配置按每月 300 GB 封顶管理。在线看 PPT 按页加载，PPTX 由访客主动下载，发布后在腾讯云控制台查看实际流量和额度。

## 通过 GitHub 发布 PPT

获得推送授权后，在同一次发布中上传并发布新版 PPT 的 GitHub Release，把首页 `data-ppt-release` 切到该标签，再推送 `main`。自动部署会在更新首页前完成 COS 同步。另有手动同步流程，可用于提前准备和验证附件。

PPTX 原件与新增或变更的在线翻阅素材作为 Release 附件上传。PDF 可以用于本地导出页面，无需作为发布附件保留。GitHub 普通 Git 提交的单文件上限为 100 MiB，Release 单附件须小于 2 GiB。参见 [GitHub 大文件限制](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) 和 [Release 附件限制](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)。

### 1. 整理发布素材

按以下结构整理文件，将 `<版本>` 替换为本次版本号。版本号由小写 `v` 和数字组成，可加修订后缀。

```text
assets/documents/company-introduction-<版本>.pptx
assets/slides-<版本>/slide-01.png
assets/slides-<版本>/slide-02.png
assets/slides-<版本>/media/              原始视频、GIF、封面及必要的兼容副本
```

用下方原生导出流程准备素材并逐页核对。Release 标签使用 `company-ppt-<版本>`。已发布的内容需要更改时，新建带修订后缀的标签和目录，并同步更新资源文件名。

### 2. 创建 Release 草稿并上传附件

需要 Python 3.11 或更新版本，以及能管理该仓库 Release 的 GitHub 账号。以下命令从项目根目录运行。先用 `gh auth status` 检查登录，必要时运行 `gh auth login`。也可以在 GitHub 的 Releases 页面创建草稿，按清单选择文件并附上清单。

```powershell
$repo = "lifan54a/liangce-ai-showcase"
$version = Read-Host "输入本次版本号，小写 v 加数字，可带修订后缀"
$tag = "company-ppt-$version"
$manifest = "../ppt-manifest.json"

$previousTag = Read-Host "输入已同步到 COS 的上一版 Release 标签，首次发布可留空"
$reuse = @()
if ($previousTag) {
  $previousManifestDir = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
  gh release download $previousTag --repo $repo --pattern ppt-manifest.json --dir $previousManifestDir.FullName
  if ($LASTEXITCODE -ne 0) { throw "下载上一版清单失败" }
  $reuse = @("--reuse-manifest", (Join-Path $previousManifestDir.FullName "ppt-manifest.json"))
}
python .github/scripts/ppt_release.py prepare $tag . $manifest @reuse
if ($LASTEXITCODE -ne 0) { throw "生成 PPT 附件清单失败" }

gh release create $tag --repo $repo --target main --draft --title "公司介绍 $version" --notes "公司介绍原件与在线翻阅附件"
if ($LASTEXITCODE -ne 0) { throw "创建 Release 草稿失败" }

$files = (Get-Content -Raw -Encoding utf8 $manifest | ConvertFrom-Json).files | Where-Object { -not $_.reuse_from }
foreach ($file in $files) {
  gh release upload $tag $file.path --repo $repo
  if ($LASTEXITCODE -ne 0) { throw "附件上传失败，核对草稿后继续上传缺少的文件" }
}
gh release upload $tag $manifest --repo $repo
if ($LASTEXITCODE -ne 0) { throw "上传清单失败" }
```

清单包含附件原名、落盘路径、大小和 SHA-256。上传中断时保留草稿，核对已上传的附件后补齐缺项。仓库公开时，发布 Release 即可对外访问附件，须先确认资料允许公开。

### 3. 发布 Release

获准公开后，发布 Release。

```powershell
gh release edit $tag --repo $repo --draft=false
if ($LASTEXITCODE -ne 0) { throw "发布 Release 失败" }
```

如需在上线前把附件预存到 COS，可打开 **Actions → 同步 PPT 发布附件到 COS → Run workflow**，在 `main` 分支填写相同的 Release 标签。同步流程先校验附件，再上传到 `company-ppt/<版本>/`，日志中的 `Ready` 表示该版本可供部署使用。

### 4. 推送并自动上线

发布前先在本地核对网页。Release 发布后，将已核对的新版网页配置推送到 `main`，这次推送会同时触发素材同步和正式站切换。

- 更新 `index.html` 的 `data-ppt-release`、封面、页数和 PPTX 下载入口，更新 `app.js` 的页标题和逐页图片规则，以及 `slide-motion-data.js` 的动图、视频、封面和位置。源码里的 PPT 资源沿用本地相对路径，正式站部署时会指向选定的 COS 版本目录。
- 如果 Release 缺失、仍为草稿，或资源校验失败，部署任务会停止，并保留现有正式首页。遇到同一版本目录已有不同文件，应为改动创建新修订标签。
- 正式站验收包括首末页、全屏、左右键和滑动、GIF、视频声音、拖动进度和 PPTX 下载。若仍看到旧版，先看 Actions 日志，再核对正式站响应和 CDN 缓存。
- 回退时将站点引用切回上一个已验证的版本目录，经确认后重新部署。保留旧版文件供回退，无需覆盖或删除。

### 增量换版与视频复用

以下是后续换版的项目约定，适用于所有协作者。跨 PPT 版本和案例库资源复用均由部署流程校验。

1. **保留原件。** 每次换版提供用户交付的完整 PPTX 和原件下载入口，记录版本、文件大小和 SHA-256。PPTX 内的原始视频和 GIF 随原件保留。
2. **复用字节相同的素材。** 对新版页面图、视频、封面和 GIF 计算 SHA-256，并与上一版的已发布清单对照。匹配时，发布清单记录已有 COS 对象的位置。Actions 在切换前校验该对象的文件大小和 SHA-256。只上传新版 PPTX 与新增或改变的素材。案例库资源也可按此原则对照，接入前先验证共同的播放方式。
3. **复用已入库的同一段演示。** 编码、封装或切片不同会导致 SHA-256 不同。此时先把候选列出来，核对画面、声音、时长、剪辑范围及网页播放效果。经确认后，PPT 在线翻阅和视频案例库共用 HLS 播放清单和分片。文件名、主题或画面相似仅用于筛选候选。
4. **新增视频在网页端默认保留一份。** 原视频能在目标浏览器正常播放时直接使用，需要转码时发布一份兼容版并记录转换。涉及 PPT 中独有的片段、音轨或播放方式时，按原件保真要求处理。
5. **一次推送上线。** 推送前列出本次需要上传的文件、总大小和已复用的素材。获得推送授权后，在同一次发布中完成必要的 Release 发布和 `main` 推送。Actions 校验新增资源和复用引用，先完成 COS 同步，再自动切换正式站。校验失败时保留当前首页。
6. **验收与回退。** 上线后检查首末页、全屏、GIF、视频声音和进度跳转，以及原件下载。保留上一版本及现网仍引用的资源，供回退和后续复用。

确认某页可共用案例库视频后，在 `slide-motion-data.js` 的该页 `video` 配置中保留位置和封面，加入 `caseFile` 和 `caseSha256`。两者分别使用 `video-parts.js` 里的案例视频键和对应的 `sha256`。该页使用共用资源时省去 `file` 和 `fallback`，发布附件也省去这两类视频文件。播放器会优先加载案例库的 HLS，必要时用已有分片兼容播放。Actions 会核对固定的视频版本、播放清单和所有分片。修改已被 PPT 引用的案例视频前，先保留原有资源入口或更新并复核 PPT 引用。

## 发布业务演示视频

准备 Python 3.11 或以上版本，以及可从命令行调用的 FFmpeg 和 FFprobe。从仓库根目录在新的工作分支运行：

```powershell
python scripts/case_video.py prepare --input "D:\资料\招聘演示.mp4" --id recruitment-demo --title "招聘演示" --description "演示岗位配置与候选人筛选" --category hr
python scripts/case_video.py check --base origin/main
```

类别可以使用 `design`、`private`、`ecommerce`、`legal`、`finance`、`operations` 或 `hr`。替换已有视频时沿用它的 ID 并加上 `--replace`，默认保留原封面。新案例默认用视频首帧，可用 `--poster` 指定封面。迁移编码已兼容的旧素材时，可以加 `--copy-streams` 保留画面和声音编码，分片沿用已有关键帧。

命令会生成 H.264 视频和 AAC 音频（有音轨时）的 fMP4 分片、HLS 清单、封面和网页登记信息。HLS 和 MP4 备用播放共用这些分片。原视频留在本地，生成的路径包含内容校验值，旧分片可以继续用于现网和回退版本。

提交脚本列出的素材、`app.js` 及有变化的媒体索引，发起指向 `main` 的 PR。检查 **Validate video publication** 会验证清单、文件大小、SHA-256，以及按网页顺序组装出的 MP4 能否完整解码。检查通过后合并，由现有部署流程同步 COS。仓库管理员应在 `main` 的保护规则中要求 PR 和这项检查通过。已有视频的兼容性由现有配置维持，随替换逐条迁移。

## PPT 保真与换版

每次更换公司介绍都以原始 PPTX 为准，保留原文件、字体、图片、动画、GIF 和视频。详细要求见 [PPT 展示与换版规范](AGENTS.md)。

页面静态图使用无损 PNG。原始视频和 GIF 从 PPTX 原样提取。遇到浏览器无法解码的 HEVC 等素材，可以另备同分辨率 H.264 兼容副本，同时保留原始文件。每个版本的原件和预览资源 SHA-256 以各自的发布清单为准。

浏览器可能限制有声自动播放，此时可点击播放并开启声音。静态 PNG 无法包含 PPT 动画。对网页中重现的动画和触发效果逐项与 PowerPoint 对照，尚未验证的效果需注明页码与限制。需要完整原生播放时，下载 PPTX 在 PowerPoint 中打开。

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
