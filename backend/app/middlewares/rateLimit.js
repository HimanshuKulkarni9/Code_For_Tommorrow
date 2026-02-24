
import prisma from "../config/db.js";
const WINDOW_SIZE = 60 * 1000;
const USER_MAX_REQUEST = 5;
const IP_MAX_REQUEST = 20;


const getUserIp = (req) => {
    return req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim();
};

console.log("data",getUserIp);


const checkRateLimit = async(identifier, maxRequests) =>{
    const now = new Date();
    const windowStart = new Date(Math.floor(now.getTime()/WINDOW_SIZE)*WINDOW_SIZE);
    const result = await prisma.rateLimit.upsert({
        where:{ identifier },
        update : {
            count: {
                increment :1
            }
        },
        create :{
            identifier,
            count : 1,
            windowStart : windowStart
        }
    });

    if(result.windowStart <windowStart){
        await prisma.rateLimit.update({
            where: {identifier},
            data :{
                count : 1,
                windowStart : windowStart
            }
        });
        return 1;
    }
    return result.count;
}

export const UserRateLimit = async(req, res, next) => {
    const userId = req.headers['userId'];

    if(!userId){
        res.status(401).json({error:'userId required'})
    }
    try {
        const count = await checkRateLimit(`user:${userId}`,USER_MAX_REQUEST);
        if(count > USER_MAX_REQUEST){
            return res.status(429).json({
                message:'too many request'
            });
        }

        res.set({
            'X-RateLimit-User' :USER_MAX_REQUEST,
            'X-RateLimit-Remaining-User' : USER_MAX_REQUEST - count,
            'X-RateLimit-Reset-User' : Math.floor(Data.now()/1000)+60
        });
        next();
        
    } catch (error) {
        res.status(500).json({message:'internal server error'})
    }
};

export const ipRateLimit = async(req,res,next) =>{
    const ip = getUserIp(req);
    const identifier = `ip:${ip}`;

    try {
        const count = await checkRateLimit(identifier,IP_MAX_REQUEST);
        if(count > IP_MAX_REQUEST){
            return res.status(429).json({message:"too many requests"})
        }
         res.set({
            'X-RateLimit-Ip' :IP_MAX_REQUEST,
            'X-RateLimit-Remaining-Ip' : IP_MAX_REQUEST - count,
            'X-RateLimit-Reset-Ip' : Math.floor(Date.now()/1000)+60
        });
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({message:'ip rate limit check faild'})
    }
}

export default{
    UserRateLimit,
    ipRateLimit
}