#!/bin/bash
# Copie la base et les photos dans /srv/labaya/sauvegardes et garde les 14 dernières copies.
set -euo pipefail
R=/srv/labaya
nom="$R/sauvegardes/labaya-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$R/sauvegardes"
chmod 700 "$R/sauvegardes"
travail=$(mktemp -d)
trap 'rm -rf "$travail"' EXIT

# .backup donne une copie saine même si le site écrit au même moment.
sqlite3 "$R/data/labaya.db" ".timeout 10000" ".backup '$travail/labaya.db'"
[ "$(sqlite3 "$travail/labaya.db" 'PRAGMA integrity_check')" = ok ]
tar -czf "$nom.tar.gz.partiel" -C "$travail" labaya.db -C "$R" media
mv "$nom.tar.gz.partiel" "$nom.tar.gz"
ls -1t "$R"/sauvegardes/labaya-*.tar.gz | tail -n +15 | xargs -r rm --
echo "Sauvegarde : $nom.tar.gz"
