const fs = require('fs');
const os = require('os');
const path = require('path');
const test = require('node:test');
const assert = require('node:assert/strict');

const {
  auditOpaqueReply,
  detectOpaquePatterns,
  hasEvidenceMarkers,
  summarizeToolFailure,
} = require('./debug-evidence-guard.js');

function writeTranscript(lines) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'debug-evidence-guard-'));
  const filePath = path.join(dir, 'session.jsonl');
  fs.writeFileSync(filePath, `${lines.join('\n')}\n`, 'utf8');
  return filePath;
}

test('detectOpaquePatterns catches fetch and generic http codes', () => {
  const patterns = detectOpaquePatterns('查詢失敗：aire_cop_formal_lookup_http_409 與 Failed to fetch');
  assert.deepEqual(patterns, ['failed_fetch', 'generic_http_code', 'generic_lookup_failure']);
});

test('hasEvidenceMarkers accepts request_id evidence', () => {
  assert.equal(hasEvidenceMarkers('request_id=abc-123 | blocker=missing_cop_credential'), true);
  assert.equal(hasEvidenceMarkers('只有 Failed to fetch'), false);
});

test('auditOpaqueReply records opaque assistant replies without evidence', () => {
  const transcriptPath = writeTranscript([
    JSON.stringify({
      type: 'user',
      message: { role: 'user', content: [{ type: 'text', text: 'cop 為何失敗？' }] },
    }),
    JSON.stringify({
      type: 'assistant',
      message: {
        role: 'assistant',
        content: [{ type: 'text', text: '查詢失敗：aire_cop_formal_lookup_http_409' }],
      },
    }),
  ]);

  const record = auditOpaqueReply({
    transcript_path: transcriptPath,
    workspace: { current_dir: '/tmp/example' },
  });

  assert.equal(record.kind, 'opaque_reply_without_evidence');
  assert.deepEqual(record.patterns, ['generic_http_code', 'generic_lookup_failure']);
  assert.match(record.lastUserText, /cop/);
});

test('auditOpaqueReply skips replies that already include request evidence', () => {
  const transcriptPath = writeTranscript([
    JSON.stringify({
      type: 'user',
      message: { role: 'user', content: [{ type: 'text', text: '為何失敗？' }] },
    }),
    JSON.stringify({
      type: 'assistant',
      message: {
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: '查詢失敗：Failed to fetch | request_id=abc | blocker=missing_cop_credential',
          },
        ],
      },
    }),
  ]);

  const record = auditOpaqueReply({
    transcript_path: transcriptPath,
    workspace: { current_dir: '/tmp/example' },
  });

  assert.equal(record, null);
});

test('summarizeToolFailure keeps tool name and cwd', () => {
  const record = summarizeToolFailure({
    tool_name: 'Bash',
    workspace: { current_dir: '/tmp/repo' },
    error: 'network timeout',
    tool_input: { command: 'curl https://example.com' },
  });

  assert.equal(record.kind, 'tool_failure');
  assert.equal(record.toolName, 'Bash');
  assert.equal(record.cwd, '/tmp/repo');
  assert.match(record.error, /network timeout/);
});
