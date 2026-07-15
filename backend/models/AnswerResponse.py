from typing import Optional

from pydantic import BaseModel


class AnswerResponse(BaseModel):
    inteviewEnded: bool
    nextQuestion: Optional[str] = None
