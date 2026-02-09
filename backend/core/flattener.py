import os
from pathlib import Path

def flatten_repository(root_dir: str, ignore_list=None):
    """
    Recursively reads the directory and concatenates files into an XML-tagged string.
    Enhanced to handle Windows long path issues.
    """
    if ignore_list is None:
        ignore_list = {
            '.git', '__pycache__', 'node_modules', '.venv', 'venv', 
            'dist', 'build', '.next', 'coverage', '.pytest_cache',
            'vendor', 'packages', '.nuget', 'obj', 'bin'
        }
    
    flattened_content = []
    root_path = Path(root_dir)
    
    for path in root_path.rglob('*'):
        try:
            # Skip directories
            if path.is_dir():
                continue
            
            # Check if any part of the path is in the ignore list
            if any(part in ignore_list for part in path.parts):
                continue
            
            # Skip if path is too long (Windows limitation)
            if len(str(path)) > 250:
                print(f"Skipping file with long path: {path}")
                continue
            
            # Skip binary files (simple check by extension)
            binary_extensions = {
                '.png', '.jpg', '.jpeg', '.gif', '.ico', '.pdf', 
                '.zip', '.exe', '.pyc', '.dll', '.so', '.dylib',
                '.woff', '.woff2', '.ttf', '.eot', '.mp4', '.mp3'
            }
            if path.suffix.lower() in binary_extensions:
                continue
            
            # Try to read the file
            with open(path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
                # Skip very large files (> 1MB)
                if len(content) > 1_000_000:
                    print(f"Skipping large file: {path}")
                    continue
                    
                relative_path = path.relative_to(root_path)
                flattened_content.append(f'<file path="{relative_path}">\n{content}\n</file>')
                
        except (PermissionError, OSError) as e:
            print(f"Skipping {path}: {e}")
            continue
        except Exception as e:
            print(f"Error reading {path}: {e}")
            continue
    
    return "\n\n".join(flattened_content)

if __name__ == "__main__":
    # Test on the current directory
    test_repo = flatten_repository('.')
    print(test_repo[:500])
