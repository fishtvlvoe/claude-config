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
| L041 | 網頁操作唯一管道是 ego-browser（`/ego-browser`），完整規則與禁用清單見 `~/.agent-guardrails/deny-list.md` 瀏覽器操作段；只有 Fish 能變更。 | 任何需要瀏覽器的操作 |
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
| L102 | **前端合併+部署後、回報完成前，必須用 ego-browser 桌面+手機各走一輪**：每個按鈕都點、無裸 401/500、無破版、無死按鈕。只測 API/npm test 不夠。細節 → `reference/lessons-postmortems.md#L102` | 前端功能合併/部署後 |
| L101 | **有 SR 的開發任務，實作預設走 orca worktree 派工，PM 不在 main 直接改碼**（判斷單位是整張 SR 量級）。循序相依用 orca-cli，多 SR 相依走 orchestration；PM 只監督+驗收。細節 → `reference/lessons-postmortems.md#L101` | 任何「照著已寫好的 SR 開始實作」 |
| L100 | **全程用繁體中文回話，不可切英文**（全域規則本來就寫「繁體中文」，但曾在對話中途混入英文回覆）。Fish 明講「看英文會看不懂」。任何情境（含 mirasim/orca session）一律用 zh-TW 回話，違反 = Fish 要重講一次 = 白工。 | 任何回覆前 |
| L104 | **給人看的長文件（>50 行：報告/spec/教學/說明書）一律先 `Skill(html-visualizer)`，禁止手刻 CSS**。先讀其 SKILL.md Step 0 選範本。細節 → `reference/lessons-postmortems.md#L104` | 交付長文件前 |
| L103 | **改共用 Shell/NavBar/選單元件前，先 grep 所有讀該欄位的條件式（`!xxx`、`.length>0`、`some()`），確認新增 groupId/subItems 不會關掉既有功能（A壞B）**，並補回歸測試。細節 → `reference/lessons-postmortems.md#L103` | 改共用 Shell/選單/layout 欄位前 |

