#!/usr/bin/env bash
#
# KidWatch 代码同步脚本
# 将本地项目同步到远程服务器 azure:/data/kidwatch
#
# 用法:
#   ./scripts/sync.sh              # 同步到 azure:/data/kidwatch
#   ./scripts/sync.sh --dry-run    # 预览，不实际传输
#   ./scripts/sync.sh --delete     # 删除远程多余文件（谨慎使用）
#   REMOTE_PATH=/data/kidwatch ./scripts/sync.sh   # 自定义远程目录
#

set -euo pipefail

# ── 配置 ──────────────────────────────────────────────
REMOTE_HOST="${REMOTE_HOST:-azure}"
REMOTE_PATH="${REMOTE_PATH:-/data/kidwatch}"
LOCAL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
RSYNC_IGNORE="${LOCAL_DIR}/.rsyncignore"

# ── 参数解析 ──────────────────────────────────────────
DRY_RUN=false
DELETE=false

for arg in "$@"; do
  case "$arg" in
    --dry-run|-n) DRY_RUN=true ;;
    --delete)     DELETE=true ;;
    -h|--help)
      echo "用法: $0 [--dry-run] [--delete]"
      echo ""
      echo "环境变量:"
      echo "  REMOTE_HOST  SSH 主机别名（默认: azure）"
      echo "  REMOTE_PATH  远程目录（默认: /data/kidwatch）"
      exit 0
      ;;
    *)
      echo "未知参数: $arg（使用 --help 查看帮助）"
      exit 1
      ;;
  esac
done

# ── 检查 ──────────────────────────────────────────────
if [[ ! -f "$RSYNC_IGNORE" ]]; then
  echo "错误: 找不到 $RSYNC_IGNORE"
  exit 1
fi

if ! ssh -o ConnectTimeout=5 -o BatchMode=yes "${REMOTE_HOST}" "echo ok" &>/dev/null; then
  echo "错误: 无法连接 ${REMOTE_HOST}，请检查 SSH 配置（~/.ssh/config）"
  exit 1
fi

# ── 确保远程目录存在 ──────────────────────────────────
ssh "${REMOTE_HOST}" "mkdir -p '${REMOTE_PATH}'"

# ── 构建 rsync 参数 ──────────────────────────────────
RSYNC_OPTS=(
  -avz
  --progress
  --exclude-from="${RSYNC_IGNORE}"
)

if $DRY_RUN; then
  RSYNC_OPTS+=(--dry-run)
  echo ">>> 预览模式（不会实际传输）"
fi

if $DELETE; then
  RSYNC_OPTS+=(--delete)
  echo ">>> 启用 --delete：远程多余文件将被删除"
fi

# ── 执行同步 ──────────────────────────────────────────
echo "本地: ${LOCAL_DIR}/"
echo "远程: ${REMOTE_HOST}:${REMOTE_PATH}/"
echo "────────────────────────────────────────"

rsync "${RSYNC_OPTS[@]}" \
  "${LOCAL_DIR}/" \
  "${REMOTE_HOST}:${REMOTE_PATH}/"

echo "────────────────────────────────────────"
if $DRY_RUN; then
  echo "预览完成。确认无误后去掉 --dry-run 执行实际同步。"
else
  echo "同步完成 → ${REMOTE_HOST}:${REMOTE_PATH}/"
fi
