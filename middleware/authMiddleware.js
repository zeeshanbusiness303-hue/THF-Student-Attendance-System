// Teacher Authentication Middleware
function isTeacher(req, res, next) {

    if (req.session.user && req.session.user.role === "teacher") {
        next();
    } else {
        res.status(401).json({
            success: false,
            message: "Please login as a teacher first!"
        });
    }

}

// Middleware export karo
module.exports = { isTeacher };