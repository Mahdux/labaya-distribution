#!/bin/bash
# Publie la branche main de GitHub sur le serveur. Lancé chaque minute par labaya-maj.timer :
# ne fait rien s'il n'y a pas de nouveau commit. « --force » reconstruit quand même.
# Si la construction ou le démarrage échoue, la version précédente reste en ligne.
set -euo pipefail
R=/srv/labaya
cd "$R/code"
dc() { docker compose --env-file "$R/.env" -f "$R/code/deploy/compose.yml" "$@"; }

# Tout est dans une fonction : ce fichier peut être remplacé par git pendant qu'il tourne.
publier() {
  exec 9>"$R/.verrou"
  flock -n 9 || exit 0

  git fetch -q origin main
  local nouveau en_ligne
  nouveau=$(git rev-parse origin/main)
  en_ligne=$(cat "$R/.en-ligne" 2>/dev/null || true)
  if [ "${1:-}" != --force ]; then
    [ "$nouveau" != "$en_ligne" ] || exit 0
    # Un commit qui a échoué n'est pas retenté toutes les minutes.
    [ "$nouveau" != "$(cat "$R/.echec" 2>/dev/null || true)" ] || exit 0
  fi

  echo "Publication de ${nouveau:0:7}"
  echo "$nouveau" > "$R/.echec" # effacé si tout va bien
  git reset -q --hard "$nouveau"
  if docker image inspect labaya-site >/dev/null 2>&1; then docker tag labaya-site labaya-site:precedente; fi
  if ! dc --profile outils build site outils; then
    echo "Construction impossible : l'ancienne version reste en ligne."
    exit 1
  fi

  "$R/code/deploy/sauvegarde.sh"
  dc stop site
  if dc run --rm -T outils pnpm db:sync && droits && dc up -d --wait --wait-timeout 120 site; then
    dc up -d
    dc exec -T caddy caddy reload --config /etc/caddy/Caddyfile || dc restart caddy
    echo "$nouveau" > "$R/.en-ligne"
    rm -f "$R/.echec"
    docker image prune -f >/dev/null
    docker builder prune -f --filter until=168h >/dev/null
    echo "En ligne : ${nouveau:0:7}"
  else
    echo "Démarrage impossible : retour à la version précédente."
    dc logs --tail 40 site || true
    droits
    if docker image inspect labaya-site:precedente >/dev/null 2>&1; then
      docker tag labaya-site:precedente labaya-site
      dc up -d --no-build site
    fi
    exit 1
  fi
}

# Le site tourne avec l'utilisateur 1001 (Dockerfile), les outils avec root.
droits() { chown -R 1001:1001 "$R/data" "$R/media"; }

publier "$@"
exit
