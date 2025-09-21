from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from pydantic import BaseModel
from typing import List
from vfs import VirtualFileSystem

app = FastAPI()
vfs = VirtualFileSystem()

# --- CORS setup ---
origins = [ 
    "http://localhost:5173", 
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,      
    allow_credentials=True,
    allow_methods=["*"],        
    allow_headers=["*"],        
)

class CommandRequest(BaseModel):
    command: str

class CommandResponse(BaseModel):
    output: List[str]

@app.post("/execute", response_model=CommandResponse)
def execute_command(req: CommandRequest):
    cmd_parts = req.command.strip().split()
    if not cmd_parts:
        return {"output": []}

    cmd, *args = cmd_parts
    args = args or []

    output = []

    if cmd == "ls":
        output = vfs.ls()
    elif cmd == "pwd":
        output = [vfs.pwd()]
    elif cmd == "mkdir":
        if args:
            output = [vfs.mkdir(args[0])]
        else:
            output = ["mkdir: missing operand"]
    elif cmd == "touch":
        if args:
            output = [vfs.touch(args[0])]
        else:
            output = ["touch: missing operand"]
    elif cmd == "cd":
        if args:
            output = [vfs.cd(args[0])]
        else:
            output = [vfs.cd("/")]
    elif cmd == "rm":
        if args:
            output = [vfs.rm(args[0])]
        else:
            output = ["rm: missing operand"]
    elif cmd == "cp":
        if len(args) >= 2:
            output = [vfs.cp(args[0], args[1])]
        else:
            output = ["cp: missing source or destination"]
    elif cmd == "mv":
        if len(args) >= 2:
            output = [vfs.mv(args[0], args[1])]
        else:
            output = ["mv: missing source or destination"]
    elif cmd == "cat":
        if args:
            output = [vfs.cat(args[0])]
        else:
            output = ["cat: missing file operand"]
    else:
        output = [f"{cmd}: command not found"]

    return {"output": output}
