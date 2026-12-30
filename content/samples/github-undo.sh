# Which change broke the home page?
git log --oneline -5 -- src/home.html

# Take it back with a new change; the history stays whole
git switch -c fix/undo-home
git revert --no-edit 4f2a91c
git push -u origin fix/undo-home
