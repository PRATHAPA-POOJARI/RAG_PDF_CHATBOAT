import  mongoose, { Schema, Document } from 'mongoose';

interface IDocument extends Document 
    {
      fileName: string;
      totalPages: number;
      chunks:string[];

    }

  
    const documentSchema = new Schema<IDocument>( 
       {

        fileName:{
            type: String,
            required: true,
        },

        totalPages:{
            type: Number,
            required: true,
        },
            
        chunks:{
            type: [String],
            required: true,
        },
       },
       {
        timestamps: true,
       }



    );

    const DocumentModel = mongoose.model<IDocument>('Document', documentSchema);

    export default DocumentModel;