#!/bin/sh
# Vercel runs this before a build: exit 0 skips the build, exit 1 runs it.

# Production is built from main only, whatever the project's production branch is set to.
if [ "$VERCEL_ENV" = production ]; then
  [ "$VERCEL_GIT_COMMIT_REF" != main ]
  exit
fi

# A preview is skipped when only documents changed since the last one.
previous=${VERCEL_GIT_PREVIOUS_SHA:-HEAD^}
git cat-file -e "$previous^{commit}" 2>/dev/null || exit 1
git diff --quiet "$previous" HEAD -- . ':(exclude)*.md' ':(exclude)docs/'
