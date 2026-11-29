import fs from "fs"
import path from "path"
import { randomUUID } from "node:crypto"
import multer from "multer"

const uploadDir = path.resolve("./temp")

if(!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, {recursive: true})
}

const storage = multer.diskStorage({
    destination(req, file, cb){
        cb(null,  uploadDir)
    }, 
    filename(req, file, cb){
        cb(null, `${randomUUID()}-${path.basename(file.originalname)}`)
    },
})

const fileFilter = (req, file, cb) => {
    if(file.mimetype=="application/pdf" || 
        file.mimetype.startsWith("image/")
    ){
        cb(null, true)
    }else{
        cb(new Error("Only PDF and Image are allowed."))
    }
}
export default multer({
    storage, fileFilter, limits: {
    fileSize: 20*1024*1024
    }
})