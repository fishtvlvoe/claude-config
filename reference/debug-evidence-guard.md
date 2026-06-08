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
