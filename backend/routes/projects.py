from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from pydantic import BaseModel
from supabase import Client
import os

router = APIRouter(prefix="/projects", tags=["projects"])

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    repository_url: Optional[str] = None
    repository_type: str = "upload"

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    repository_url: Optional[str] = None

def get_supabase():
    from supabase import create_client
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    return create_client(url, key)

@router.get("/")
async def get_projects(user_id: str, supabase: Client = Depends(get_supabase)):
    result = supabase.table("projects").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()
    return result.data

@router.post("/")
async def create_project(project: ProjectCreate, user_id: str, supabase: Client = Depends(get_supabase)):
    project_data = {
        "user_id": user_id,
        "name": project.name,
        "description": project.description,
        "repository_url": project.repository_url,
        "repository_type": project.repository_type
    }
    
    result = supabase.table("projects").insert(project_data).execute()
    return result.data[0]

@router.get("/{project_id}")
async def get_project(project_id: str, user_id: str, supabase: Client = Depends(get_supabase)):
    result = supabase.table("projects").select("*").eq("id", project_id).eq("user_id", user_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Project not found")
    return result.data[0]

@router.put("/{project_id}")
async def update_project(project_id: str, project: ProjectUpdate, user_id: str, supabase: Client = Depends(get_supabase)):
    update_data = {k: v for k, v in project.dict().items() if v is not None}
    update_data["updated_at"] = "now()"
    
    result = supabase.table("projects").update(update_data).eq("id", project_id).eq("user_id", user_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Project not found")
    return result.data[0]

@router.delete("/{project_id}")
async def delete_project(project_id: str, user_id: str, supabase: Client = Depends(get_supabase)):
    result = supabase.table("projects").delete().eq("id", project_id).eq("user_id", user_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted successfully"}