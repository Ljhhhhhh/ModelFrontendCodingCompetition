#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
DEPLOY_DIR="$SCRIPT_DIR/deploy"

# Clean and create deploy directory
rm -rf "$DEPLOY_DIR"
mkdir -p "$DEPLOY_DIR"

# Copy dist from each subdirectory
for dir in "$SCRIPT_DIR"/*/; do
  dirname=$(basename "$dir")
  # Skip deploy itself and directories without dist
  [ "$dirname" = "deploy" ] && continue
  [ "$dirname" = "recordings" ] && continue
  [ ! -d "$dir/dist" ] && continue

  echo "Copying $dirname/dist → deploy/$dirname/dist"
  mkdir -p "$DEPLOY_DIR/$dirname"
  cp -r "$dir/dist" "$DEPLOY_DIR/$dirname/"
done

echo "Done. Deploy contents:"
ls -la "$DEPLOY_DIR"
