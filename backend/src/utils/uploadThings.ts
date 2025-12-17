import { createUploadthing, type FileRouter } from "uploadthing/express";

const f = createUploadthing();

export const uploadRouter = {
  // Single image uploader
  imageUploader: f({
    image: {
      maxFileSize: "8MB",
      maxFileCount: 1,
    },
  }).onUploadComplete((data) => {
    console.log("Single image uploaded:", data);
  }),
  
  // Multiple product images uploader
  productImages: f({
    image: {
      maxFileSize: "8MB",
      maxFileCount: 5, // Maximum 5 images per product
    },
  })
    
    .onUploadComplete(async ({ file }) => {
      console.log("Product images uploaded");
      console.log("File URL:", file.url);
      
      return { fileUrl: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof uploadRouter;