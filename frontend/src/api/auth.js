import axios from "axios";

// Configuración de la URL de tu servidor Node.js
const API = axios.create({
  baseURL: "http://localhost:3000/api/auth",
});

export const loginUser = (data) => API.post("/login", data);
export const registerUser = (data) => API.post("/registro", data);