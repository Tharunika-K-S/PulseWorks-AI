const cloudinary = require("../config/cloudinary");

function uploadToCloudinary(fileBuffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "pulseworks/task-attachments",
        resource_type: "image",
        use_filename: false,
        unique_filename: true,
        overwrite: false
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result || !result.secure_url) {
          return reject(new Error("Cloudinary did not return a secure image URL"));
        }
        resolve(result.secure_url);
      }
    );

    stream.end(fileBuffer);
  });
}

module.exports = uploadToCloudinary;
