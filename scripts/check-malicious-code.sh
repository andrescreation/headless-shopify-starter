#!/usr/bin/env bash
set -euo pipefail

echo "=================================================================="
echo " Running Anti-Malware, Anti-Obfuscation & Anti-Injection Security Gate"
echo "=================================================================="

FAILED=0

# 1. Forbidden Dropped Files & Directories
echo "[1/4] Scanning for forbidden dropped files and unauthorized scripts..."
FORBIDDEN_DIRS=(".vscode" ".idea")
for dir in "${FORBIDDEN_DIRS[@]}"; do
  if [ -d "$dir" ]; then
    echo "ERROR: Forbidden directory detected: $dir"
    FAILED=1
  fi
done

FORBIDDEN_EXT_FILES=$(find . \
  -not -path './.git/*' \
  -not -path './node_modules/*' \
  -not -path './.next/*' \
  \( -iname '*.bat' -o -iname '*.cmd' -o -iname '*.ps1' -o -iname '*.vbs' \
     -o -iname '*.exe' -o -iname '*.dll' -o -iname '*.scr' -o -iname '*.msi' \
     -o -iname '*.com' -o -iname '*.pif' \) || true)

if [ -n "$FORBIDDEN_EXT_FILES" ]; then
  echo "ERROR: Forbidden executable or script files detected:"
  echo "$FORBIDDEN_EXT_FILES"
  FAILED=1
fi

UNAUTHORIZED_SH=$(find . \
  -not -path './.git/*' \
  -not -path './node_modules/*' \
  -not -path './.next/*' \
  -not -path './scripts/*' \
  -iname '*.sh' || true)

if [ -n "$UNAUTHORIZED_SH" ]; then
  echo "ERROR: Unauthorized .sh script outside scripts/ detected:"
  echo "$UNAUTHORIZED_SH"
  FAILED=1
fi

# 2. Remote Code Injection & Arbitrary Execution
echo "[2/4] Scanning source files for remote code injection & arbitrary execution..."
SOURCE_DIRS=("app" "components" "lib" "hooks")
EXISTING_SRC_DIRS=()
for d in "${SOURCE_DIRS[@]}"; do
  [ -d "$d" ] && EXISTING_SRC_DIRS+=("$d")
done