| L105 | **`.env` 的 Token 註解有過期日，用前先算日期；401 就自己用 ego-browser 重簽並寫回 `.env`，不叫 Fish 做**。細節 → `reference/lessons-postmortems.md#L105` | `.env` Token 回 401/403 |
| L106 | **小任務直接自己做完，不走完整流程（2026-10-25 Fish 定）**：個人工具、本機小程式、單一專案內的小改動（例：sys-guard 儀表板升級），PM 直接自己寫、自己測，做完請 Fish 人工驗收即可。不派 Codex、不寫 Spectra SR、不等 SPEC 批准、不做四關驗收。仍要做：動手前一句話講要做什麼、做完附實跑證據。只有涉及金流、登入、正式資料、多人產品的才走完整流程。 | 判斷要不要開 SR／派工前 |
| L107 | **PM 派子代理不准用跟自己一樣的模型（2026-10-25 Fish 定）**：主對話是 PM（Opus），派 Agent 子代理時一律指定比較輕的模型（預設 Haiku，必要時 Sonnet），禁止用 `subagent_type: fork` 或不指定模型（兩者都會沿用 PM 的 Opus）。PM 負責寫任務單、讀 diff、重跑測試驗收；碰到密碼、金流、登入的部分 PM 驗收要更嚴。 | 每次要派 Agent 子代理前 |
| L108 | **改 magpie 設定檔必須先停服務（2026-11-19 卡關 3 小時的元凶）**：magpie serve 執行中會自己重寫 `providers.json`（切帳號、群組異動都會）。用程式改它一定要：先 `systemctl --user stop magpie`（Mac 是 `launchctl bootout`）→ 改檔 → 啟動 → 才切帳號 → 最後驗證檔案非空、內容正確。撞車後果：檔案被寫成空白 → magpie 拿 20 分鐘前的備份頂上 → 修改被**靜默回滾**，外觀完全看不出來。 | 任何對 providers.json / groups 的修改 |
| L109 | **「400 You're out of extra usage」同一句話、四種病因**：① 帳號 Claude Code 5h 窗真滿（claude.ai「使用量」頁顯示的是聊天用量，**不含** Claude Code；要看 Claude Code 用量只能讀 `~/.claude.json` 的 cachedUsageUtilization 或 magpie 帳號卡）② extra usage 開關開著 + US$0（會亂擋，建議關掉，要開就買額度）③ 群組成員不存在（如 agy-cli 在 iMac 沒註冊卻排第一棒）④ 群組成員額度獨立耗盡（agy-cli=Antigravity 個人額度，2026-11-19 用盡；它的 429 會自動跳棒、不會出現在錯誤訊息裡，要用 magpie 網頁的實測按鈕逐棒測才看得到）⑤ 模型目錄沒這個 id。排查順序固定：直接 curl 打「provider→群組→帳號」三層定位＋magpie 網頁逐棒實測，不要猜、不要反覆切換帳號。 | 看到這句錯誤時 |
| L110 | **兩台 magpie 是兩套獨立登入，別被狀態列騙**：本機 magpie 登 fishandy、iMac magpie 登 fish@fishot（2026-11-19 起改 fishandy）。oc 走 127.0.0.1:3425 SSH tunnel 到 **iMac** 服務；oc 狀態列顯示的是**本機**帳號狀態，與實際服務的帳號無關。排查第一步永遠是確認「請求實際落在哪台、那台登入哪個帳號」（`ssh fishimac '~/.local/bin/magpie accounts claude'`）。 | 任何跨機器通道問題 |
| L111 | **opencode.json 有幽靈舊區塊，改預設模型會踩**：檔案開頭 `"providers"` 之外，約第 119 行有舊版 `"provider"`（單數）區塊——**後者才是有效的**，且含靜態 models 清單。規則：magpie 群組在 oc 裡必須叫 `group/<id>`（沒前綴會 fallback 到清單第一個＝Claude Opus 最貴）；新群組要**同時**加進新舊兩區塊。改完設定要 `pkill -f "opencode serve --service"` 讓背景服務重生＋TUI 重開（服務會快取設定與模型目錄）。oc 會記住每個專案上次用的模型；Tab 在 Orca 包裝下可能無反應，預設模型務必在設定檔層搞定。 | 改 oc 預設模型 / 新增 magpie 群組 |
| L112 | **通道探測用小火，別拿 opus 當 ping**：驗證通路用 haiku 或 deepseek、max_tokens 2、一兩句話就夠。2026-11-19 一晚打了十幾發 opus 探針，把 fishandy 的 5h 窗從 0% 燒到 5%+，是額度快速消耗的主因之一。 | 做任何通道驗證前 |
| L113 | **換電腦無痛重建 magpie/oc 環境清單（2026-11-19 定）**：① SSH：`~/.ssh/config` 加 `fishimac`（192.168.1.143）＋金鑰；② LaunchAgents 放 `com.fishtv.imac-magpie-tunnel.plist`（本地 3425 → iMac 3425）——**伺服器端（群組、帳號、relay）全部在 iMac，不用搬**；③ 安裝 opencode，放 `~/.config/opencode/opencode.json`（記得含舊 `"provider"` 區塊，apiKey 用 `"magpie"`）；④ 本機 magpie app（選配，狀態列用），Claude 帳號 `magpie accounts add claude` 登入；⑤ 驗證三連：`curl 127.0.0.1:3425/v1/models` 回 100+ 筆、`curl` 打 `free-entry` 回 200、開 oc 看模型清單有「訂閱·/池·/免費→池→訂閱」標籤。已知地雷全在 L108–L112。 | 新機器/重灌/搬環境 |
| L114 | **多層系統故障 SOP：先凍結、再畫地圖、才動刀（2026-11-19 五小時卡關的總教訓）**：同一句錯誤訊息可能是 N 層各自生病。第一步**凍結**（停止一切設定修改，避免製造新變數）；第二步**畫地圖**（讀 server 端 journalctl＋用 web UI 實測按鈕把每一棒點一遍＋把「使用者說的現象」當待驗證事實逐條查，不要駁回）；第三步**一次只改一處、改完驗證、再動下一處**。2026-11-19 的失敗模式：邊猜邊改、改檔撞車被靜默回滾、把快取資料當現況，三件事疊加把 30 分鐘的活幹成 5 小時。 | 任何跨層（client→gateway→account）故障 |
| L115 | **Claude Code 本地快取死鎖（2026-11-19 最後一層）**：`~/.claude.json` 的 `cachedExtraUsageDisabledReason`/`cachedUsageUtilization` 是本地閘門——狀態舊了會讓 CLI **在本地直接擋 400**，永遠打不到真 API、快取永不更新（死鎖）。判別特徵：**curl 打 API 通、但 magpie  spawning 的 Claude Code（oc 的請求）400**。處理：備份後刪這兩個 key＋`magpie accounts refresh`，再實測 `claude -p "ok"` 驗證。 | curl 通但 oc 400 時 |
| L116 | **客製腳本裡寫死的型號名，平台改名後靜默過期（2026-11-19）**：magpie 每日自動更新只升級軟體本身＋即時抓模型目錄，**不會改你腳本裡寫死的 model 字串**。平台把 `gpt-5.6-luna` 改名 `gpt-6-luna` 後，imac-gateway-heal.py、mirasim-magpie-refresh.sh、codex-term*.sh 全部變每 N 分鐘一次的 404 噪音。排查「莫名週期性 404」時先 grep 自訂腳本（~/.claude/scripts、~/.local/bin）的型號名對照 live 目錄。 | 看到週期性 404/模型不存在，或平台公告改名時 |
| L117 | **magpie 的 Claude 訂閱有兩條服務路徑，互動模式會無聲壞掉（2026-11-19 終於破案）**：oc 這類 client 的 Claude 請求由 magpie spawning「互動模式 Claude Code」服務；這條路壞掉時會原樣把 400 丟給 client、**不會換帳號/備援**，而 curl／`claude -p` 走的直達路徑卻正常——於是出現「curl 全通、oc 必掛」。解法在原始碼 `internal/settings/settings.go`：`claudePrintMode: true`（改走可靠的 `claude -p`；代價：計費窗約 2 倍消耗）＋ `claudeNoExtraUsage: true`（額度滿時不再送進 extra-usage 的 400 閘門，自動改走其他帳號）。兩台 magpie 的 settings.json 已同步設定。 | curl 通但 agent client（oc）掛時，查 magpie 設定 |
| L118 | **ssh 遠端指令包單引號後，內層再有單引號會讓巢狀失效（2026-11-20）**：`ssh host '...p='$HOME/...'...'` 內層 `'` 會提前關閉外層引號，`$HOME` 被**本地**展開成 `/Users/fishtv/...`、遠端 python 單行毀損靜默失敗，但後面 `;` 接的 `systemctl start` 照跑 → 誤報成功。看門狗因此以為 iMac 已關 print 模式，其實從未生效（白付 2 倍額度一整晚）。修法：ssh 改用 list-form `subprocess.run([...,"fishimac",cmd])` 不經本地 shell；複雜腳本用 base64 帶過去。 | 遠端設定「改了卻沒變」、ssh 指令含巢狀引號時 |
| L119 | **`pkill -f` 的 pattern 會匹配到自己這條遠端命令列把自己殺掉**（exit 255，ssh 連線被砍）：遠端 shell 的 argv 裡含 pattern 字串。用 `[m]agpie serve` 括號技巧（regex 仍匹配目標，但自己的命令列是字面 `[m]agpie` 不會自配）。 | 遠端 pkill/pgrep -f 時 |
| L120 | **遠端改設定的成功判準是「讀回檔案實際值」，不是命令 exit code**（2026-11-20）：magpie `systemctl stop` 後行程可能 20 秒還不死，且 daemon 會把記憶體狀態寫回 settings.json（23:33 clobber）。流程：stop → 輪詢等到行程真的死 → 必要時 SIGKILL → 改 → 讀回驗證 → start → **啟動後再讀回驗證**，兩次都對才算成功。 | 任何「改遠端 daemon 設定檔」的操作 |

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
- 2026-10-25: 新增 L106 小任務直接做、人工驗收，不走完整流程
- 2026-10-25: 新增 L107 PM 派子代理不准用跟自己一樣的模型
- 2026-11-19: 新增 L108 改 magpie 設定先停服務（檔案撞車靜默回滾元凶）、L109「out of extra usage」四句同話四病因、L110 兩台 magpie 兩套登入別信狀態列、L111 oc 幽靈舊 provider 區塊與 group/ 前綴、L112 探測用小火、L113 換機重建清單（今天卡關 3 小時完整記錄）
- 2026-11-19: 新增 L114 多層系統故障 SOP（先凍結、再畫地圖、才動刀）——五小時卡關的總教訓

- 2026-11-19: 新增 L115 Claude Code 本地快取死鎖（curl 通 oc 400 的元兇）

- 2026-11-19: 新增 L116 客製腳本寫死型號名會隨平台改名靜默過期

- 2026-11-19: 新增 L117 magpie Claude 互動模式無聲壞掉（claudePrintMode/claudeNoExtraUsage 解法）——今天最後一層
- 2026-11-20: 新增 L118 ssh 單引號巢狀讓 $HOME 本地展開（看門狗誤報 iMac 已切 1 倍的元凶）、L119 pkill -f 自殺、L120 遠端改設定以讀回值為準（stop 後行程不死＋daemon 回寫 clobber）
