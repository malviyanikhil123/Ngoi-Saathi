<<<<<<< HEAD
=======
<<<<<<< HEAD
# NGO_panel
 
=======
>>>>>>> master-holder
NGO Saathi Git Repository Guidelines
Welcome to the NGO Saathi project repository! To ensure smooth collaboration and prevent conflicts, please follow these Git usage rules.
________________________________________
Repository Structure
1.	Main Branch (main):
    	This is the production-ready branch.
        
    	Only pull requests (PRs) that pass code reviews and are approved will be merged here.
2.	Development Branch (dev):
        All development work happens here.
    	Features and bug fixes must be developed in separate feature branches and merged into dev via pull requests.
3.	Feature Branches (feature/<name>):

    	Each feature or bug fix should have its own branch based on dev.
    	Use a naming convention like feature/add-login or bugfix/fix-header.
________________________________________
Rules for Pull, Commit, and Push
Pull Rules
1.	Always Pull Before You Work
    	Before starting any changes, pull the latest updates from the branch you're working on.
        bash
Copy code
git pull origin <branch-name>
        This minimizes conflicts and keeps your local copy updated.

2.	Resolve Conflicts Promptly
    	If conflicts occur during a pull, resolve them immediately to prevent breaking changes.
________________________________________
Commit Rules
1.	Write Clear Commit Messages
    	Use the following structure for commit messages:
        php
Copy code
<type>: <description>
    	type: feat (feature), fix (bug fix), chore (misc tasks), docs (documentation), style (formatting).
    	Example:

    feat: add user authentication module
    fix: resolve issue with header alignment

2.	Commit Small, Logical Units of Work
    	Avoid combining unrelated changes in a single commit.

3.	Test Before Committing
    	Run tests locally to ensure the changes work as expected.
        
4.	Don't Commit Directly to main or dev
    	Work on a feature branch and submit pull requests for changes.
________________________________________
Push Rules
1.	Push Frequently, But Not Without Testing
    	Push your changes regularly to the feature branch to avoid losing work.
    	Example:
    git push origin feature/<branch-name>

2.	Do Not Push to main or dev Directly
    	Use pull requests for merging changes into dev or main.

3.	Rebase or Merge Carefully
    	Before pushing, rebase your branch on the latest dev to avoid conflicts:
    git pull origin dev --rebase
________________________________________
How to Avoid Conflicts
1.	Work on Feature Branches
    	Always create a new branch for your work:
        git checkout -b feature/<branch-name>

2.	Pull Changes Frequently
    	Regularly pull updates from dev to your branch to stay updated.

3.	Communicate with Team Members
    	Inform the team about the files you're working on to avoid overlap.

4.	Resolve Conflicts Locally
    	If a conflict occurs, use Git's conflict resolution tools or editors like VS Code or GitKraken.

5.	Use Code Reviews
    	Submit pull requests for every feature, and ensure they are reviewed and approved before merging.
________________________________________
Workflow Example
1.	Starting Work
    git checkout dev
    git pull origin dev
    git checkout -b feature/<branch-name>

2.	Making Changes
    	Add and commit your changes:
    git add .
    git commit -m "feat: add feature XYZ"

3.	Keeping Your Branch Updated
    	Rebase your branch with dev:
    git pull origin dev --rebase

4.	Pushing Changes
    git push origin feature/<branch-name>

5.	Creating a Pull Request
    	Go to GitHub, create a pull request, and assign reviewers.

6.	Merging After Approval
    	Only merge after getting team approval and resolving any conflicts.
________________________________________
Additional Tips
•	Use .gitignore to avoid committing unnecessary files.
•	Before committing, check your changes with:

    git status
    git diff
•	Use the GitHub Issues or Projects board to track tasks.
________________________________________
By following these rules, we can maintain a clean and efficient workflow for NGO Saathi. Happy coding! 😊

<<<<<<< HEAD
=======
>>>>>>> master
>>>>>>> master-holder
