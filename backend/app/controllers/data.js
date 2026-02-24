
export const getData = async(req,res) => {
    res.status(200).json({message:'Data fetched successfully',timestamp:new Date().toISOString(),
        userId : req.headers['userid'],clientIp : req.ip});
};

export default {
    getData,
}