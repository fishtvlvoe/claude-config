# lessons.md — 被糾正的規則（核心 / 跨專案）

> 每次被 Fish 糾正 → 當場更新這裡。
> session 開始時讀這個，避免重複犯同樣的錯。
> 領域別 lessons 不在這裡，按需 Read：
> - `~/.claude/lessons-spectra.md` — Spectra / SDD 工作流（L040 / L071 / L074 / L079）
> - `~/.claude/lessons-dev.md` — 派工 / CLI SOP（L049 / L050 / L053 / L069 / L075 / L076 / L078）
> - `~/.claude/lessons-frontend.md` — React / UI 驗證 / Chrome MCP（L019 / L045 / L046 / L082 / L089）
> - `~/.claude/lessons-web-deploy.md` — CSS / Vercel / Supabase / rsync / Postgres
> - `~/.claude/lessons-products.md` — BuyGo / anismile / supastarter / three-ai（L083 / L086）

## 規則速查表（核心通用）

| # | 規則 | 觸發情境 |
|---|------|---------|
| L016 | 說「X 不能用」前先 `which X` 確認，不要用產品名猜指令名（Antigravity 指令是 `agy` 不是 `antigravity`）。可用 CLI 清單/細節 → `~/.claude/reference/lessons-postmortems.md#L016` | 工具可用性 |
| L018 | 遇阻靜默試 B/C/D，全部失敗才回報，禁止中途打斷用戶 | 工具失敗 |
| L020 | 不確定的事自己查完再說話，禁止叫用戶「試試看」代勞驗證 | Debug |
| L021 | Bug 流程：蒐集線索→列原因→工具逐一排除→確定根因→一次修復→自驗→才告知 | Debug |
| L023 | 任何「需要重複改同一件事」的操作，必須自動化完成，不問用戶 | 自動化原則 |
| L031 | 大檔案（>100 行）用 Grep 定位行號，再用 Read offset/limit 只讀需要的段落，不要整個讀進來 | 讀檔效率 |
| L032 | 自動化腳本失敗後 MUST 先記錄實際狀態（期望找到什麼 vs 實際找到什麼）到 log，才決定是否重試，不得用同樣邏輯盲目 retry | 自動化 debug |
| L034 | 任何擴展點（include/hook/slot）用前 MUST 先查文件確認正確名稱，不猜檔名 | 平台整合 |
| L035 | 建 repo 後第一件事：.gitignore、LICENSE、README；依賴管理檔 MUST 固定版本，不要先寫內容再補基礎設施 | 專案初始化 |
| L036 | 加任何平台設定前先確認目標平台版本和限制（如 GitHub Pages 用 Jekyll 3.10 不是 Jekyll 4），不確定就查官方文件 | 平台版本確認 |
| L039 | 每個階段完成後，MUST 主動告知下一步是什麼、需要用戶做什麼決定，不能做完就停在那裡等問。格式：「下一步是 X，需要你 Y，我的判斷是 Z，你要繼續嗎？」 | 任何任務完成後 |
| L041 | **2026-08-22 升級為硬規則（見 `~/.agent-guardrails/deny-list.md` 瀏覽器操作段）：所有網頁操作唯一管道是 ego-browser（`/ego-browser`），禁用 mirasim gui_task/gui_act 系列、peekaboo browser、claude-in-chrome MCP、Playwright 等其他瀏覽器自動化工具**，即使那些工具當下能用也不准改用。ego-browser 失敗先查 `references/install.md`，不要退回其他工具。唯一例外：需要 Fish 親自授權的事（貼 API Key、2FA、付費操作、手動 Webhook 授權）。此條只有 Fish 能變更。違反 = 白工。 | 任何需要瀏覽器的操作 |
| L095 | 查任何服務（Zeabur、Cloudflare、GitHub App 等）的 API Key/Token 前，先查該專案根目錄的 `.env`、`.env.local`（優先），沒有才問 Fish（L090 具體化：CLI 查不到時，改用 ego-browser 開 Dashboard 視覺確認，不要卡在 API 閘道問題上重試） | 需要外部服務憑證或要驗證雲端資源實際狀態時 |
| L077 | **程式碼風格衝突時必須明說選哪一種**，不要「兩邊都用、混在一起」。觸發：同個 codebase 看到兩種風格（例：camelCase vs snake_case、tab vs space、early-return vs nested-if）→ 必須先看哪種佔多數或先看 .editorconfig/prettier 設定，跟著佔多數的走；無法決定時直接問用戶「A 還是 B？」。禁止：「為了相容性兩個都保留」、「這檔案用 A 那檔案用 B」式的悄悄混用。 | 任何寫碼任務開始前 |
| L080 | Fish 說「sr」= Spectra SDD 專案（sr = spectra 的縮寫） | 任何對話 |
| L081 | **驗證 = 實際跑出結果，不是 build 通過**。任何功能完成後 MUST 自己做行為驗證：(1) 寫腳本用假資料呼叫函式 → 產出實際檔案（PDF/JSON/圖片）存 `/tmp/`；(2) 或啟動 dev server → Chrome MCP 操作 UI → 截圖每個畫面；(3) 或 curl/fetch 打 API 確認回傳格式正確。**build 通過 ≠ 功能正確**。禁止只跑 build 就回報「完成」；禁止說「需要你自己跑一次確認」把驗證丟回 Fish。違反 = 白工 + 信任歸零。 | 任何功能完成回報前 |
| L084 | **reuse-first（先考古再動手，無例外）**。寫任何代碼前強制前置步驟：(1) grep 現有 `apps/` 找類似 pattern；(2) 查同產品或其他產品的 archived changes；(3) 確認 API procedure 是否已存在（禁止只做 UI 外殼不接 API）；(4) 主動告訴 Fish：「這些不用做、這些直接用、只有這些要新寫」。**禁止**：從頭寫已有的東西、只做靜態 UI 沒接 API 就標「完成」。 | 任何寫碼任務開始前 |
| L085 | **完整派工 + 自己驗收（不丟球給 Fish，無例外）**。派工時：prompt 必須附 `ui-reference/` 路徑 + spec 路徑 + HTML demo 路徑，明確寫「按照這三份文件實作，不可自由發揮」。測試時：自己用 Chrome MCP 跑完所有頁面 + 讀 console + 截圖，一次跑完、一次報告全部問題 + 建議解法。對話中：重要資訊立刻寫進 spec/design.md，不靠對話記憶。**禁止**：叫 Fish 開瀏覽器/截圖/貼報錯、問 Fish 已回答過的問題。 | 派工/測試/對話中 |
| L090 | **API key / token / endpoint 先查 `.env`，禁止問 Fish**。任何「這個 API 的 key 是什麼？」「你有這個服務的 token 嗎？」問題，MUST 先 `cat .env`（或 `cat .env.local`、`cat .env.production`）自己找答案。找不到才問，且問的時候說明「已查 .env，沒有 X」。這是 L020 的具體化。 | 需要外部 API key 時 |
| L091 | **開口前先反思：我能自己做嗎？（2026-05-19）** 想問 Fish 任何問題前 MUST 先問自己「我有工具能找到這個答案嗎？」Chrome MCP 能看頁面/DOM/console/network；Bash/grep 能查檔案；gh 能查 GitHub。有工具能做 → 不開口。才開口時說明「已查 [工具]，找不到 [原因]」。**禁止詞**：「請截圖給我」「請你手動試試看」「請告訴我選單/頁面/畫面」「你那邊看到什麼」。違反 = 停止重來。起因：叫 Fish 截圖而非自己用 Chrome MCP。 | 任何開口問 Fish 前 |
| L092 | **寫作 Prompt 自動套用，不等 Fish 提醒（2026-06-29）** 產出標題/金句/副標題/收尾/TA分析時，MUST 自動讀對應 Prompt 檔並套用框架，禁止等 Fish 丟提示詞才做。違反=Fish必須重複提醒=白工。起因：每次構思金句都要Fish提醒才用句式替換框架。 | 任何寫作產出前 |
| L093 | **討論中一題一題等確認才走下一步（2026-06-29）** 任何創作流程中，每個決策點（標題/金句/結構/收尾）提出後，MUST 等用戶明確說「好」「可以」「就這個」才進下一步。用戶沒說要哪個 → 閉嘴等。禁止：用戶還在思考時自動讀下一個 Prompt、產出候選、或進下一 Phase。違反 = 強迫用戶重新想一遍 = 白工。起因：用戶還沒確認標題，我就跳去讀標題框架產候選。 | 任何討論/創作過程中 |
| L094 | **禁止使用破折號（——），無例外（2026-06-29）** 此規則已在 `social-post/SKILL.md` 寫作限制中，但反覆被違反（Fish 提醒 3 次以上）。寫作任何正文、標題、副標題、金句時，MUST 在輸出前 grep 自己的草稿確認無 `——`。替代方案：頓號（、）/ 句號（。）/ 換行 / 冒號（：）/ 逗號（，）。violations = 破壞信任，已被升級至 lessons.md 強制層。起因：每次寫 AI 課文章都出現破折號，Fish 已糾正 3+ 次。 | 任何寫作產出前（尤其 social-post） |
| L096 | **派工外部 CLI 一律用 orca-cli 開真正互動 terminal session，禁止背景一次性 headless 呼叫**（`codex exec`/`kimi -p` 冒充派工）。`--command` 禁止填 `claude`——等於自己分身寫代碼，不是外部交叉驗證。開 terminal 後讀一次 preview 確認不是 `claude`。細節/起因 → `~/.claude/reference/lessons-postmortems.md#L096` | 任何「派 Codex/Kimi/Cursor/Antigravity 做 X」情境 |
| L098 | **orca worktree 派工監督完整 SOP**（一次踩齊全部坑）。動工前必讀 → `~/.claude/reference/orca-worktree-sop.md`。五條速記：①先判斷要不要委派派工師（要不要脫離 PM context）②收編進 orchestration 監督用 `worker-start`，不要用 `terminal wait --for tui-idle`（誤判閒置）③送指令前用 `ps`+`lsof` 確認 handle 真的接對 CLI ④驗收只在產生層做一次，逐層只傳壓縮結論 ⑤超過 timeout 先查底層是否還在動，不代表失敗 | 派工任何多批次/長時間任務、或設計驗收流程時 |
| L097 | **Fish 說「重做比較快」時，預設信他，不要用「先分析看看」擋下來**——這是強訊號，先問「重做範圍」不要問「要不要重做」。案例 → `~/.claude/reference/lessons-postmortems.md#L097` | 使用者質疑成果「不是我要的」且主動提「重做比較快」時 |
| L099 | **mirasim 環境（`ANTHROPIC_AUTH_TOKEN` 認證）原生 Artifact 工具發布會失敗**（報 `Artifacts need a claude.ai login`）。改用 `orca artifacts share <file.html> --json`（需 `orca status --json` 確認 runtime 在跑），成功會回傳 `shareUrl`（`https://share.onorca.dev/a/<slug>`，預設 30 天到期）；發完用 `curl -o /dev/null -w "%{http_code}"` 驗證 200 才算完成。只支援 `.html`/`.md`；相對路徑的圖片/CSS 不會被上傳，要自包在單一 HTML 檔。更新用 `orca artifacts update`，下架用 `orca artifacts unshare`。 | 在 mirasim/orca 環境下要發布網頁圖解、報告類 Artifact 時 |
| L102 | **交付前自己先做完整UI點擊測試，不是只測API/邏輯（2026-09-09）**：任何前端功能合併+部署後，回報「完成」前 MUST 用 ego-browser 把受影響的每個頁面走一輪——桌面+手機兩種viewport都截圖、每個看得到的按鈕/連結都點一次、確認畫面呈現正常（沒有401/500裸露錯誤訊息、沒有假外框/破版、沒有裝飾用死按鈕沒接功能）。只測「API回傳對不對、npm test過不過」是不夠的，那只驗證邏輯層，不驗證UI呈現層。**這次違反的具體案例**：bni-ai-saas 部署後，Fish 人工驗收時連續抓到4個我沒抓到的畫面級問題——`/forms`未登入顯示裸露401錯誤、`/forms`在真手機上被假手機外框(`.prototype-phone` CSS)壓縮變形、`/login`頁「用LINE登入」按鈕從沒接onClick是裝飾殘留、正式落地頁只做Hero缺demo原型裡9個銷售區塊——這些都是打開頁面點一下就能發現的，不需要邏輯推理，是我在部署後沒有做這輪基本UI巡查就回報完成，把QA責任丟給了使用者驗收。 | 任何前端功能合併/部署後、回報完成前 |
| L101 | **有 SR 的開發任務，實作階段預設走 orca worktree 派工，PM 不自己在 main/被保護分支直接動手改代碼**——即使單一 task 看起來量小（如「先做 LIFF 頁面」），只要它是掛在一張有多個待辦 task 的 SR 底下，判斷單位是整張 SR 的量級，不是眼前這一個 task。單一 SR 或 task 間循序相依（不需要嚴格排隊等待）→ 用 `orca-cli`（terminal create + terminal send）派 Agy/Cursor 實作、Codex 審查即可，不必上到完整 orchestration；多張有相依關係的模組 SR 要交給多個 CLI 依序/平行實作 → 走 `orca orchestration`（SOP 見 `~/.claude/reference/spectra-orchestration-integration.md`）。PM 角色永遠是監督+驗收(git diff/重跑測試)，不是自己下場寫 code。起因：2026-09-09 bni-ai-saas repo，SR 已 park 好、還有 ~20 項待辦，PM 卻直接在 main 上自己實作 LIFF 頁面並 commit，完全沒開 worktree，也沒用 orca-cli/orchestration，被 Fish 抓到才承認。 | 任何「照著已寫好的 SR 開始實作」情境 |
| L100 | **全程用繁體中文回話，不可切英文**（全域規則本來就寫「繁體中文」，但曾在對話中途混入英文回覆）。Fish 明講「看英文會看不懂」。任何情境（含 mirasim/orca session）一律用 zh-TW 回話，違反 = Fish 要重講一次 = 白工。 | 任何回覆前 |
| L104 | **給人類看的長文件（報告/spec/教學/使用說明書/決策頁，內容超過 50 行）一律先 `Skill(html-visualizer)` 起手，禁止手刻 CSS/HTML**。判斷條件：使用者說「整理成文件／做份報告／視覺化／教我這個／使用說明書」，或內容超過 50 行。起手前先讀 `~/.agents/skills/html-visualizer/SKILL.md` Step 0 場景判斷表選範本（教學類→explainer 骨架A、報告類→explainer 骨架B、待拍板≥5題→marathon-decision-sheet、<5題→base-template+就地拍板卡），套用 Anthropic 官方風格 token（米白底+赤陶accent+serif標題），不要用自訂配色重造輪子。起因：2026-09-27 寫 fde-console 使用說明書（教學類內容），直接手刻自訂 CSS 交付，完全沒呼叫這個已安裝的 skill，被 Fish 抓到。 | 任何要交付給人看的長文件/報告/教學/說明書前 |
| L103 | **共用 UI/Shell 元件（NavBar、選單、layout）新增功能前，先查有沒有既有的「條件式關閉」開關會被連帶影響（A壞B）**。案例：StartKiter `admin-nav-orphan-pages-wireup` SR 幫「系統設定」新增 groupId 收合子選單（subItems），但 `NavBar.tsx` 的 `useSidebarGroupedNav = canAccessAdmin && !isCollapsedEffective && !hasNestedMenuItems` 這行寫死「只要選單裡出現任何 subItems 就整組關掉」，意外讓 8/23 已經做完、測過、跟 Fish 對齊過 demo 視覺（`docs/demo/platform-shell-navbar-demo.html`）的拖曳分組側邊欄功能整個退化回攤平清單，且沒人發現（該 SR 自己的 5.2 手動驗證任務也沒做，一直拖到 9/17 Fish 說「後台看起來很亂」才被抓到）。**這正是 L079 cross-impact 預檢要抓的那種情況**，但當時只查了「6 個孤兒頁面會不會出現」，沒有查「新增 groupId/subItems 會不會關掉別的既有功能」。往後任何要在共用 Shell/NavBar/選單類元件新增 groupId、subItems、或任何會被既有條件式邏輯讀取的欄位前，先 grep 該元件裡所有讀這個欄位的地方（尤其是 `!xxx`、`.length > 0`、`some(...)`這類判斷式），確認新增這個欄位不會意外觸發某個既有的「隱藏/關閉」分支。修復另外補一個永久回歸測試守住這個開關，不能只補功能本身。 | 修改/新增共用 Shell、NavBar、選單、layout 類元件的任何欄位或條件式邏輯前 |

