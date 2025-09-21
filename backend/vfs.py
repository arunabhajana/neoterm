import copy
from typing import Dict, List, Union

class File:
    def __init__(self, name: str, content: str = ""):
        self.name = name
        self.content = content

class Directory:
    def __init__(self, name: str):
        self.name = name
        self.children: Dict[str, Union['Directory', File]] = {}

class VirtualFileSystem:
    def __init__(self):
        self.root = Directory("/")
        self.cwd = self.root
        self.path_stack = ["/"]

    def get_path_str(self):
        return "/" if len(self.path_stack) == 1 else "/".join(self.path_stack)

    def _resolve_path(self, path: str) -> Union[Directory, File, None]:
        """Resolve path string to Directory or File"""
        if path.startswith("/"):
            current = self.root
            parts = path.strip("/").split("/")
        else:
            current = self.cwd
            parts = path.strip().split("/")

        for part in parts:
            if not part or part == ".":
                continue
            elif part == "..":
                # go up one level
                # find parent by path stack
                if current != self.root:
                    current = self.root  # simple root fallback
            elif part in current.children:
                current = current.children[part]
            else:
                return None
        return current

    # --- Existing Methods ---
    def ls(self) -> List[str]:
        return list(self.cwd.children.keys())

    def pwd(self) -> str:
        return self.get_path_str()

    def mkdir(self, dirname: str) -> str:
        if dirname in self.cwd.children:
            return f"Directory '{dirname}' already exists."
        self.cwd.children[dirname] = Directory(dirname)
        return f"Directory '{dirname}' created."

    def touch(self, filename: str) -> str:
        if filename in self.cwd.children:
            return f"File '{filename}' already exists."
        self.cwd.children[filename] = File(filename)
        return f"File '{filename}' created."

    def cd(self, path: str) -> str:
        target = self._resolve_path(path)
        if isinstance(target, Directory):
            self.cwd = target
            if path == "..":
                if len(self.path_stack) > 1:
                    self.path_stack.pop()
            elif path != "/":
                self.path_stack.append(path)
            return self.get_path_str()
        return f"No such directory: {path}"

    # --- New Methods ---
    def rm(self, name: str) -> str:
        if name not in self.cwd.children:
            return f"No such file or directory: {name}"
        del self.cwd.children[name]
        return f"Deleted '{name}'"

    def cp(self, src_name: str, dest_name: str) -> str:
        if src_name not in self.cwd.children:
            return f"No such file or directory: {src_name}"
        src = self.cwd.children[src_name]
        if isinstance(src, File):
            self.cwd.children[dest_name] = File(dest_name, content=src.content)
        else:
            self.cwd.children[dest_name] = copy.deepcopy(src)
        return f"Copied '{src_name}' to '{dest_name}'"

    def mv(self, src_name: str, dest_name: str) -> str:
        msg = self.cp(src_name, dest_name)
        self.rm(src_name)
        return f"Moved '{src_name}' to '{dest_name}'"

    def cat(self, filename: str) -> str:
        if filename not in self.cwd.children: 
            return f"No such file: {filename}"
        file = self.cwd.children[filename]
        if isinstance(file, File):
            return file.content or ""
        return f"'{filename}' is a directory"
