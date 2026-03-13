#!/bin/bash

BASEDIR="$(cd "$(dirname "$0")" && pwd)"

# اجرای سرور root
cd "$BASEDIR/root" && npm run dev &

# اجرای سرور static
cd "$BASEDIR/static" && npm run dev &

# کمی صبر برای بالا آمدن سرورها
sleep 5

# باز کردن مرورگر
xdg-open http://localhost:5173 >/dev/null 2>&1 &
