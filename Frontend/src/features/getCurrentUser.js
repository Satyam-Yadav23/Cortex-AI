import api from "../../utils/axios";

const getCurrentUser = async () => {
    try {
        const { data } = await api.get("/api/me")
        return data
    } catch (error) {
        if (![400, 401].includes(error.response?.status)) {
            console.error("Unable to load the current user:", error)
        }
        return null
    }
}

export default getCurrentUser;