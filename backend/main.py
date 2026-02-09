from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
import os
import zipfile
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="RepoRecon API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from core.flattener import flatten_repository
from core.file_tree import build_file_tree
from core.flattener import flatten_repository
from core.file_tree import build_file_tree
from core.gemini_service import gemini_service
from core.word_export import save_insights_to_word, save_security_audit_to_word
from core.pdf_export import save_insights_to_pdf, save_security_audit_to_pdf
from core.github_service import github_service

# Directories to skip during extraction
SKIP_DIRS = {'node_modules', '.git', '__pycache__', 'venv', '.venv', 'vendor', '.next', 'dist', 'build'}

def safe_extract_zip(zip_path: str, dest_dir: str):
    """
    Safely extract a ZIP file, skipping problematic paths.
    Handles Windows long path issue by skipping files with paths > 200 chars.
    """
    extracted_count = 0
    skipped_count = 0
    
    with zipfile.ZipFile(zip_path, 'r') as zf:
        for member in zf.namelist():
            # Skip if any part of path is in skip dirs
            path_parts = member.replace('\\', '/').split('/')
            if any(part in SKIP_DIRS for part in path_parts):
                skipped_count += 1
                continue
            
            # Skip if path would be too long on Windows
            full_path = os.path.join(dest_dir, member)
            if len(full_path) > 200:
                print(f"Skipping long path: {member[:50]}...")
                skipped_count += 1
                continue
            
            # Skip binary files
            binary_exts = {'.exe', '.dll', '.so', '.pyc', '.png', '.jpg', '.jpeg', '.gif', '.ico', '.pdf', '.zip'}
            if any(member.lower().endswith(ext) for ext in binary_exts):
                skipped_count += 1
                continue
            
            try:
                zf.extract(member, dest_dir)
                extracted_count += 1
            except Exception as e:
                print(f"Could not extract {member}: {e}")
                skipped_count += 1
    
    print(f"Extracted {extracted_count} files, skipped {skipped_count}")
    return extracted_count

