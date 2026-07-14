#!/usr/bin/env bash
#
# KidWatch Azure 服务器部署脚本
# 在 azure 服务器上执行（或通过 ssh azure 'bash -s' < scripts/deploy.sh）
#
# 用法:
#   ./scripts/deploy.sh          # 构建并启动
#   ./scripts/deploy.sh --build  # 仅构建镜像
#   ./scripts/deploy.sh --logs   # 查看日志
#

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

# azureuser 需要 sudo 执行 docker
DOCKER="sudo docker"
COMPOSE="sudo docker compose"

# ── 检查 .env ─────────────────────────────────────────
if [[ ! -f .env ]]; then
  echo "提示: 根目录 .env 不存在，使用默认数据库密码"
  echo "建议执行: cp .env.production.example .env 并修改密码"
fi

if [[ ! -f web/.env ]]; then
  echo "错误: web/.env 不存在"
  echo "请先执行: cp web/.env.production.example web/.env"
  echo "然后修改其中的密码和 SESSION_SECRET"
  exit 1
fi

# ── 参数解析 ──────────────────────────────────────────
case "${1:-}" in
  --build)
    echo ">>> 构建 Docker 镜像..."
    $COMPOSE build web
    echo "构建完成"
    exit 0
    ;;
  --logs)
    $COMPOSE logs -f web
    exit 0
    ;;
  --stop)
    $COMPOSE down
    echo "已停止所有服务"
    exit 0
    ;;
  --status)
    $COMPOSE ps
    exit 0
    ;;
  -h|--help)
    echo "用法: $0 [--build|--logs|--stop|--status]"
    exit 0
    ;;
esac

# ── 部署 ──────────────────────────────────────────────
echo ">>> 项目目录: $PROJECT_DIR"

echo ">>> 清理已移除的旧代码..."
rm -rf \
  "$PROJECT_DIR/web/src/app/api/devices" \
  "$PROJECT_DIR/web/src/app/admin/devices" \
  "$PROJECT_DIR/web/src/app/api/family" \
  "$PROJECT_DIR/ios" \
  "$PROJECT_DIR/nginx" \
  "$PROJECT_DIR/Caddyfile"

echo ">>> 停止旧容器（避免 container_name 冲突）..."
$COMPOSE down --remove-orphans 2>/dev/null || true
$DOCKER rm -f kidwatch-db kidwatch-web 2>/dev/null || true

echo ">>> 构建并启动服务..."
$COMPOSE up -d --build

echo ""
echo ">>> 等待服务启动..."
sleep 8
$COMPOSE ps

echo ""
echo "════════════════════════════════════════"
echo "  KidWatch 部署完成"
echo "  访问地址: http://20.205.22.233:3001"
echo "  查看日志: ./scripts/deploy.sh --logs"
echo "════════════════════════════════════════"
