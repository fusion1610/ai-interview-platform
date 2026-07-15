import "../assets/css/Interview.css";
import speaking from "../assets/images/speaking.gif";
import listening from "../assets/images/listening.gif";
import { APP_CONSTANT } from "../utils/constant";

const Interview = ({handleSkipQuestion, handleEndInterview, status}) => {
    return <>

    <div className="interview-container">
        <div className="interview-column">
            <div className="bot-section">
                <h1>AI Interviewer</h1>

                {
                    status === APP_CONSTANT.ASKING &&
                    <div className="gif-placeholder">
                        <img src={speaking} alt="Bot speaking..."/>
                    </div>
                }

                {
                    status !== APP_CONSTANT.ASKING &&
                    <div className="gif-placeholder-gray"></div>
                }

                
            </div>
        </div>

        <div className="interview-column controls-section">
            <button className="control-btn skip-btn" onClick={handleSkipQuestion}>Skip Question</button>
            <button className="control-btn end-btn" onClick={handleEndInterview}>End Interview</button>
        </div>

        <div className="interview-column">
            <div className="candidate-section">
                <h1>You</h1>

                {
                    status === APP_CONSTANT.LISTENING &&
                    <div className="gif-placeholder">
                        <img src={listening} alt="You speaking..."/>
                    </div>
                }

                {
                    status !== APP_CONSTANT.LISTENING &&
                    <div className="gif-placeholder-gray"></div>
                }
            </div>
        </div>
    </div>
    </>
}

export default Interview;