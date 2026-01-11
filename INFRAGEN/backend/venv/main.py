from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from parser import parse_text
from terraform_gen import generate_terraform
from security import validate_security

app = FastAPI(title="Cloud Infrastructure Builder API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage (resets on server restart)
current_infrastructure = None


# Request models
class ParseRequest(BaseModel):
    description: str

class UpdateRequest(BaseModel):
    infrastructure: dict


@app.get("/")
async def root():
    return {
        "message": "Cloud Infrastructure Builder API",
        "status": "running",
        "endpoints": ["/parse", "/update", "/validate"]
    }


@app.post("/parse")
async def parse_description(request: ParseRequest):
    """
    Parse plain English description into infrastructure
    """
    global current_infrastructure
    
    try:
        # Parse text to infrastructure JSON
        current_infrastructure = parse_text(request.description)
        
        # Generate Terraform code
        terraform_code = generate_terraform(current_infrastructure)
        
        # Validate security
        security_issues = validate_security(current_infrastructure)
        
        return {
            "success": True,
            "infrastructure": current_infrastructure,
            "terraform": terraform_code,
            "security_issues": security_issues
        }
    
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


@app.post("/update")
async def update_infrastructure(request: UpdateRequest):
    """
    Update infrastructure from diagram changes
    """
    global current_infrastructure
    
    try:
        current_infrastructure = request.infrastructure
        
        # Regenerate Terraform
        terraform_code = generate_terraform(current_infrastructure)
        
        # Revalidate security
        security_issues = validate_security(current_infrastructure)
        
        return {
            "success": True,
            "terraform": terraform_code,
            "security_issues": security_issues
        }
    
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


@app.get("/current")
async def get_current_infrastructure():
    """
    Get current infrastructure state
    """
    if current_infrastructure is None:
        return {"infrastructure": None}
    
    return {"infrastructure": current_infrastructure}


# Run with: uvicorn main:app --reload
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)