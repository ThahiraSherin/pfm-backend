//protect routes -- authentication middleware
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../utils/config');

//protect routes
const protect = async (req, res, next) => {
    let token;

    //check if token is in cookies
    if(req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }
     // Check for token in Authorization header
   else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }
    //check if token exists
    if(!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }

    try {
        //verify the token
        const decoded = jwt.verify(token, JWT_SECRET);

        //get user from the token
        req.user = await User.findById(decoded.id);
        
        //if user not found
        if(!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this route'
            });
        }       


        // In development, we'll skip email verification check
        if (process.env.NODE_ENV === 'production' && !req.user.emailVerified) {
            return res.status(403).json({
                success: false,
                message: 'Please verify your email to access this route'
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }
}


module.exports = {
    protect,                       
}