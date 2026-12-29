#!/bin/bash
# Installe les tâches automatiques du serveur : publication depuis GitHub (chaque minute) et
# sauvegarde (chaque nuit). À relancer après une modification de ce fichier.
set -euo pipefail
R=/srv/labaya

service() { # nom, description, script
  cat > "/etc/systemd/system/$1.service" <<S
[Unit]
Description=$2
After=network-online.target docker.service
Wants=network-online.target

[Service]
Type=oneshot
ExecStart=$R/code/deploy/$3
S
}
minuterie() { # nom, description, règle
  cat > "/etc/systemd/system/$1.timer" <<T
[Unit]
Description=$2

[Timer]
$3

[Install]
WantedBy=timers.target
T
}

service labaya-maj "Labaya : publie la branche main de GitHub" mettre-a-jour.sh
minuterie labaya-maj "Labaya : cherche une nouvelle version chaque minute" $'OnBootSec=2min\nOnUnitInactiveSec=1min'
service labaya-sauvegarde "Labaya : sauvegarde la base et les photos" sauvegarde.sh
minuterie labaya-sauvegarde "Labaya : sauvegarde chaque nuit" $'OnCalendar=*-*-* 03:30\nPersistent=true'

systemctl daemon-reload
systemctl enable --now labaya-maj.timer labaya-sauvegarde.timer
