#!/bin/bash

# 1. Arrêter le backend (pour ne pas laisser un processus ouvert sur l'ancienne base)
# 2. Supprimer le fichier SQLite (et ses fichiers WAL/SHM) :
rm -f /workspaces/full-stack-fastapi-template/backend/app.db \
      /workspaces/full-stack-fastapi-template/backend/app.db-wal \
      /workspaces/full-stack-fastapi-template/backend/app.db-shm

# 3. Recréer le schéma et le premier superuser :
# cd backend && node ace migration:run && node ace db:seed   (ou ./run-init-db.sh)

# 4. Relancer le backend
