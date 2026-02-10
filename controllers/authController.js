const AppError =require('../utils/AppError');
const logger=require('../utils/logger');
const User = require('../models/userModel');
const crypto = require('crypto');
const sendEmail=require('../utils/sendEmail');

const {comparePassword,generateAccessToken,generateRefreshToken,
  verifyRefreshToken,
  hashToken,compareToken
}=require('../utils/token');

async function Register_User(req,res,next){
  try{
  const {name,email,password}=req.body;
  const emailexists=await User.findOne({email});
  if(emailexists)return next(new AppError('email already exists',400));
 const token = crypto.randomBytes(32).toString('hex');

  let role = 'user';
const adminExists = await User.exists({ role: 'admin' });
if (!adminExists && email === process.env.SUPER_ADMIN_EMAIL) {
  role = 'admin';
}
  const user=await User.create({
    name,
    email,
   password,
   role,
   emailVerifyToken:token,
   emailVerifyTokenExpires:Date.now()+10*60*1000
  });

  const verifyUrl = `http://localhost:3000/api/auth/verify-email?token=${token}`;

  await sendEmail({
    to: email,
    subject: 'Verify Your Email',
    html: `<p>Click this link to verify your email:</p><a href="${verifyUrl}">Verify Email</a>`,
  });
  res.status(201).json({
    message:"you successfully registred. Verify your Email ?"
  })
  }
  catch(err){
    logger.error(err);
    next(err)
  }
}

async function verifyEmail(req, res,next) {
  const { token } = req.query;

  const user = await User.findOne({
    emailVerifyToken: token,
    emailVerifyTokenExpires: { $gt: Date.now() }, // check not expired
  });

  if (!user) return next(new AppError('Invalid or expired token',401));

  user.isVerified = true;
  user.emailVerifyToken = undefined;
  user.emailVerifyTokenExpires = undefined;

  await user.save();

  res.status(200).json({ message: 'Email verified successfully!',
  user
  });
}


async function Login_User(req,res,next){
  try{
  const {email,password}=req.body
  if(!email||!password)return next(new AppError('Email and password is required',400));
  const user=await User.findOne({email}).select('+password');
  if(!user)return next(new AppError('Invalid password or email',401));
  if (!user.isVerified)
    return next(new AppError('Please verify your email first.',400));
  
  if (user.isBanned) {
  return next(new AppError('Account is banned', 403));
}
  const isMatch=await comparePassword(password,user.password);
  if(!isMatch)return next(new AppError('Invalid email or password',401));
  const accessToken=generateAccessToken(user);
  const refreshToken=generateRefreshToken(user);
  const hashedToken=await hashToken(refreshToken);
  user.refreshToken=hashedToken;
  await user.save();
  res.status(200).json({
    message:'Well Come your page',
    accessToken:accessToken,
    refreshToken:refreshToken
  })
  }
  catch(err){
    logger.error(err);
    next(err)
  }
}
 async function refreshAccessToken(req, res, next) {
  try {
    const { refreshToken } = req.body;
 if (!refreshToken) {
      return next(new AppError('Refresh token required', 400)); 
      }
  const decoded = verifyRefreshToken(refreshToken);
    if (!decoded || !decoded.id) {
      return next(new AppError('Invalid refresh token', 401));
    }
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user) {
      return next(new AppError('User no longer exists', 401));
    }
    if (!user.refreshToken) {
  return next(new AppError('No refresh token stored. Please login again.', 401));
}
  if (user.isBanned) {
      return next(new AppError('Account is banned', 403));
    }
    // Password changed after token issued?
    if (user.passwordChangedAfter(decoded.iat)) {
      return next(new AppError('Password changed recently, please login again', 401));
    }
    const isMatch=await compareToken(refreshToken,user.refreshToken);
    if(!isMatch)return next(new AppError('Invaid token sent',401));


   const newrefreshToken=generateRefreshToken(user);
  user.refreshToken=await hashToken(newrefreshToken);
  await user.save({validateBeforeSave: false})
  const accessToken = generateAccessToken(user);
 res.status(200).json({
      message: 'Access token refreshed successfully',
      accessToken:accessToken,
      refreshToken:newrefreshToken
    });
 } catch (err) {
   logger.error(err);
    next(err);
  }
}
async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
if (!refreshToken) {
      return next(new AppError('Refresh token required', 400));
}
 const decoded = verifyRefreshToken(refreshToken);
    if (!decoded || !decoded.id) {
      return next(new AppError('Invalid refresh token', 401));
    }
  const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user) {
      return next(new AppError('User not found', 404));
    }
 const isMatch = await compareToken(refreshToken, user.refreshToken);
if (!isMatch) {
  return next(new AppError('Invalid refresh token', 401));
}
  // Invalidate refresh token
    user.refreshToken = undefined;
    await user.save();

    res.status(200).json({
      message: 'Logged out successfully'
    });
 } catch (err) {
   logger.error(err);
    next(err);
  }
}
async function forgotPassword(req,res,next){
  try{
  const {email}=req.body;
  if(!email)return next(new AppError('Please send email',400));
  const user=await User.findOne({email});
  if(!user)return next(new AppError('email address invalid',400));
  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken=resetToken;
  user.passwordResetTokenExpires=Date.now()+10*60*1000;
  await user.save()
  
 const resetUrl = `http://localhost:3000/reset-password.html?token=${resetToken}`;

await sendEmail({
  to: user.email,
  subject: 'Reset Your Password',
  html: `
    <p>You requested a password reset.</p>
    <a href="${resetUrl}">Reset Password</a>
  `,
});
res.status(200).json({
  status:'success',
  message:"reset password check  link sent to email"
})
}catch(err){
  logger.error(err)
  next(err)
}
}
async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return next(new AppError('Token and new password are required', 400));
    }

    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      return next(new AppError('Reset link is invalid or expired', 400));
    }

    // Update password
    user.password = password;

    user.passwordResetToken = undefined;
    user.passwordResetTokenExpires = undefined;

    await user.save();

    res.status(200).json({
      message: 'Password reset successful. You can now log in.',
    });
  } catch (err) {
    next(err);
  }
}

module.exports={Register_User,Login_User,refreshAccessToken,logout,verifyEmail,resetPassword,forgotPassword};
