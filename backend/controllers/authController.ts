import User from "../models/User";


import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export const registerUser = async(req:request, res:response) => {
    try{
const {name,email,password} = req.body;

// check required fields

if(!name || !email || !password){
    return res.status(400).json({message:"Please fill all fields"});
}


// check if user already exists

const existingUser = await User.findOne({email});
if(existingUser){
    return res.status(400).json({message:"User already exists"});
}

// hash passowrd


const hashedPassword = await bcrypt.hash(password,10);


  const newUser = new User({
    name,
    email,
    password:hashedPassword,
  });

   return res.status(201).json({message:"User registered successfully",user:newUser});
    }

    catch(error){
        console.error(error);
        return res.status(500).json({message:"Server error"});
    }

}

export const login = async(req:request,res:response) => {
    try{
        const {email,password} = req.body;


        //check required fields
       if(!email || !password){
        return res.status(400).json({message:"Please fill all fields"});
       }

       // find user by email
       const user = await User.findOne({email});
       if(!user){
        return res.status(400).json({message:"Invalid credentials"});
       }

       // compare password

       const isPasswordValid = await  bcrypt.compare(password,user.password);
       if(!isPasswordValid){
        return res.status(400).json({message:"Invalid credentials"});
       }


       // generate JWT token

       const token = jwt.sign({id:user._id},process.env.JWT_SECRET as string,{expiresIn:"1h"});

       return res.status(200).json({message:"Login successful",token});

    }
    catch(error){
        console.error(error);
        return res.status(500).json({message:"Server error"});
    }

}