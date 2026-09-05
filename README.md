# Commerce OS · 面试展示版

面向独立跨境卖家的移动经营工作台 Demo：用虚构经营数据与真实生活类商品照片，展示商品、销售、库存、货源和补货判断如何被整理进一部手机。

[**在线体验**](https://violetloveai.github.io/commerce-os-interview-demo/) · [**查看图片来源与许可**](https://violetloveai.github.io/commerce-os-interview-demo/image-credits.html)

![Commerce OS 商品库预览](assets/commerce-os-interview-preview.png)

## 展示内容

- 335 款虚构生活类商品及配套经营数据
- 商品库、经营总览、库存、货源与数据导入流程
- 335 张真实摄影商品图，不含生成式图片
- 独立的本地存储空间，不读取或写入真实经营版数据
- 图片来源、作者与许可逐项记录在 `image-sources.json` 和许可页面中

## 技术实现

这是一个无后端依赖的静态 PWA。界面、数据和交互被打包进 `index.html`，商品照片保存在 `product-images/`，Service Worker 提供基础离线访问能力。仓库根目录就是可部署版本，因此可以直接由 GitHub Pages 托管。

演示版与真实经营版使用不同的应用模式和浏览器存储键。演示中的商品名称、销量、金额、库存、供应商及导入记录均为虚构，不包含真实卖家、买家或订单数据。

## 本地运行

需要 Python 3：

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

然后访问 <http://127.0.0.1:4173/>。

## 项目结构

```text
.
├── index.html                  # Demo 主页面
├── product-images/            # 335 张真实生活类商品照片
├── image-credits.html         # 可浏览的图片许可页面
├── image-sources.json         # 每张图片的来源与许可清单
├── manifest.webmanifest       # PWA 配置
├── sw.js                      # 离线缓存
└── assets/                    # README 预览图
```

## 数据、品牌与许可

本项目是独立作品集演示，不隶属于 Depop、1688 或其关联公司。应用代码采用 MIT License；第三方商品照片不适用 MIT License，应分别遵守 `image-sources.json` 中列出的署名与许可条件。
