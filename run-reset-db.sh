#!/bin/bash

# 1. Arrêter le backend (sinon dropdb échoue : "database is being accessed by other users")
# 2. Supprimer et recréer la base, vide :
dropdb -h localhost -U postgres app-fastapiapp
createdb -h localhost -U postgres --owner=app-fastapiapp app-fastapiapp

# 3. Recréer le schéma et le premier superuser :
# cd backend && alembic upgrade head && python app/initial_data.py

# 4. Relancer le backend