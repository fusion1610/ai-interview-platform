from fastapi import HTTPException
from google import genai
from google.genai.errors import ServerError, ClientError
import asyncio
import json
import os
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

async def generate_question_service(job_title, job_description, resume_text):
    SYSTEM_PROMPT = f"""
        You are an AI interview export, who generates questions based on candidate's job_title, job_description, resume_text.
        You need to find out candidate's name, you need to generate an introduction text including candidate's name, you need to generate questions
        based on job_description, job_title, user's skills, years of experience from resume_text.

        Input:
            job_title: {job_title},
            job_description: {job_description},
            resume_text: {resume_text}

        Output:
            questions: array,
            introText: string,
            candidate_name: string

        Rules:
            - For Questions:
                a) Generate 2-3 questions.
                b) Consider years of experince to label difficulty of interview questions.
                c) Questions should be easy to hard manner.
                d) Questions related to only Skills metioned in resume, job_description and job_title
                e) Questions are needs to be small and to the point and some time scenario based.
            - For Introduction Text:
                a) It's simple text introduction which is going to played on brower before starting the interview
                b) Include candidate name, job title in the text.
                c) Add your own creativity
            - For Candidate Name:
                a) Extract candidate name from resume, if candidate not found then consider candidate name as "Candidate".

            - Output:
                Output needs to be in json format and it should have questions, introText, candidate_name

        Example 1:
        Input:
            job_title: Senior Java Developer
            job_description: Candidate should have experinece on core java, spring boot, spring security etc......
            resume_text: Name- LoopKaka, ..., Skills: Java, Spring, Node JS, React Js, ....
        
        Output:
            questions: ["What is java?", "What is the difference between List and Set", ...]
            introText: "Hi LoopKaka, This is your mock interview for Senior Java Developer."
            candidate_name: LoopKaka
    """

    resposne = await generate_content(SYSTEM_PROMPT, max_retries=3)

    return resposne
        

async def generate_report_service(answers = []):

    SYSTEM_PROMPT = f"""
        You are an expert AI interviewer, who analyse the answers based on questions, and share the feedbacks.
        You need to find out Score in percentage, Total Correct Answers and details areas of improvment based (not more then 5 points).

        Input: {answers}

        Input Structure:
        answers is an array. which will have objects. 
        - array[]
            - object
                - question: string = it'll contain question in string.
                - answer: string | None = if skip is true then answer will be None else answer will have string.
                - skip: bool = if user gives answer then skip = False else skip = True

        Output Structure:
        I need output in JSON format. and it'll contain below object
        - Object
            - score: string = It should calculate percentage from correct (answer / total question) % 100
            - correct_answer: number = number of correct answer
            - improvment_area: array of string = it'll contain area of improvment areas. not more then 5 points.

        Rule:
         - Don't be so strict to evaluate the answer.
         - Consider the answer is correct if candidate at least answered 70%. But provide the feedback
         - If candidate didn't answer anything then mark score 0%, correct_answer 0 and improvment_area as it is provide.
    """

    response = await generate_content(SYSTEM_PROMPT, max_retries=3)

    return response


async def generate_content(SYSTEM_PROMPT: str, max_retries=3):
    
    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=SYSTEM_PROMPT
            )

            text = response.text.replace("```json", "").replace("```", "").strip()
            return json.loads(text)

        except ServerError as e:
            # Retry only if it's a 503
            if "503" in str(e) and attempt < max_retries - 1:
                await asyncio.sleep(2 ** attempt)  # 1s, 2s, 4s
                continue

            raise HTTPException(
                status_code=503,
                detail="AI service is temporarily busy. Please try again in a few moments."
            )
        
        except ClientError as e:
            if "429" in str(e) and attempt < max_retries - 1:
                raise HTTPException(
                status_code=429,
                detail="Quota has been exceeded"
            )

            print(e)

            raise HTTPException(
                status_code=400,
                detail="Please try again after some time"
            )

        except json.JSONDecodeError:
            raise HTTPException(
                status_code=503,
                detail="The AI returned an invalid JSON response."
            )