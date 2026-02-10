const multer=require('multer');
const path=require('path');
const AppError=require('../utils/AppError');
const storage=multer.diskStorage({
  destination:(req,file,cb)=>{
    cb(null,'uploads/avatars');
  },
  filename:(req,file,cb)=>{
    const ext=path.extname(file.originalname).toLowerCase();
    const filename=`user-${req.user.id}-${Date.now()}${ext}`;
    cb(null,filename);
  }
});
const fileFilter=(req,file,cb)=>{
  if(file.mimetype.startsWith('image/')){
    cb(null,true)
  }else{
    cb(new AppError('only image file allowed(png,jpg)',400),false);
  }
};
const uploadAvatar=multer({
  storage,
  fileFilter,
  limits:{fileSize:1024*1024*2}
}).single('avatar');

module.exports=uploadAvatar;