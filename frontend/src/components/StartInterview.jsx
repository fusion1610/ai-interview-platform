import { useState } from "react";
import "../assets/css/StartInterview.css"
import { generateQuestionService, startInterviewService } from "../services/interview";

const ALLOWED_FILE = ["application/pdf"]
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const StartInterview = ({handleStartInterview}) => {

    const [jobTitle, setJobTitle] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [resume, setResume] = useState(null);
    const [error, setError] = useState(""); 
    const [loading, setLoading] = useState(false); 

    const handleFileUpload = (e) => {
        try {
            const file = e.target.files[0];

            if(!file){
                return;
            }

            if(!ALLOWED_FILE.includes(file.type)){
                setError("Only PDF allowed");
                return;
            } 

            if(file.size > MAX_FILE_SIZE){
                setError("File size should be less than 5MB");
                return;
            }

            setError("");
            setResume(file);
        } catch (error) {
            console.error("Error: ", error);
        }
    }


    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if(!jobTitle || !jobDescription || !resume){
            setError("All fields are required");
            return;
        }

        setError("");
        setLoading(true);

        try {
            
            const formData = new FormData();
            formData.append("job_title", jobTitle);
            formData.append("job_description", jobDescription);
            formData.append("resume", resume);

            const response = await generateQuestionService(formData);

            const data = await startInterviewService(response.session_id);

            handleStartInterview(data, response.session_id);

        } catch (error) {
            console.error("Error: ", error);
        } finally {
            setLoading(false);
        }
    }

    return <>

    <div className="start-interview-container">
        <form className="start-interview-form" onSubmit={handleFormSubmit}>
            <h1>AI Interview</h1>

            {error && <p className="error-message">{error}</p>}

            <div className="form-group">
                <label>Job Title</label>
                <input type="text" placeholder="Job Title" required value={jobTitle} onChange={e => setJobTitle(e.target.value)}/>
            </div>

            <div className="form-group">
                <label>Job Description</label>
                <textarea placeholder="Job Description" required value={jobDescription} onChange={e => setJobDescription(e.target.value)}/>
            </div>

            <div className="form-group">
                <label>Resume</label>
                <input type="file" accept=".pdf" required onChange={handleFileUpload}/>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
                { loading ? "Generating Questions" : "Start Interview"}
            </button>
            
        </form>

    </div>

    {/* <button onClick={handleStartInterview}>Start Interview</button> */}
    </>
}

export default StartInterview;