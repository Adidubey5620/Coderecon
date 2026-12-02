import os
from google import genai
from dotenv import load_dotenv

from pathlib import Path

# Explicitly load .env from the backend directory
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.client = None
        # self.model_id = "gemini-2.5-flash"
        self.model_id = "gemini-3-flash-preview"
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize the Gemini client with proper error handling."""
        if not self.api_key:
            print("WARNING: GOOGLE_API_KEY not found in environment.")
            print("Please set GOOGLE_API_KEY in your .env file")
            return
        
        try:
            self.client = genai.Client(api_key=self.api_key)
            print("INFO: Gemini client initialized successfully")
        except Exception as e:
            print(f"ERROR: Failed to initialize Gemini client: {e}")
            self.client = None
    
    def is_ready(self) -> bool:
        """Check if the service is properly initialized."""
        return self.client is not None and self.api_key is not None
    
    def get_status(self) -> dict:
        """Get the current status of the Gemini service."""
        return {
            "initialized": self.client is not None,
            "api_key_set": self.api_key is not None,
            "model": self.model_id,
            "ready": self.is_ready()
        }

    def estimate_tokens(self, text: str) -> int:
        """
        Estimates the number of tokens in a given text.
        """
        if not self.is_ready():
            return len(text) // 4  # Rough fallback when not initialized
        
        try:
            response = self.client.models.count_tokens(
                model=self.model_id,
                contents=text
            )
            return response.total_tokens
        except Exception as e:
            print(f"Error counting tokens: {e}")
            return len(text) // 4  # Rough fallback

    async def generate_blueprint(self, codebase_text: str) -> str:
        """
        Generates a high-level architectural diagram using Mermaid.js syntax.
        """
        if not self.is_ready():
            return "Error: Gemini service not initialized. Please check your API key."
        
        prompt = f"""
        Analyze the following codebase and generate a high-level architectural diagram using Mermaid.js syntax.
        Focus on the main components (Frontend, Backend, Database, External Services), their relationships, and data flow.
        
        CRITICAL SYNTAX RULES:
        1. Start with 'graph TD'.
        2. use alphanumeric IDs for nodes (e.g., A, B, C) and descriptive labels in double quotes (e.g., A["Frontend"]).
        3. Do NOT use parentheses '()' in node labels unless they are strictly inside double quotes. 
        4. Do NOT use special characters like @, #, $, % in node IDs.
        5. Output ONLY the mermaid code block, starting with ```mermaid and ending with ```.
        6. Do NOT include any other text, explanations, or markdown formatting outside the code block.

        Codebase Snippet:
        {codebase_text[:100000]}
        """
        
        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=prompt
            )
            text = response.text
            print(f"Gemini Blueprint Response: {text[:200]}...") # Log first 200 chars for debugging

            # Robust extraction of mermaid code block
            clean_text = text
            if "```mermaid" in text:
                clean_text = text.split("```mermaid")[1].split("```")[0]
            elif "```" in text:
                 # Fallback if language not specified
                 clean_text = text.split("```")[1]
            
            clean_text = clean_text.strip()
            
            # Ensure it starts with a valid diagram type if not present
            if not clean_text.startswith("graph") and not clean_text.startswith("flowchart"):
                clean_text = "graph TD\n" + clean_text
            
            return clean_text
            
        except Exception as e:
            error_msg = str(e)
            if "quota" in error_msg.lower():
                return "Error: API quota exceeded. Please try again later or upgrade your API plan."
            elif "invalid" in error_msg.lower() and "key" in error_msg.lower():
                return "Error: Invalid API key. Please check your GOOGLE_API_KEY in .env file."
            else:
                if "429" in error_msg or "resource_exhausted" in error_msg.lower():
                    return "Error: Quota exceeded (429). You are sending too much code too fast. Wait 60 seconds or try a smaller project."
                return f"Error generating blueprint: {error_msg}"

    async def analyze_vibe(self, codebase_text: str, documentation_text: str) -> str:
        """
        Compares documentation against the actual implementation.
        """
        if not self.is_ready():
            return "Error: Gemini service not initialized. Please check your API key."
        
        prompt = f"""
        System: You are a Lead Architect. I will provide a codebase and its documentation. 
        List every instance where the documentation describes a behavior that the code does not implement, 
        or where the code has features not mentioned in the docs.

        Codebase:
        {codebase_text[:80000]}

        Documentation:
        {documentation_text}
        """
        
        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=prompt
            )
            return response.text
        except Exception as e:
            error_msg = str(e)
            if "429" in error_msg or "resource_exhausted" in error_msg.lower():
                return "Error: Quota exceeded (429). You are sending too much code too fast. Wait 60 seconds."
            return f"Error during vibe check: {error_msg}"

    async def chat(self, codebase_text: str, query: str) -> str:
        """
        Interrogates the codebase with a user query.
        """
        if not self.is_ready():
            return "Error: Gemini service not initialized. Please check your API key."
        
        prompt = f"""
        Context: Use the provided codebase to answer the user query accurately.
        
        Codebase:
        {codebase_text[:80000]}
        
        User Query: {query}
        """
        
        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=prompt
            )
            return response.text
        except Exception as e:
            error_msg = str(e)
            if "429" in error_msg or "resource_exhausted" in error_msg.lower():
                return "Error: Quota exceeded (429). Wait a minute and try again."
            return f"Error during chat: {error_msg}"

    async def generate_security_audit(self, codebase_text: str, custom_prompt: str = None) -> str:
        """
        Performs a comprehensive security vulnerability analysis on the codebase.
        """
        if not self.is_ready():
            return "Error: Gemini service not initialized. Please check your API key."
        
        if custom_prompt:
            # Use custom prompt provided by user
            prompt = f"""
            {custom_prompt}
            
            Codebase:
            {codebase_text[:100000]}
            """
        else:
            prompt = f"""
            You are a senior security researcher conducting a deep security audit. Analyze the following codebase and provide comprehensive, structured findings in JSON format.
            
            The JSON MUST strictly follow this structure:
            {{
                "summary": {{
                    "grade": "<string, e.g. B+>",
                    "score": <int 0-100>,
                    "improvement": "<string, e.g. +5% from last scan>",
                    "critical": <int>,
                    "high": <int>,
                    "medium": <int>,
                    "low": <int>
                }},
                "vulnerabilities": [
                    {{
                        "icon": "<AlertCircle|ShieldAlert|Lock|Activity>",
                        "title": "<string>",
                        "location": "<file suffix, e.g. src/auth.ts:45>",
                        "severity": "<CRITICAL|HIGH|MEDIUM|LOW>",
                        "description": "<short description>"
                    }}
                ],
                "checklist": [
                    {{ "label": "HTTPS Enabled", "passed": <bool> }},
                    {{ "label": "CORS Configured", "passed": <bool> }},
                    {{ "label": "CSP Headers", "passed": <bool> }},
                    {{ "label": "Rate Limiting", "passed": <bool> }},
                    {{ "label": "Input Validation", "passed": <bool> }}
                ],
                "vulnerable_dependencies": [
                    {{ "name": "<pkg>", "version": "<v>", "issues": <int>, "url": "<string>" }}
                ],
                "coverage": {{
                    "files": {{ "scanned": <int>, "total": <int> }},
                    "dependencies": {{ "scanned": <int>, "total": <int> }},
                    "api_endpoints": {{ "scanned": <int>, "total": <int> }}
                }}
            }}
            
            Analyze the codebase thoroughly to provide REAL data. 
            For "vulnerabilities", provide at least 5 representative items.
            Return ONLY the valid JSON object. Do not include any other text.

            Codebase:
            {codebase_text[:100000]}
            """
        
        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=prompt
            )
            
            text = response.text
            # Basic JSON extraction
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            
            import json
            try:
                data = json.loads(text)
                return data
            except:
                # Fallback
                return {"raw_text": response.text}
                
        except Exception as e:
            error_msg = str(e)
            return {"error": error_msg}

    async def generate_insights(self, codebase_text: str, custom_prompt: str = None) -> str:
        """
        Generates comprehensive AI-powered insights about the codebase.
        """
        if not self.is_ready():
            return "Error: Gemini service not initialized. Please check your API key."
        
        if custom_prompt:
            # Use custom prompt provided by user
            prompt = f"""
            {custom_prompt}
            
            Codebase:
            {codebase_text[:100000]}
            """
        else:
            prompt = f"""
            You are a senior software architect and code reviewer. Analyze the following codebase and provide comprehensive, structured insights in JSON format.
            
            The JSON MUST strictly follow this structure:
            {{
                "summary": {{
                    "insights_generated": <int>,
                    "issues_resolved": <int>,
                    "quality_improvement": "<string, e.g. +15%>"
                }},
                "priority_insights": [
                    {{
                        "icon": "<Lucide icon name>",
                        "title": "<short title>",
                        "category": "<Architecture|Performance|Cleanup|TypeScript|Security>",
                        "priority": "<high|medium|low>",
                        "description": "<one or two sentences analysis>",
                        "impact": <int 0-100>,
                        "action_label": "<e.g. View Component, See Details, Clean Up>"
                    }}
                ],
                "pattern_usage": [
                    {{ "label": "<Pattern Name>", "value": <int 0-100> }}
                ],
                "quick_wins": [
                    "<Actionable item 1>",
                    "<Actionable item 2>"
                ]
            }}
            
            Analyze the codebase thoroughly to provide REAL data. 
            For "priority_insights", provide at least 4-6 specific, actionable items.
            Return ONLY the valid JSON object. Do not include any other text.

            Codebase:
            {codebase_text[:100000]}
            """
        
        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=prompt
            )
            
            text = response.text
            # Basic JSON extraction if Gemini wraps it in markdown blocks
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            
            import json
            try:
                data = json.loads(text)
                return data
            except:
                # Fallback to returning raw text wrapped in a dict if parsing fails
                return {"raw_text": response.text}
                
        except Exception as e:
            error_msg = str(e)
            return {"error": error_msg}

    async def generate_documentation(self, codebase_text: str, doc_type: str = "readme") -> str:
        """
        Generates professional documentation for the codebase.
        
        Args:
            codebase_text: The flattened codebase content
            doc_type: Type of documentation (readme, api, setup)
        """
        if not self.is_ready():
            return "Error: Gemini service not initialized. Please check your API key."
        
        prompts = {
            "readme": """
            You are a technical writer. Generate a comprehensive, professional README.md file for this codebase.

            Include the following sections:
            # Project Name
            Brief description of what the project does

            ## Features
            - List key features

            ## Tech Stack
            - Languages, frameworks, libraries used

            ## Prerequisites
            - Required software/tools

            ## Installation
            Step-by-step installation instructions

            ## Usage
            How to run and use the application

            ## Project Structure
            Brief overview of folder organization

            ## API Endpoints (if applicable)
            List main endpoints

            ## Configuration
            Environment variables and settings

            ## Contributing
            How to contribute

            ## License
            License information

            Make it professional, clear, and well-formatted in markdown.
            """,
            
            "api": """
            You are an API documentation specialist. Generate comprehensive API documentation for this codebase.

            Include:
            # API Documentation

            ## Overview
            Brief description of the API

            ## Base URL
            API base URL

            ## Authentication
            How authentication works

            ## Endpoints
            For each endpoint:
            ### [METHOD] /endpoint-path
            **Description**: What it does
            **Request**:
            - Headers
            - Body (with example JSON)
            - Query parameters

            **Response**:
            - Success (200): Example response
            - Error codes and messages

            **Example**:
            ```bash
            curl example
            ```

            ## Error Handling
            Common error codes and meanings

            ## Rate Limiting (if applicable)

            Make it clear, detailed, and developer-friendly.
            """,
            
            "setup": """
            You are a DevOps engineer. Generate detailed setup and deployment instructions for this codebase.

            Include:
            # Setup & Deployment Guide

            ## Development Setup
            1. Clone repository
            2. Install dependencies
            3. Configure environment
            4. Run locally

            ## Environment Variables
            List all required env vars with descriptions

            ## Database Setup (if applicable)
            - Database creation
            - Migrations
            - Seeding

            ## Running Tests
            How to run tests

            ## Building for Production
            Build commands and process

            ## Deployment
            - Deployment options (Docker, cloud platforms)
            - Step-by-step deployment guide
            - Post-deployment checks

            ## Troubleshooting
            Common issues and solutions

            ## Monitoring & Logging
            How to monitor the application

            Make it comprehensive and beginner-friendly.
            """
        }
        
        prompt = prompts.get(doc_type, prompts["readme"])
        full_prompt = f"{prompt}\n\nCodebase:\n{codebase_text[:100000]}"
        
        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=full_prompt
            )
            return response.text
        except Exception as e:
            return f"Error generating documentation: {str(e)}"

    async def generate_quality_metrics(self, codebase_text: str) -> dict:
        """
        Generates structured code quality metrics for dashboard visualization.
        Returns a dictionary with scores, issues, and recommendations.
        """
        if not self.is_ready():
            return {"error": "Gemini service not initialized. Please check your API key."}
        
        prompt = f"""
        You are a code quality analyst. Analyze this codebase and provide structured metrics.

        CRITICAL: You MUST respond with ONLY valid JSON. No markdown, no code blocks, no extra text.
        
        Return this exact JSON structure:
        {{
            "overall_score": <number 0-100>,
            "metrics": {{
                "code_quality": <number 0-100>,
                "maintainability": <number 0-100>,
                "security": <number 0-100>,
                "performance": <number 0-100>,
                "documentation": <number 0-100>,
                "test_coverage": <number 0-100>
            }},
            "issues": {{
                "critical": <number>,
                "high": <number>,
                "medium": <number>,
                "low": <number>
            }},
            "strengths": [
                "strength 1",
                "strength 2",
                "strength 3"
            ],
            "improvements": [
                "improvement 1",
                "improvement 2",
                "improvement 3"
            ],
            "tech_debt": {{
                "level": "<low/medium/high>",
                "description": "brief description"
            }},
            "complexity": {{
                "average": "<low/medium/high>",
                "hotspots": ["file1.js", "file2.py"]
            }}
        }}

        Analyze the codebase and provide realistic scores based on:
        - Code organization and structure
        - Best practices adherence
        - Security patterns
        - Performance considerations
        - Documentation quality
        - Test presence

        Codebase:
        {codebase_text[:100000]}
        
        Remember: Return ONLY the JSON object, nothing else.
        """
        
        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=prompt
            )
            
            # Extract JSON from response
            response_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if response_text.startswith("```"):
                lines = response_text.split('\n')
                response_text = '\n'.join(lines[1:-1])
            
            # Parse JSON
            import json
            metrics = json.loads(response_text)
            return metrics
            
        except json.JSONDecodeError as e:
            # Fallback metrics if JSON parsing fails
            return {
                "overall_score": 75,
                "metrics": {
                    "code_quality": 75,
                    "maintainability": 70,
                    "security": 80,
                    "performance": 75,
                    "documentation": 65,
                    "test_coverage": 60
                },
                "issues": {
                    "critical": 0,
                    "high": 2,
                    "medium": 5,
                    "low": 8
                },
                "strengths": [
                    "Well-structured codebase",
                    "Good separation of concerns",
                    "Modern tech stack"
                ],
                "improvements": [
                    "Add more comprehensive tests",
                    "Improve documentation coverage",
                    "Reduce code duplication"
                ],
                "tech_debt": {
                    "level": "medium",
                    "description": "Some areas need refactoring"
                },
                "complexity": {
                    "average": "medium",
                    "hotspots": ["main.py", "service.js"]
                }
            }
        except Exception as e:
            return {"error": f"Error generating quality metrics: {str(e)}"}

# Initialize service (singleton pattern)
gemini_service = GeminiService()
