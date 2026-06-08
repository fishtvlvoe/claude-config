#!/usr/bin/env node

const fs = require('fs');
const os = require('os');
const path = require('path');

const LOG_DIR = '/Users/fishtv/Development/claude-config/logs';
const INCIDENT_LOG = path.join(LOG_DIR, 'debug-evidence-guard.jsonl');
const TOOL_FAILURE_LOG = path.join(LOG_DIR, 'tool-failure-evidence.jsonl');
const TRANSCRIPT_TAIL_BYTES = 256 * 1024;

const OPAQUE_PATTERNS = [
  { code: 'failed_fetch', regex: /Failed to fetch/i },
  { code: 'generic_http_code', regex: /(?:^|[\s:|]|[A-Za-z0-9_]+_)http[_ :-]?(4\d\d|5\d\d)\b/i },
  { code: 'generic_lookup_failure', regex: /查詢失敗|沒有送出成功|暫時無法取得資料|service failed|lookup failed/i },
  { code: 'opaque_error_code', regex: /\b(?:formal_pull|formal_null|opaque|unknown_error)\b/i },
];

const EVIDENCE_PATTERNS = [
  /request[_ -]?id\s*[=:]/i,
  /errorCode\b/i,
  /\bblocker\b/i,
  /operation log/i,
  /server log/i,
  /settings\/logs/i,
  /live 驗證/i,
  /\bcurl\b/i,
  /\broute\.ts\b/i,
  /\bdeployment\b/i,
  /\brevision\b/i,
  /\bx-aire-request-id\b/i,
];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function appendJsonl(filePath, payload) {
  ensureDir(path.dirname(filePath));
  fs.appendFileSync(filePath, `${JSON.stringify(payload)}\n`, 'utf8');
}

function readStdin() {
  return new Promise((resolve) => {
    let input = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      input += chunk;
    });
    process.stdin.on('end', () => resolve(input));
    process.stdin.resume();
  });
}

function readTranscriptTail(transcriptPath) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return '';
  const stat = fs.statSync(transcriptPath);
  const start = Math.max(0, stat.size - TRANSCRIPT_TAIL_BYTES);
  const fd = fs.openSync(transcriptPath, 'r');

  try {
    const buf = Buffer.alloc(stat.size - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    return buf.toString('utf8');
  } finally {
    fs.closeSync(fd);
  }
}

function extractTextContent(message) {
  if (!message || !message.content) return '';
  if (typeof message.content === 'string') return message.content;
  if (!Array.isArray(message.content)) return '';

  return message.content
    .filter((block) => block && block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text.trim())
    .filter(Boolean)
    .join('\n');
}

function extractLastConversationTail(transcriptPath) {
  const tail = readTranscriptTail(transcriptPath);
  if (!tail) {
    return {
      lastAssistantText: '',
      lastUserText: '',
    };
  }

  const lines = tail.split('\n').filter(Boolean);
  let lastAssistantText = '';
  let lastUserText = '';

  for (let index = lines.length - 1; index >= 0; index -= 1) {
    let row;
    try {
      row = JSON.parse(lines[index]);
    } catch {
      continue;
    }

    if (!lastAssistantText && row.type === 'assistant' && row.message?.role === 'assistant') {
      lastAssistantText = extractTextContent(row.message);
    }

    if (!lastUserText && row.type === 'user' && row.message?.role === 'user') {
      lastUserText = extractTextContent(row.message);
    }

    if (lastAssistantText && lastUserText) break;
  }

  return { lastAssistantText, lastUserText };
}

function detectOpaquePatterns(text) {
  return OPAQUE_PATTERNS.filter((entry) => entry.regex.test(text)).map((entry) => entry.code);
}

function hasEvidenceMarkers(text) {
  return EVIDENCE_PATTERNS.some((regex) => regex.test(text));
}

function summarizeToolFailure(input) {
  const toolName = input.tool_name || input.toolName || 'unknown';
  const cwd = input.workspace?.current_dir || input.cwd || process.cwd();
  const transcriptPath = input.transcript_path || null;
  const error =
    input.error ||
    input.tool_error ||
    input.message ||
    input.stderr ||
    input.tool_response?.stderr ||
    input.toolOutput?.stderr ||
    'unknown failure';

  const record = {
    ts: new Date().toISOString(),
    kind: 'tool_failure',
    toolName,
    cwd,
    transcriptPath,
    error: typeof error === 'string' ? error : JSON.stringify(error),
    toolInput: input.tool_input || null,
  };

  appendJsonl(TOOL_FAILURE_LOG, record);
  return record;
}

function auditOpaqueReply(input) {
  const cwd = input.workspace?.current_dir || input.cwd || process.cwd();
  const transcriptPath = input.transcript_path || null;
  const { lastAssistantText, lastUserText } = extractLastConversationTail(transcriptPath);

  if (!lastAssistantText) return null;

  const patterns = detectOpaquePatterns(lastAssistantText);
  if (patterns.length === 0) return null;

  if (hasEvidenceMarkers(lastAssistantText)) return null;

  const record = {
    ts: new Date().toISOString(),
    kind: 'opaque_reply_without_evidence',
    cwd,
    transcriptPath,
    patterns,
    lastUserText,
    lastAssistantText,
  };

  appendJsonl(INCIDENT_LOG, record);
  return record;
}

function buildHookContext(record) {
  if (!record) return null;
  if (record.kind === 'tool_failure') {
    return {
      hookSpecificOutput: {
        hookEventName: 'PostToolUseFailure',
        additionalContext:
          `DEBUG 護欄：工具失敗已寫入 ${TOOL_FAILURE_LOG}。` +
          `若你接下來要回報這個問題，必須附 exact tool / route / request_id / blocker / log 位址，` +
          `不要只回 generic error code。`,
      },
    };
  }

  return null;
}

async function main() {
  const mode = process.argv[2] || '';
  const rawInput = await readStdin();
  if (!rawInput.trim()) return;

  let input;
  try {
    input = JSON.parse(rawInput);
  } catch {
    return;
  }

  try {
    if (mode === 'post-tool-use-failure') {
      const record = summarizeToolFailure(input);
      const output = buildHookContext(record);
      if (output) {
        process.stdout.write(JSON.stringify(output));
      }
      return;
    }

    if (mode === 'stop') {
      auditOpaqueReply(input);
    }
  } catch {
    // Never block the main flow.
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  auditOpaqueReply,
  buildHookContext,
  detectOpaquePatterns,
  extractLastConversationTail,
  hasEvidenceMarkers,
  summarizeToolFailure,
};