if [ ${#EXISTING_SRC_DIRS[@]} -gt 0 ]; then
  INJECTION_MATCHES=$(grep -rnE "(\beval\s*\(|new\s+Function\s*\(|child_process|execSync|spawnSync|setTimeout\s*\(\s*['\"\`]|setInterval\s*\(\s*['\"\`]|curl\s+.*\|\s*(ba)?sh|wget\s+.*\|\s*(ba)?sh|dangerouslySetInnerHTML)" "${EXISTING_SRC_DIRS[@]}" || true)
  if [ -n "$INJECTION_MATCHES" ]; then
    echo "ERROR: Arbitrary code execution or unsanitized HTML injection pattern found:"
    echo "$INJECTION_MATCHES"
    FAILED=1
  fi
fi

# 3. Obfuscated or Malformed Code
echo "[3/4] Scanning for obfuscated blobs, escape chains, and Trojan-Source characters..."
if [ ${#EXISTING_SRC_DIRS[@]} -gt 0 ]; then
  HEX_MATCHES=$(grep -rnE "(\\\\x[0-9a-fA-F]{2}){8,}" "${EXISTING_SRC_DIRS[@]}" || true)
  if [ -n "$HEX_MATCHES" ]; then
    echo "ERROR: Hex escape chain obfuscation detected:"
    echo "$HEX_MATCHES"
    FAILED=1
  fi

  UNICODE_MATCHES=$(grep -rnE "(\\\\u00[0-9a-fA-F]{2}){8,}" "${EXISTING_SRC_DIRS[@]}" || true)
  if [ -n "$UNICODE_MATCHES" ]; then
    echo "ERROR: Unicode escape chain obfuscation detected:"
    echo "$UNICODE_MATCHES"
    FAILED=1
  fi

  B64_EXEC_MATCHES=$(grep -rnE "(atob\s*\(.*eval|Buffer\.from\s*\(.*base64.*eval)" "${EXISTING_SRC_DIRS[@]}" || true)
  if [ -n "$B64_EXEC_MATCHES" ]; then
    echo "ERROR: Base64 code execution detected:"
    echo "$B64_EXEC_MATCHES"
    FAILED=1
  fi

  # Trojan Source bidirectional Unicode check
  BIDI_MATCHES=$(python3 -c '
import os, sys
bidi = {"\u202a","\u202b","\u202c","\u202d","\u202e","\u2066","\u2067","\u2068","\u2069"}
found = []
for root_dir in sys.argv[1:]:
    for r, _, files in os.walk(root_dir):
        for f in files:
            p = os.path.join(r, f)
            try:
                with open(p, "r", encoding="utf-8", errors="ignore") as fp:
                    for idx, line in enumerate(fp, 1):
                        if any(ch in line for ch in bidi):
                            found.append(f"{p}:{idx}")
            except Exception:
                pass
if found:
    print("\n".join(found))
' "${EXISTING_SRC_DIRS[@]}")

  if [ -n "$BIDI_MATCHES" ]; then
    echo "ERROR: Trojan-Source bidirectional Unicode characters detected:"
    echo "$BIDI_MATCHES"
    FAILED=1
  fi

  # Single-line obfuscated blobs (>4,000 chars)
  LONG_LINES=$(python3 -c '
import os, sys
found = []
for root_dir in sys.argv[1:]:
    for r, _, files in os.walk(root_dir):
        for f in files:
            p = os.path.join(r, f)
            try:
                with open(p, "r", encoding="utf-8", errors="ignore") as fp:
                    for idx, line in enumerate(fp, 1):
                        if len(line) > 4000:
                            found.append(f"{p}:{idx} (length={len(line)})")
            except Exception:
                pass
if found:
    print("\n".join(found))
' "${EXISTING_SRC_DIRS[@]}")

  if [ -n "$LONG_LINES" ]; then
    echo "ERROR: Single-line obfuscated blob (>4000 chars) detected:"
    echo "$LONG_LINES"
    FAILED=1
  fi
fi

# 4. Supply-Chain & Secret Leaks
echo "[4/4] Auditing supply-chain hooks, lockfile URLs, and secret prefixes..."
if [ -f "package.json" ]; then
  HOOK_MATCHES=$(python3 -c '
import json, sys
with open("package.json") as f:
    data = json.load(f)
scripts = data.get("scripts", {})
bad = [k for k in ("preinstall", "install", "postinstall") if k in scripts]
if bad:
    print(", ".join(bad))
')
  if [ -n "$HOOK_MATCHES" ]; then
    echo "ERROR: Forbidden lifecycle hooks in package.json: $HOOK_MATCHES"
    FAILED=1
  fi
fi

if [ -f "pnpm-lock.yaml" ]; then
  LOCK_BAD_URLS=$(grep -nE "tarball:\s*http://|git\+(http|ssh)://|resolved:\s*http://" pnpm-lock.yaml || true)
  if [ -n "$LOCK_BAD_URLS" ]; then
    echo "ERROR: Non-HTTPS or unverified tarball URL in pnpm-lock.yaml:"
    echo "$LOCK_BAD_URLS"
    FAILED=1
  fi
fi

SECRET_MATCHES=$(grep -rnI \
  --exclude-dir=".git" \
  --exclude-dir="node_modules" \
  --exclude-dir=".next" \
  --exclude="check-malicious-code.sh" \
  -E "(sk_live_[0-9a-zA-Z]{10,}|SUPABASE_SERVICE_ROLE_KEY\s*=\s*['\"]?eyJ|ghp_[0-9a-zA-Z]{20,}|AIza[0-9A-Za-z\-_]{35}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----)" . || true)

if [ -n "$SECRET_MATCHES" ]; then
  echo "ERROR: Hardcoded secret prefix detected in repository:"
  echo "$SECRET_MATCHES"
  FAILED=1
fi

if [ "$FAILED" -ne 0 ]; then
  echo "=================================================================="
  echo " SECURITY GATE FAILED: Remediate findings above before proceeding."
  echo "=================================================================="
  exit 1
fi

echo "=================================================================="
echo " SECURITY GATE PASSED: Zero malware, obfuscation, or leaks found."
echo "=================================================================="
exit 0
