import os
from pathlib import Path
from typing import Dict, List, Any

def build_file_tree(root_dir: str, ignore_list=None) -> Dict[str, Any]:
    """
    Builds a hierarchical file tree structure from a directory.
    Returns a nested dictionary representing the file/folder structure.
    """
    if ignore_list is None:
        ignore_list = {
            '.git', '__pycache__', 'node_modules', '.venv', 'venv', 
            'dist', 'build', '.next', 'coverage', '.pytest_cache',
            'vendor', 'packages', '.nuget', 'obj', 'bin'
        }
    
    def get_tree(path: Path, base_path: Path) -> Dict[str, Any]:
        """Recursively build tree structure."""
        name = path.name
        relative_path = str(path.relative_to(base_path))
        
        # Check if should be ignored
        if name in ignore_list:
            return None
        
        # Skip if path is too long
        if len(str(path)) > 250:
            return None
        
        if path.is_file():
            # Skip binary files
            binary_extensions = {
                '.png', '.jpg', '.jpeg', '.gif', '.ico', '.pdf', 
                '.zip', '.exe', '.pyc', '.dll', '.so', '.dylib',
                '.woff', '.woff2', '.ttf', '.eot', '.mp4', '.mp3'
            }
            if path.suffix.lower() in binary_extensions:
                return None
            
            try:
                size = path.stat().st_size
                # Skip very large files (> 1MB)
                if size > 1_000_000:
                    return None
                
                return {
                    'name': name,
                    'type': 'file',
                    'path': relative_path,
                    'size': size,
                    'extension': path.suffix
                }
            except (PermissionError, OSError):
                return None
        
        elif path.is_dir():
            children = []
            try:
                for child in sorted(path.iterdir(), key=lambda x: (not x.is_dir(), x.name.lower())):
                    child_node = get_tree(child, base_path)
                    if child_node:
                        children.append(child_node)
                
                if not children:  # Skip empty directories
                    return None
                
                return {
                    'name': name,
                    'type': 'folder',
                    'path': relative_path,
                    'children': children,
                    'count': len(children)
                }
            except (PermissionError, OSError):
                return None
        
        return None
    
    root_path = Path(root_dir)
    if not root_path.exists():
        return {'name': 'Repository', 'type': 'folder', 'children': [], 'count': 0}
    
    tree = get_tree(root_path, root_path)
    
    # If root is a single folder, use it; otherwise create a wrapper
    if tree and tree['type'] == 'folder':
        return tree
    else:
        return {'name': 'Repository', 'type': 'folder', 'children': [tree] if tree else [], 'count': 1 if tree else 0}
