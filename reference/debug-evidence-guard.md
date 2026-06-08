# Debug Evidence Guard

## 目的

避免 agent 在跨專案除錯時，只留下 `Failed to fetch`、`*_http_409`、`*_http_500` 這種泛錯，卻沒有 request id、blocker、operation log 或 server log 線索。

## 位置

- 腳本：`scripts/hooks/debug-evidence-guard.js`
- 測試：`scripts/hooks/debug-evidence-guard.test.js`
- 事件記錄：
  - `logs/debug-evidence-guard.jsonl`
  - `logs/tool-failure-evidence.jsonl`

## 目前掛載事件

1. `PostToolUseFailure`
   - 記錄失敗工具、cwd、tool_input、error
   - 回注入一段護欄提醒，要求後續回報必須附 evidence

2. `Stop`
   - 掃描最新 assistant 回覆
   - 若出現 `Failed to fetch`、`*_http_4xx/5xx`、`查詢失敗` 等 opaque failure
   - 但沒有 `request_id` / `blocker` / `errorCode` / `operation log` / `server log`
   - 就寫一筆 recurring incident 到 JSONL

## 邊界

- 這個 hook 只處理 agent-side observability，不會替各專案自動改 app code。
- 若要真正能追 live 問題，專案本身仍需補：
  - request id
  - operation log
  - server log correlation
  - UI debug detail

## 預期用途

- 回頭查 recurring bug 時，不再只靠截圖或對話搜尋
- 讓不同 repo 共用同一套 evidence-first 除錯習慣

## AIRE 地址解析附加規則

遇到 `地址 -> 地段/地號/建號 -> 正式 COP` 這類問題時，除了一般 request id / blocker 外，還必須補以下 evidence：

1. 原始輸入地址
2. Z10Web 候選
3. R02 候選
4. 最終採用的 `section / landNo / buildingNo`
5. 正式 COP 回查門牌
6. 衝突判定理由
   - 例如：`唯一重疊建號`
   - 或：`路名一致但 section/landNo 衝突`
7. confidence 等級
   - `high`
   - `needs_selection`
   - `low`

### 判讀原則

- 若 `R02 / Z10` 衝突，只因「唯一重疊建號」而自動縮成單筆，不能視為已驗證完成。
- 若正式 COP 回查門牌與案件地址不一致，應回推為 resolver bug 或低信心候選誤升級，不能把責任丟給使用者先知道建號/地號。
- 這類問題的 debug 記錄，必須能回答：
  - 哪個來源先偏掉？
  - 系統為什麼接受了那個候選？
  - 若要阻止再次發生，應該在哪一層加 guard？
