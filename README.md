# 跨境经营舱 · Commerce OS

跨境卖家今天该补哪款货、补多少件？从销售趋势进入补货清单，核对库存与在途商品，再登记补货。

[**在线体验**](https://violetloveai.github.io/commerce-os-interview-demo/) · [试算一款餐盘的补货量](https://violetloveai.github.io/commerce-os-interview-demo/#inventory/p000035) · [图片来源与许可](https://violetloveai.github.io/commerce-os-interview-demo/image-credits.html)

![经营总览中的销售趋势、待补货清单和畅销商品](assets/commerce-os-interview-preview.png)

## 试用路径

1. 在经营总览切换销售额和销量，查看峰值日期。畅销榜可切换图片与列表，对比近 30 天和 90 天。
2. 打开补货清单第一款餐盘。近 30 天销量 23 件，按 1.3 倍向上取整，目标库存为 30 件。
3. 登记 30 件在途，建议补货量随之降到 0。签收后，库存才会增加。

## 数据范围

335 款商品与 120 天店铺日报为两套独立的模拟数据。商品、销量、金额、库存、货源和导入记录均为虚构。浏览器在本机独立保存改动，演示不访问真实店铺。CSV 导入仅做校验、去重和记录，手动刷新公开汇率需要联网。

## 本地运行

直接打开 `index.html`，或在仓库根目录启动静态服务，访问 <http://127.0.0.1:4173/>。

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

演示使用原生 HTML、CSS 和 JavaScript。数据与计算在 `seed.js` 和 `model.js` 中，`sw.js` 缓存应用文件及访问过的商品图片。GitHub Pages 从 `main` 分支根目录发布。

## 图片与许可

配送车插图与 [36 款商品示意图](studio/assets.json) 由 AI 生成。商品库保留 [335 张原始摄影作品的来源与许可](image-sources.json)，用户上传的商品图优先显示。

本项目是独立作品集演示，不隶属于 Depop、1688 或其关联公司。应用代码采用 [MIT License](LICENSE)。第三方商品照片按各自的署名与许可条件使用。
