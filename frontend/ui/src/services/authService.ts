
import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api/auth",
});

// Register API
export const registerUser = async (userData: {
    name: string;
    email: string;
    password: string;
}) => {
    const response = await API.post("/register", userData);
    return response.data;
};

// Login API
export const loginUser = async (userData: {
    email: string;
    password: string;
}) => {
    const response = await API.post("/login", userData);
    return response.data;
};
