const fs=require('fs');
const path=require('path');
const User=require('../models/userModel');
const logger=require('../utils/logger');
const AppError=require('../utils/AppError');
const {comparePassword}=require('../utils/token');
async function viewUser(req,res,next){
  try{
  const user=req.user;
  if(!user)return next(new AppError('user does not exists',404));
 if(user.isBanned)return next(new AppError('Account is banned',403));
 user.password = undefined;
  res.status(200).json({
    message:'WelCome to your profile page',
    data:user
  })
  }
  catch(err){
    next(err)
  }
}

async function updateProfile(req,res,next){
  try{
const user=req.user
if(!user)return next(new AppError('No usre found',404));
const allowedfields=['name','email','phone'];
allowedfields.forEach(field=>{
  if(req.body[field]!==undefined){
    user[field]=req.body[field]
  }
});
if(allowedfields.every(field=>req.body[field]===undefined))return next(new AppError('No valid fields to update',400));
 await user.save();
  res.status(200).json({
    message:'User updated successfully',
    data:user
  })
  }
  catch(err){
    next(err)
  }
}
async function deleteUser(req,res,next){
  const {id}=req.params;
  const user=await User.findByIdAndDelete(id);
  if(!user)return next(new AppError('No user exists',404));
  res.status(200).json({
    message:'User deleted successfully',
    user:user
  })
}
async function banUser(req,res,next){
  try{
  const {id}=req.params;
  const user=await User.findByIdAndUpdate(id,{isBanned:true},{new:true});
  if(!user)return next(new AppError('No user is exists',404));
  res.status(200).json({
    message:'User banned temporarely',
  });
  }
  catch(err){
    next(err)
  }
}
async function updatePassword(req,res,next){
  try{
    const user=await User.findById(req.user.id).select('+password')
    if(!user)return next(new AppError('no user exists',404));
    const {currentPassword,newPassword}=req.body;
    if(!currentPassword||!newPassword)return next(new AppError('current password and new password required ',400));
    const isMatch=await comparePassword(currentPassword,user.password);
if(!isMatch)return next(new AppError('current password is incorrect',401));
 user.password=newPassword;
    await user.save();
    res.status(200).json({
      message:'password updated successfully'
    })
  }
  catch(err){
    next(err)
  }
}
async function makeAdmin(req, res, next) {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: 'admin' },
    { new: true }
  );

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    message: 'User promoted to admin',
    user
  });
}

async function saveUpload(req,res,next){
  try{
    if(!req.file)return next(new AppError('No file is uploaded',400));
    const user=req.user;
    if(!user)return next(new AppError('No user found',404));
    if(user.avatar&&user.avatar.path){
      const oldpath=path.join(process.cwd(),user.avatar.path);
    try{
    await fs.promises.unlink(oldpath)
    }catch(err){
      //ignore if no avatar found
    }
    };
  user.avatar={
    filename:req.file.filename,
    path:req.file.path,
    mimetype:req.file.mimetype,
    size:req.file.size
  };
  await user.save();
 const avatarUrl = `${req.protocol}://${req.get('host')}/${req.file.path}`;
 res.status(200).json({
      message: 'Avatar uploaded successfully',
      avatar: avatarUrl
    });
  }catch(err){
    next(err)
  }
  }
  async function adminViewUsers(req,res,next){
    try{
      const page=Math.max(parseInt(req.query.page)||1,1);
      const limit=Math.min(parseInt(req.query.limit)||10,50);
      const skip=(page-1)*limit;
  const [viewUsers,totalUsers] =await Promise.all([
     User.find()
     .sort({createdAt:-1})
      .skip(skip)
      .limit(limit),
      User.countDocuments()
    ])   
   const totalPages=Math.ceil(totalUsers/limit)
   
    if(!viewUsers||viewUsers.length===0)return next(new AppError('No users registred',404)) 
    res.status(200).json({
      status:"success",
      results:viewUsers.length,
      pagination:{
      totalUsers,  
      totalPage:totalPages,
      currentPage:page,
      limit,
      hasNextPage:page<totalPages,
     hasPrevPage:page>1
      },
      users:viewUsers
    })
    }catch(err){
      logger.error(err)
      next(err)
    }
  }
  
module.exports={viewUser,updateProfile,deleteUser,
banUser,updatePassword,makeAdmin,saveUpload,adminViewUsers};