| L105 | **`.env` 裡標了「N 天過期」的 API Token，用之前先算日期，過期直接 401 就自己重簽，不要卡在原地重試**。案例：StartKiter `COOLIFY_API_TOKEN` 註解寫「Root 權限，30 天過期，2026-08-22 建立」，2026-09-27 用時已過期 36 天，打 API 回 401 `Unauthenticated`。發現 401 後不是回報「Token 失效，需要你重新產生」（deny-list 禁止叫 Fish 手動做自己能做的事），是自己用 ego-browser 開 `https://app.coolify.io/security/api-tokens`、填描述、勾 Root 權限、按 Create Token，複製新 token 直接寫回 `.env` 並更新註解日期，再重打一次 API 確認 200。這條與 deny-list 既有的 Cloudflare token 規則同一邏輯：有登入態、有瀏覽器工具，token 過期是「自己重簽」不是「叫人做」。 | 任何 `.env` 裡的 API Token 打出 401/403 且註解寫明有效期時 |

## 變更歷程

- 2026-05-15: 從 61 條拆分為核心 + 4 領域檔案，本檔保留 26 條
- 2026-05-15: 新增 L079 cross-impact 預檢
- 2026-05-16: 新增 L080 sr 縮寫
- 2026-05-17: 新增 L081 驗證必須實跑
- 2026-05-18: 新增 L083 supastarter-first、L084 reuse-first、L085 完整派工+自己驗收
- 2026-05-18: 新增 L090 API key 先查 .env
- 2026-05-19: 二次拆檔。主檔縮為 18 條核心跨領域規則：
  - L040 / L071 / L074 / L079 → `lessons-spectra.md`
  - L019 / L045 / L046 / L082 → `lessons-frontend.md`
  - L049 / L050 / L053 / L069 / L075 / L076 / L078 → `lessons-dev.md`（新建）
  - L083 / L086 → `lessons-products.md`
- 2026-06-29: 新增 L092 寫作 Prompt 自動套用、L093 一題一題等確認、L094 禁止破折號（Fish 糾正 3+ 次）
- 2026-08-17: 新增 L096 派工外部 CLI 禁止背景 headless 呼叫（routing.md 已寫過但重複違反，升級進核心層）
- 2026-08-19: Token 瘦身。L016/L096/L097/L098 案例全文搬到 `reference/lessons-postmortems.md`，routing.md 的 orca worktree 操作細節搬到 `reference/orca-worktree-sop.md`，兩檔都不用 `@` 引入，動工前才 Read
- 2026-08-21: 新增 L099 mirasim 環境原生 Artifact 工具會因認證方式失敗，改用 `orca artifacts share`，已實測成功（curl 200 驗證）
