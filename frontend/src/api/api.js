// src/api/api.js
import axios from "axios"

const BASE = "http://127.0.0.1:8000"

export const analyzeFacture = (file) => {
  const form = new FormData()
  form.append("file", file)
  return axios.post(`${BASE}/analyze`, form)
}

export const getHistory = () =>
  axios.get(`${BASE}/history`)

export const getStats = () =>
  axios.get(`${BASE}/stats`)