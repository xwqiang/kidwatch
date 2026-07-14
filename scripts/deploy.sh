#!/usr/bin/env bash
#
# KidWatch 服务器部署脚本（Docker Compose + SQLite）
# 在服务器上执行（或通过 ssh azure 'bash -s' < scripts/deploy.sh）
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

if [[ ! -f web/.env ]]; then
  echo "错误: web/.env 不存在"
  echo "请先执行: cp web/.env.production.example web/.env"
  echo "然后修改 SESSION_SECRET 与 NEXT_PUBLIC_API_URL"
  exit 1
fi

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

echo ">>> 项目目录: $PROJECT_DIR"

echo ">>> 停止旧容器..."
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
echo "  KidWatch 部署完成（SQLite 数据卷: kidwatch_data）"
echo "  访问地址: 见 web/.env 中 NEXT_PUBLIC_API_URL"
echo "  查看日志: ./scripts/deploy.sh --logs"
echo "════════════════════════════════════════"
