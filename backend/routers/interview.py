from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status

from models.AnswerRequest import AnswerRequest  
from models.AnswerResponse import AnswerResponse
from models.interview import InterviewStatusEnum
from services.interview_service import create_session, get_session, save_answer
from utils.file_utils import extract_text, validate_file
from services.ai_service import generate_question_service, generate_report_service
 
router = APIRouter(
    prefix="/interview",
    tags=["interview"]
)

@router.post("/generate-question")
async def generate_question(job_title: str = Form(...), job_description: str = Form(...), resume: UploadFile = File(...)):
    
    # Validate Resume File
    await validate_file(resume)

    # Extract text from resume file
    resume_text = await extract_text(resume)

    # Generate questions and intro text using job title, job description and resume content
    response = await generate_question_service(job_title=job_title, job_description=job_description, resume_text=resume_text)

    print(response)

    session = create_session(response.get("introText")) 

    session.questions = response.get("questions")

    return {
        "session_id": session.session_id
    }



@router.get("/start/{session_id}")
async def start_interview(session_id: str):

    session = get_session(session_id)

    if not session or session.status == InterviewStatusEnum.COMPLETED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview session not found")    

    return {
        "introText": session.introText,
        "firstQuestion": session.questions[0]
    }



@router.post("/submit", response_model=AnswerResponse)
async def submit_answer(answerReq: AnswerRequest):
    session = get_session(answerReq.session_id)

    if not session or session.status == InterviewStatusEnum.COMPLETED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview session not found")
    
    save_answer(answerReq.answer, answerReq.skip, session)

    if session.status == InterviewStatusEnum.COMPLETED:
        return {
            "inteviewEnded": True
        }
    
    return {
        "inteviewEnded": False,
        "nextQuestion": session.questions[session.current_index]
    }

@router.put("/end/{session_id}")
async def end_interview(session_id: str):
    session = get_session(session_id)

    if not session or session.status == InterviewStatusEnum.COMPLETED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview session not found")
    
    session.status = InterviewStatusEnum.COMPLETED

    if session.status == InterviewStatusEnum.COMPLETED:
        return {
            "inteviewEnded": True
        }
    
@router.get("/report/{session_id}")
async def report(session_id: str):
    session = get_session(session_id)

    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview session not found")
    
    response = await generate_report_service(session.answers)

    return {
        "result": response
    }