# dcdctop 官网（Dancha Industry Co., LTD，静态版）

纯静态页面，参考 afloral.com 的版式结构。双击 `index.html` 即可打开，无需构建。

## 页面
| 文件 | 说明 |
|---|---|
| index.html | 首页：轮播、分类入口、商品横滑、品牌故事、订阅 |
| collection.html?c=分类key | 分类列表，支持排序；`?q=关键词` 为搜索结果 |
| product.html?id=商品id | 商品详情：图集、数量、加入购物车、相关推荐 |
| cart.html | 购物车（localStorage）→ 询价（自动带入联系页表单） |
| about.html / faq.html / contact.html | 关于我们 / 常见问题 / 联系我们（通过 FormSubmit 直发至 `1731884053@qq.com`） |

## 目录
- assets/css/style.css 全站样式
- assets/js/data.js 分类与商品数据（8 个分类、89 个商品）
- assets/js/app.js 头尾、卡片、各页面渲染与交互

## 注意
当前图片（已下载到 assets/img，共 302 张约 19MB；商品图最长边 900、横幅最长边 1600、JPG 质量 72）、商品名称与描述均来自 afloral.com，**仅作占位素材**，正式上线前必须替换为自有图片和文案：
- 商品图 / 分类横幅：改 assets/js/data.js 里的 images、banner 路径
- 首页轮播图：改 assets/js/app.js 中 `slides` 的 img 路径
替换完把 assets/img 里不用的旧图删掉。
联系信息与表单转发已配置在 assets/js/app.js（`CONTACT` / `FORM_ENDPOINT`），首次提交表单需在 `1731884053@qq.com` 邮箱中点击 FormSubmit 激活邮件确认。
