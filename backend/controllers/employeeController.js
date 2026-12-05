const {Employee,employeeSchema }= require("../models/employeeModel");

const insertEmployee = async (req, res) => {

    try{
   const employee ={
     name: req.body.name,
     age:req.body.age,
     role:req.body.role,
     salary:Number(req.body.salary)
   };
   const result = await Employee().insertOne(employee);
   res.status(201).json({message:"Employee added successfully", employeeId: result.insertedId});
    }

catch (error) { 

    console.error("Error adding employee:", error);
res.status(500).json({message:"Error adding employee", error: error.message});
}

}

module.exports = { insertEmployee };