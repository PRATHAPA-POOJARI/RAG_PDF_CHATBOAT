import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api/documents",
});

export const uploadPdf = async (file: File) => {
    const formData = new FormData();

    formData.append("pdf", file);

    const response = await API.post("/upload", formData);

    return response.data;
};