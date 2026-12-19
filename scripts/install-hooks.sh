#!/bin/sh
# Installs a git pre-push hook that runs the public-safety check (scripts/check-public.sh) before every push.
# A push stops when the check fails, including when .personal-words is missing.
set -eu

root=$(git rev-parse --show-toplevel)
hooks=$(git rev-parse --git-path hooks)
case "$hooks" in /*) ;; *) hooks="$root/$hooks" ;; esac
mkdir -p "$hooks"
hook="$hooks/pre-push"

if [ -e "$hook" ] && ! grep -q 'check-public.sh' "$hook"; then
  echo "install-hooks: $hook already exists and is not ours; leaving it alone." >&2
  exit 1
fi

cat > "$hook" <<'EOF'
#!/bin/sh
# Installed by scripts/install-hooks.sh: refuse to push when the public-safety check fails.
exec sh "$(git rev-parse --show-toplevel)/scripts/check-public.sh"
EOF
chmod +x "$hook"
echo "install-hooks: pre-push hook installed at $hook"
