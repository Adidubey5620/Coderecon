import os
import shutil
from github import Github
try:
    from git import Repo
    GIT_AVAILABLE = True
except ImportError:
    GIT_AVAILABLE = False
    print("WARNING: Git is not installed. GitHub cloning features will be disabled.")
    print("To enable GitHub integration, install Git: https://git-scm.com/downloads")
import tempfile
from pathlib import Path

class GitHubService:
    def __init__(self):
        self.token = os.getenv("GITHUB_TOKEN")
        self.client = Github(self.token) if self.token else None
        self.temp_dir = Path("c:/Users/MY PC/Codereviewer/backend/temp_github")
        self.temp_dir.mkdir(parents=True, exist_ok=True)
        self.git_available = GIT_AVAILABLE

    def is_authenticated(self):
        return self.client is not None

    def clone_repository(self, repo_url: str):
        """Clones a GitHub repository to a temporary directory."""
        if not self.git_available:
            raise RuntimeError("Git is not installed. Please install Git from https://git-scm.com/downloads to use GitHub cloning features.")
        try:
            repo_name = repo_url.rstrip("/").split("/")[-1].replace(".git", "")
            target_path = self.temp_dir / repo_name
            
            # Clean up existing clone if any
            if target_path.exists():
                import stat
                def remove_readonly(func, path, excinfo):
                    os.chmod(path, stat.S_IWRITE)
                    func(path)
                
                # Try multiple times for Windows locks
                import time
                for i in range(3):
                    try:
                        shutil.rmtree(target_path, onerror=remove_readonly)
                        break
                    except Exception as e:
                        if i == 2: raise e
                        time.sleep(0.5)
                
            Repo.clone_from(repo_url, target_path, depth=1) # Shallow clone for speed
            return str(target_path), None
        except Exception as e:
            error_msg = str(e)
            print(f"Error cloning repo: {error_msg}")
            return None, error_msg

    def get_pull_requests(self, repo_full_name: str):
        """Fetches open pull requests for a repository."""
        if not self.client:
            return {"error": "GitHub token not configured"}
            
        try:
            repo = self.client.get_repo(repo_full_name)
            pulls = repo.get_pulls(state='open', sort='created')
            
            pr_list = []
            for pr in pulls:
                pr_list.append({
                    "number": pr.number,
                    "title": pr.title,
                    "user": pr.user.login,
                    "created_at": pr.created_at.isoformat(),
                    "url": pr.html_url
                })
            return pr_list
        except Exception as e:
            return {"error": str(e)}

    def get_pr_diff(self, repo_full_name: str, pr_number: int):
        """Fetches the diff content for a specific pull request."""
        if not self.client:
            return {"error": "GitHub token not configured"}
            
        try:
            repo = self.client.get_repo(repo_full_name)
            pr = repo.get_pull(pr_number)
            
            # Fetch files changed
            files = pr.get_files()
            changes = []
            for file in files:
                changes.append({
                    "filename": file.filename,
                    "status": file.status,
                    "additions": file.additions,
                    "deletions": file.deletions,
                    "patch": file.patch
                })
            return changes
        except Exception as e:
            return {"error": str(e)}

    def post_pr_comment(self, repo_full_name: str, pr_number: int, comment: str):
        """Posts a comment on a pull request."""
        if not self.client:
            return {"error": "GitHub token not configured"}
            
        try:
            repo = self.client.get_repo(repo_full_name)
            pr = repo.get_pull(pr_number)
            pr.create_issue_comment(comment)
            return {"status": "success"}
        except Exception as e:
            return {"error": str(e)}

github_service = GitHubService()
