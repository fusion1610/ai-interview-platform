import axios from "axios";

const BASE_URL = "http://localhost:8000/interview";

export const startInterviewService = async (sessionId) => {

    try {
        const response = await axios.get(`${BASE_URL}/start/${sessionId}`)
        return response.data;
    } catch (error) {
        console.error("Error: ", error)
    }

    return null;

};

export const submitAnswerService = async (payload) => {

    try {
        const response = await axios.post(`${BASE_URL}/submit`, payload);
        return response.data;
    } catch (error) {
        console.error("Error: ", error)
    }

    return null;

};

export const getReportService = async (sessionId) => {

    try {
        const response = await axios.get(`${BASE_URL}/report/${sessionId}`);
        return response.data;
    } catch (error) {
        console.error("Error: ", error)
    }

    return null;

};

export const endInterviewService = async (sessionId) => {

    try {
        const response = await axios.put(`${BASE_URL}/end/${sessionId}`);
        return response.data;
    } catch (error) {
        console.error("Error: ", error)
    }

    return null;

}

export const generateQuestionService = async (formData) => {

    try {
        const response = await axios.post(`${BASE_URL}/generate-question`,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error: ", error)
    }

    return null;

}