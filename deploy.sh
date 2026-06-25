#!/bin/bash
set -e

SERVER="root@72.61.225.17"
SSH_KEY="$HOME/.ssh/id_ed25519"
REMOTE_PATH="/var/www/botapp"

echo "🔨 Building..."
npm run build

echo "📦 Deploying to $SERVER:$REMOTE_PATH..."
rsync -avz --delete -e "ssh -i $SSH_KEY" dist/ $SERVER:$REMOTE_PATH/

echo "🔄 Reloading Nginx..."
ssh -i "$SSH_KEY" $SERVER "nginx -t && systemctl reload nginx"

echo "✅ Deployed! https://botapp.ohmaihealth.cloud"
