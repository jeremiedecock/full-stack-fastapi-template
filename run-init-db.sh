#!/bin/bash

#cd /workspaces/full-stack-fastapi-template/backend && ./scripts/prestart.sh
cd /workspaces/full-stack-fastapi-template/backend && alembic upgrade head && python app/initial_data.py