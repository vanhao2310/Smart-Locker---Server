import jwt from 'jsonwebtoken';

const generateTokenAndSetCookie = (user, res) => {
    const token = jwt.sign(
        {userID: user.id , role: user.role}, //payload
        process.env.JWT_SECRET_KEY, //secret key 
        {expiresIn: "7d",} //expires in 7 days
    );

    res.cookie("jwt", token, {
        httpOnly: true,     //prevent access from javascript
        maxAge: 15 * 24 * 60 * 60 * 1000,   //15  days
        sameSite: "strict",    //csrf
    });
    
    return token;
}

export default generateTokenAndSetCookie;