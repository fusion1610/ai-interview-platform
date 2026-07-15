import { useEffect, useState } from "react";
import { APP_CONSTANT } from "../utils/constant";
import StartInterview from "../components/StartInterview";
import Interview from "../components/Interview";
import { submitAnswerService, getReportService, endInterviewService } from "../services/interview";
import { playAudio } from "../utils/audio";
import { useSpeechToText } from "../hooks/useSpeechToText";
import Report from "../components/Report";
import "../assets/css/InterviewPage.css";

const InterviewPage = () =>{

    const [sessionId, setSessionId] = useState(null);
    const [status, setStatus] = useState(APP_CONSTANT.IDLE);
    const [question, setQuestion] = useState("");
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);

    const onAutoSubmit = async (finalText) => {
        stopListening();

        if(!finalText.trim()) {
            return;
        }

        // submit endpoint
        const payload = {
            "session_id": sessionId,
            "answer": finalText,
            "skip": false
        }
        const data = await submitAnswerService(payload);

        if(data.interviewEnded) {
            // Report generate
            finishInterview();
        } else {
            // Ask next question
            setQuestion(data.nextQuestion);
            setStatus(APP_CONSTANT.ASKING);
        }
    }

    const { startListening, stopListening } = useSpeechToText(onAutoSubmit);

    useEffect(() => {

        if(status === APP_CONSTANT.ASKING){
            playAudio(question, () => {
                setStatus(APP_CONSTANT.LISTENING);
                startListening();
            });
        }

    }, [status, question]);

    const startInterview = async (data, sessionId) =>{

        setLoading(true);

        setSessionId(sessionId);
        setQuestion(data.firstQuestion);

        setStatus(APP_CONSTANT.INTRO);

        const introText = data.introText;

        playAudio(introText, ()=>{
            setLoading(false);
            setStatus(APP_CONSTANT.ASKING); 
        });
    };

    const finishInterview = async () => {
        setLoading(true);
        setStatus(APP_CONSTANT.COMPLETED);
        const data = await getReportService(sessionId);

        if(!data){
            return;
        }

        setReport(data.result);
        setLoading(false);
    };

    const handleSkipQuestion = async () =>{

        stopListening();

        const payload = {
            "session_id": sessionId,
            "answer": "",
            "skip": true
        };

        const data = await submitAnswerService(payload);

        if(data.inteviewEnded) {
            finishInterview();
        } else {
            setQuestion(data.nextQuestion);
            setStatus(APP_CONSTANT.ASKING);
        }
    }

    const handleEndInterview = async () => {

        stopListening();

        await endInterviewService(sessionId);

        await finishInterview();

    }

    return <>
        { loading && <div class="loader"></div> }
        {status === APP_CONSTANT.IDLE && <StartInterview handleStartInterview={startInterview}/>}
        {(status === APP_CONSTANT.ASKING || status === APP_CONSTANT.LISTENING) && <Interview handleSkipQuestion={handleSkipQuestion} handleEndInterview={handleEndInterview}/>}
        {status === APP_CONSTANT.COMPLETED && <Report report={report}/>}
    </>
}

export default InterviewPage;