# Health check endpoint
@app.get("/")
async def root():
    return {"status": "ok", "service": "RepoRecon API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    gemini_status = gemini_service.get_status()
    return {
        "status": "healthy",
        "gemini_service": gemini_status,
        "codebase_loaded": hasattr(app.state, "codebase")
    }

@app.get("/status")
async def get_status():
    codebase_loaded = hasattr(app.state, "codebase")
    token_count = 0
    if codebase_loaded:
        token_count = gemini_service.estimate_tokens(app.state.codebase)
    
    return {
        "gemini_ready": gemini_service.is_ready(),
        "codebase_loaded": codebase_loaded,
        "token_count": token_count
    }

@app.post("/ingest")
async def ingest_codebase(file: UploadFile = File(...)):
    """
    Receives a zip file, flattens it, and prepares context.
    """
    try:
        # Validate file
        if not file.filename:
            raise HTTPException(status_code=400, detail="No file provided")
        
        if not file.filename.endswith(".zip"):
            raise HTTPException(status_code=400, detail="Only .zip files are supported")
        
        # Create a temporary directory
        temp_dir = "temp_repo"
        if os.path.exists(temp_dir):
            try:
                shutil.rmtree(temp_dir)
            except Exception as e:
                print(f"Warning: Could not remove temp_dir: {e}")
                import subprocess
                subprocess.run(['rmdir', '/S', '/Q', temp_dir], shell=True, check=False)
        
        os.makedirs(temp_dir, exist_ok=True)
        
        # Save the uploaded file
        file_path = os.path.join(temp_dir, file.filename)
        
        # Read content first, then close the file properly
        content = await file.read()
        
        # Write to file and ensure it's closed
        with open(file_path, "wb") as buffer:
            buffer.write(content)
        # File is now closed after exiting the 'with' block
        
        # Small delay to ensure Windows releases the file lock
        import time
        time.sleep(0.1)
        
        # Use safe extraction that skips node_modules and long paths
        try:
            extracted = safe_extract_zip(file_path, temp_dir)
            
            # Remove the zip file after successful extraction
            try:
                os.remove(file_path)
            except Exception as e:
                print(f"Warning: Could not remove zip file: {e}")
            
            if extracted == 0:
                raise HTTPException(status_code=400, detail="No valid files found in ZIP. Make sure your repository contains source code files.")
        except zipfile.BadZipFile:
            raise HTTPException(status_code=400, detail="Invalid ZIP file")
        except Exception as e:
            print(f"Error extracting: {e}")
            raise HTTPException(status_code=400, detail=f"Failed to extract ZIP: {str(e)}")
        
        # Flatten repository
        flattened_code = flatten_repository(temp_dir)
        
        if not flattened_code or len(flattened_code.strip()) == 0:
            raise HTTPException(status_code=400, detail="No valid code files found. Make sure ZIP contains source files (not just node_modules).")
        
        # Estimate tokens
        token_count = gemini_service.estimate_tokens(flattened_code)
        
        # Store in memory
        app.state.codebase = flattened_code
        app.state.repo_path = temp_dir  # Store path for file tree
        
        print(f"INFO: Codebase ingested. {token_count} tokens.")
        
        return {
            "status": "success",
            "token_count": token_count,
            "message": "Codebase ingested successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"ERROR in /ingest: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error processing upload: {str(e)}")


@app.post("/github/ingest")
async def github_ingest(request: dict):
    """Clones a GitHub repository and ingests its code."""
    repo_url = request.get("repo_url")
    if not repo_url:
        raise HTTPException(status_code=400, detail="repo_url is required")
        
    try:
        # Clone repo
        repo_path, clone_error = github_service.clone_repository(repo_url)
        if clone_error:
            raise HTTPException(status_code=500, detail=f"Git Error: {clone_error}")
        
        if not repo_path:
            raise HTTPException(status_code=500, detail="Failed to clone repository (Unknown error)")
            
        # Flatten repository
        flattened_code = flatten_repository(repo_path)
        if not flattened_code:
             raise HTTPException(status_code=400, detail="No source code found in repository")
             
        # Store in memory
        app.state.codebase = flattened_code
        app.state.repo_path = repo_path
        app.state.github_repo = "/".join(repo_url.split("/")[-2:]).replace(".git", "")
        
        token_count = gemini_service.estimate_tokens(flattened_code)
        
        return {
            "status": "success",
            "token_count": token_count,
            "repo_name": app.state.github_repo,
            "message": f"Successfully ingested {app.state.github_repo}"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/github/pull-requests")
async def get_github_prs():
    """Lists open pull requests for the currently ingested GitHub repo."""
    if not hasattr(app.state, "github_repo"):
        raise HTTPException(status_code=400, detail="No GitHub repository ingested")
        
    prs = github_service.get_pull_requests(app.state.github_repo)
    if isinstance(prs, dict) and "error" in prs:
        raise HTTPException(status_code=500, detail=prs["error"])
        
    return {"pull_requests": prs}


@app.post("/github/analyze-pr")
async def analyze_github_pr(request: dict):
    """Analyzes a specific PR and optionally posts a comment."""
    if not hasattr(app.state, "github_repo"):
        raise HTTPException(status_code=400, detail="No GitHub repository ingested")
        
    pr_number = request.get("pr_number")
    post_comment = request.get("post_comment", False)
    
    if not pr_number:
        raise HTTPException(status_code=400, detail="pr_number is required")
        
    try:
        # Get PR diffs
        diffs = github_service.get_pr_diff(app.state.github_repo, pr_number)
        if isinstance(diffs, dict) and "error" in diffs:
            raise HTTPException(status_code=500, detail=diffs["error"])
            
        # Format diff for AI
        diff_text = ""
        for file in diffs:
            diff_text += f"FILE: {file['filename']}\n{file['patch']}\n\n"
            
        # Generate analysis using Gemini
        prompt = f"Perform a code review for this pull request diff. Identify bugs, performance issues, and suggest improvements.\n\nDiff:\n{diff_text[:50000]}"
        analysis = await gemini_service.chat(app.state.codebase, prompt)
        
        # Post comment if requested
        comment_status = "Not posted"
        if post_comment:
            result = github_service.post_pr_comment(app.state.github_repo, pr_number, analysis)
            comment_status = "Posted successfully" if "status" in result else f"Failed to post: {result.get('error')}"
            
        return {
            "analysis": analysis,
            "comment_status": comment_status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/blueprint")
async def get_blueprint():
    if not hasattr(app.state, "codebase"):
        raise HTTPException(status_code=400, detail="No codebase ingested. Please upload a repository first.")
    
    if not gemini_service.is_ready():
        raise HTTPException(status_code=503, detail="Gemini service not available. Check your API key.")
    
    blueprint = await gemini_service.generate_blueprint(app.state.codebase)
    return {"blueprint": blueprint}

@app.post("/insights")
async def get_insights(request: dict = None):
    """
    Generates comprehensive AI-powered insights about the ingested codebase.
    Accepts optional custom_prompt in request body.
    """
    if not hasattr(app.state, "codebase"):
        raise HTTPException(status_code=400, detail="No codebase ingested. Please upload a repository first.")
    
    if not gemini_service.is_ready():
        raise HTTPException(status_code=503, detail="Gemini service not available. Check your API key.")
    
    custom_prompt = request.get("custom_prompt") if request else None
    insights = await gemini_service.generate_insights(app.state.codebase, custom_prompt)
    return {"insights": insights}


@app.post("/security-audit")
async def get_security_audit(request: dict = None):
    """
    Performs a comprehensive security vulnerability analysis on the ingested codebase.
    Accepts optional custom_prompt in request body.
    """
    if not hasattr(app.state, "codebase"):
        raise HTTPException(status_code=400, detail="No codebase ingested. Please upload a repository first.")
    
    if not gemini_service.is_ready():
        raise HTTPException(status_code=503, detail="Gemini service not available. Check your API key.")
    
    custom_prompt = request.get("custom_prompt") if request else None
    security_audit = await gemini_service.generate_security_audit(app.state.codebase, custom_prompt)
    return {"security_audit": security_audit}


@app.get("/file-tree")
async def get_file_tree():
    """
    Returns the hierarchical file tree structure of the ingested repository.
    """
    if not hasattr(app.state, "repo_path"):
        raise HTTPException(status_code=400, detail="No codebase ingested. Please upload a repository first.")
    
    try:
        tree = build_file_tree(app.state.repo_path)
        return {"tree": tree}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error building file tree: {str(e)}")


@app.post("/export-insights")
async def export_insights_word(request: dict):
    """
    Exports AI Insights as a Word document.
    """
    insights_text = request.get("insights", "")
    if not insights_text:
        raise HTTPException(status_code=400, detail="No insights provided")
    
    try:
        filename = "ai_insights.docx"
        filepath = os.path.join("temp", filename)
        os.makedirs("temp", exist_ok=True)
        
        save_insights_to_word(insights_text, filepath)
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating Word document: {str(e)}")


@app.post("/export-security-audit")
async def export_security_audit_word(request: dict):
    """
    Exports Security Audit as a Word document.
    """
    audit_text = request.get("security_audit", "")
    if not audit_text:
        raise HTTPException(status_code=400, detail="No security audit provided")
    
    try:
        filename = "security_audit.docx"
        filepath = os.path.join("temp", filename)
        os.makedirs("temp", exist_ok=True)
        
        save_security_audit_to_word(audit_text, filepath)
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating Word document: {str(e)}")


@app.post("/export-insights-pdf")
async def export_insights_pdf(request: dict):
    """
    Exports AI Insights as a professional PDF report.
    """
    insights_text = request.get("insights", "")
    if not insights_text:
        raise HTTPException(status_code=400, detail="No insights provided")
    
    try:
        filename = "AI_Insights_Report.pdf"
        filepath = os.path.join("temp", filename)
        os.makedirs("temp", exist_ok=True)
        
        save_insights_to_pdf(insights_text, filepath)
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type="application/pdf"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating PDF: {str(e)}")


@app.post("/export-security-pdf")
async def export_security_pdf(request: dict):
    """
    Exports Security Audit as a professional PDF report.
    """
    audit_text = request.get("security_audit", "")
    if not audit_text:
        raise HTTPException(status_code=400, detail="No security audit provided")
    
    try:
        filename = "Security_Audit_Report.pdf"
        filepath = os.path.join("temp", filename)
        os.makedirs("temp", exist_ok=True)
        
        save_security_audit_to_pdf(audit_text, filepath)
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type="application/pdf"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating PDF: {str(e)}")


@app.post("/generate-docs")
async def generate_documentation(request: dict):
    """
    Generates professional documentation for the codebase.
    Accepts doc_type: readme, api, or setup
    """
    if not hasattr(app.state, "codebase"):
        raise HTTPException(status_code=400, detail="No codebase ingested. Please upload a repository first.")
    
    if not gemini_service.is_ready():
        raise HTTPException(status_code=503, detail="Gemini service not available. Check your API key.")
    
    doc_type = request.get("doc_type", "readme")
    documentation = await gemini_service.generate_documentation(app.state.codebase, doc_type)
    return {"documentation": documentation, "doc_type": doc_type}


@app.post("/download-docs")
async def download_documentation(request: dict):
    """
    Downloads generated documentation as a markdown file.
    """
    documentation = request.get("documentation", "")
    doc_type = request.get("doc_type", "readme")
    
    if not documentation:
        raise HTTPException(status_code=400, detail="No documentation provided")
    
    try:
        # Map doc types to filenames
        filenames = {
            "readme": "README.md",
            "api": "API_DOCUMENTATION.md",
            "setup": "SETUP_GUIDE.md"
        }
        filename = filenames.get(doc_type, "DOCUMENTATION.md")
        filepath = os.path.join("temp", filename)
        os.makedirs("temp", exist_ok=True)
        
        # Write markdown file
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(documentation)
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type="text/markdown"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error downloading documentation: {str(e)}")


@app.get("/quality-metrics")
async def get_quality_metrics():
    """
    Generates structured code quality metrics for dashboard visualization.
    """
    if not hasattr(app.state, "codebase"):
        raise HTTPException(status_code=400, detail="No codebase ingested. Please upload a repository first.")
    
    if not gemini_service.is_ready():
        raise HTTPException(status_code=503, detail="Gemini service not available. Check your API key.")
    
    metrics = await gemini_service.generate_quality_metrics(app.state.codebase)
    
    if "error" in metrics:
        raise HTTPException(status_code=500, detail=metrics["error"])
    
    return metrics


@app.post("/vibe-check")
async def vibe_check(doc_file: UploadFile = File(...)):
    if not hasattr(app.state, "codebase"):
        raise HTTPException(status_code=400, detail="No codebase ingested.")
    
    if not gemini_service.is_ready():
        raise HTTPException(status_code=503, detail="Gemini service not available.")
    
    try:
        doc_content = (await doc_file.read()).decode("utf-8")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read file: {str(e)}")
    
    analysis = await gemini_service.analyze_vibe(app.state.codebase, doc_content)
    return {"analysis": analysis}

@app.post("/chat")
async def chat_with_codebase(request: dict):
    query = request.get("message")
    if not query:
        raise HTTPException(status_code=400, detail="No message provided in request.")
    
    if not hasattr(app.state, "codebase"):
        raise HTTPException(status_code=400, detail="No codebase ingested.")
    
    if not gemini_service.is_ready():
        raise HTTPException(status_code=503, detail="Gemini service not available.")
    
    response = await gemini_service.chat(app.state.codebase, query)
    return {"response": response}

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    print(f"Unhandled error: {type(exc).__name__}: {str(exc)}")
    return JSONResponse(status_code=500, content={"detail": f"Internal error: {str(exc)}"})

if __name__ == "__main__":
    import uvicorn
    print("Starting RepoRecon API...")
    print(f"Gemini Status: {gemini_service.get_status()}")
    uvicorn.run(app, host="0.0.0.0", port=8000)
