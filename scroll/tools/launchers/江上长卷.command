#!/bin/zsh
cd -- "${0:A:h:h:h}" || exit 1
exec python3 serve.py --river "$@"
