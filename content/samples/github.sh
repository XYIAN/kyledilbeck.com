# Ask for a change instead of making it directly
git switch -c fix/typo-on-home
git commit -am "fix: typo on the home page"
git push -u origin fix/typo-on-home
gh pr create --fill --reviewer teammate

# The tests are green and the teammate agrees
gh pr merge --squash --delete-branch
