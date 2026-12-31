# 番茄鐘

把時間變成一顆番茄：專心時慢慢切開它，休息時一口一口吃掉。

**[線上使用](https://tdbklove.github.io/pomodoro)**

![專注中，刀子隨時間切開番茄](docs/images/focus.webp)

## 使用方式

1. 到「事項」頁加入要做的事，至少三個字。
2. 回到「首頁」，點番茄或「開始專注」，開始 25 分鐘倒數。
3. 時間到會響鈴並跳出通知。後面還有事項時，會自動進入 5 分鐘休息，休息完接著做下一項。

倒數時再點一次番茄就會暫停。提早做完可以按「完成這項」，不想休息可以按「結束休息」。

## 功能

### 番茄就是進度

| 時間到，番茄爆汁 | 休息時，番茄片被一口一口吃掉 |
| --- | --- |
| ![番茄爆汁](docs/images/done.webp) | ![番茄片被咬了幾口](docs/images/break.webp) |

- 專注時，刀子的位置就是目前進度，切完代表時間到。
- 休息時整個網站換成綠色，一眼就能分辨現在該做什麼。
- 每完成一項得到一瓣番茄，集滿 6 瓣合成一整顆。

### 事項

新增、修改、刪除待辦事項，並保留已完成的紀錄。

![事項頁](docs/images/list.webp)

### 設定

選擇鈴聲（可以先試聽），外觀可選跟隨系統、淺色或深色。

![深色模式的設定頁](docs/images/settings.webp)

### 手機也能用

支援 PWA，可以加到手機主畫面，離線也能開啟。

<p>
  <img alt="手機版首頁" src="docs/images/mobile-focus.webp" width="32%" />
  <img alt="手機版事項頁" src="docs/images/mobile-list.webp" width="32%" />
  <img alt="手機版深色模式" src="docs/images/mobile-dark.webp" width="32%" />
</p>

事項、剩餘時間和設定都存在自己的瀏覽器裡，換裝置或清除瀏覽資料後不會保留。

## 開發

需要 Node.js 22.12 以上。

```bash
npm install
npm run dev
```

開啟 <http://localhost:3000>。

| 指令 | 用途 |
| --- | --- |
| `npm run dev` | 啟動開發伺服器 |
| `npm run build` | 建置正式版到 `dist` |
| `npm run preview` | 預覽建置結果 |

### 調整時間

單位是秒，修改後要重新啟動開發伺服器或重新建置。

| 檔案 | `VITE_TIME`（專注） | `VITE_TIME_BREAK`（休息） |
| --- | --- | --- |
| `.env.development` | 10 | 10 |
| `.env.production` | 1500 | 300 |

### 新增鈴聲

把音檔放進 `src/assets`，在 `src/constants/alarms.js` 匯入後加一行：

```js
{ id: 3, name: '新鈴聲', file: fileNew },
```

### 專案結構

```text
src/
├─ pages/        首頁、事項、設定，檔名就是網址
├─ components/   番茄動畫、數字、事項等元件
├─ stores/       事項、時間、設定的資料，會存到瀏覽器
├─ constants/    鈴聲清單
├─ plugins/      Vuetify 主題顏色
└─ assets/       網頁用的圖片與音檔
artwork/         圖片原始檔
```

### 部署

推送到 `main` 後，GitHub Actions 會自動建置並發布到 GitHub Pages。

## 使用技術

Vue 3、Vite、Vuetify 4、Pinia、Vue Router、VueUse、vite-plugin-pwa

## 素材來源

- 番茄圖示改作自 Mozilla 的 [FxEmojis](https://github.com/mozilla/fxemoji)，採用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授權。
- 中文字型：[Chiron GoRound TC](https://github.com/chiron-fonts/chiron-go-round-tc)，採用 SIL Open Font License 1.1 授權。
