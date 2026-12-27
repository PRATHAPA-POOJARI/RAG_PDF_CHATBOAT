
import mongoose, { Schema, Document } from "mongoose";

interface IDocument extends Document {
    fileName: string;
    totalPages: number;
    chunks: string[];
    embeddings:number[][];
}

const documentSchema = new Schema<IDocument>(
    {
        fileName: {
            type: String,
            required: true,
        },

        totalPages: {
            type: Number,
            required: true,
        },

        chunks: {
            type: [String],
            required: true,
        },
        embeddings: {
            type:[[Number]],
            required:true,
        },

       
    },

    
    {
        timestamps: true,
    }
);

const DocumentModel = mongoose.model<IDocument>(
    "Document",
    documentSchema
);

export default DocumentModel;
