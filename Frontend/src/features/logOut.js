import api from '../../utils/axios.js'

const logOut = async () => {
  try {
    await api.get("/api/auth/logout")
    
  } catch (error) {
    console.log(error)
  }
}

export default logOut