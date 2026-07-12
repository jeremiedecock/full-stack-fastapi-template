#!/bin/bash

# Applique les migrations (création des tables user, item et adonis_schema) puis
# crée le premier superuser s'il n'existe pas déjà (FIRST_SUPERUSER /
# FIRST_SUPERUSER_PASSWORD du .env racine). Idempotent, ré-exécutable sans risque.
cd /workspaces/full-stack-fastapi-template/backend && node ace migration:run && node ace db:seed
