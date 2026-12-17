
const jwt = require('jsonwebtoken');

// CHECK IF YOU HAVE A TOKEN

function authenticateToken(req, res, next) {

    const authHeader = req.headers.authorization;

    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Access token is required'
        });
    }

    // CHECK IF TOKEN IS CORRECT

    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();

    } catch (error) {

        console.error(error);

        return res.status(403).json({
            message: 'Invalid or expired token'
        });
    }
}


// CHECK IF ROLE IS PERMITTED

function authorisedRole(...allowedRoles) {

    return (req, res, next) => {

        if (!req.user || !allowedRoles.includes(req.user.role)) {

            return res.status(403).json({
                message: 'YOU DO NOT HAVE THE CLEARANCE TO ACCESS THIS!'
            });
        }

        next();
    };
}


module.exports = {
    authenticateToken,
    authorisedRole
};
