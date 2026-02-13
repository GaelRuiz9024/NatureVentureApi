import jwt from 'jsonwebtoken'
import express from 'express'
const middleware=express.Router()

const verifiJWT=(req,res,next)=>{
    let token=req.headers['authorization']
    if(token){
        token=token.split(' ')[1]
        jwt.verify(token,process.env.KEYPHRASE,(err,decoded)=>{
          if(err)
            return res.status(403).json({mensaje:'token invalido'})
          else 
            next()
        })
    } else {
        res.status(403).json({mensaje:'token no proporcionado'})
    }
}

middleware.use(verifiJWT)

export {middleware};